let north = false, nextShot = 0, volume = 1;
const send = data => SendNuiMessage(JSON.stringify(data));
function environment() {
    const ped = PlayerPedId();
    north = GetEntityCoords(ped)[1] >= Nord.minY;
    const hour = GetClockHours();
    send({type:'area', volume: north && !IsPauseMenuActive() ? volume : 0,
        nature: GetInteriorFromEntity(ped) ? 0 : Nord.nature, night: hour < 6 || hour >= 20});
}
setInterval(environment, 500);
RegisterCommand('sonnord', (_, args) => {
    const value = Number(args[0]);
    if (value >= 0 && value <= 100) volume = value/100;
    environment();
    emit('chat:addMessage', {args:['Horizon FA', 'Volume Nord · '+Math.round(volume*100)+' % · /sonnord 0-100']});
}, false);

setTick(() => {
    if (!north || !Nord.tirs.volume) return;
    const ped = PlayerPedId();
    if (IsPedShooting(ped) && !IsPedCurrentWeaponSilenced(ped) && GetGameTimer() >= nextShot) {
        nextShot = GetGameTimer()+120;
        emitNet('hfa:nord:shot');
    }
});

function stereo(sound) {
    const heading = GetGameplayCamRot(2)[2] * Math.PI/180;
    return {...sound, pan: Math.cos(sound.angle-heading)};
}
onNet('hfa:nord:echo', s => {
    if (north) send({type:'shot', ...stereo(s)});
});
onNet('hfa:nord:cars', list => {
    if (north) send({type:'cars', list:list.map(stereo)});
});
