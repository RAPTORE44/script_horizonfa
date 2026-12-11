const service = () => Reseau.couvert(GetEntityCoords(PlayerPedId()));
exports('HasService', service);
let connected;
function notify(ok) {
    BeginTextCommandThefeedPost('STRING');
    AddTextComponentSubstringPlayerName(ok ? 'Téléphone ~g~Réseau disponible' : 'Téléphone ~r~Aucun réseau');
    EndTextCommandThefeedPostTicker(false, false);
}
RegisterCommand('reseau', () => notify(service()), false);
setInterval(() => {
    const ok = service();
    if (connected === ok) return;
    if (connected !== undefined || !ok) notify(ok);
    connected = ok;
    emit('horizon_reseau:changed', ok);
}, 250);
setTick(() => {
    if (connected === false) DisableControlAction(0, 27, true);
});
on('onClientResourceStop', name => {
    if (name === GetCurrentResourceName() && connected === false) emit('horizon_reseau:changed', true);
});
