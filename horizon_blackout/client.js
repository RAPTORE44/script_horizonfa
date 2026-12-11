let localZone = '';

function lighting(dark) {
    SetArtificialLightsStateAffectsVehicles(!dark);
    SetArtificialLightsState(dark);
}

setInterval(() => {
    const id = GlobalState.horizonBlackout;
    const zone = Blackout.zones[id];
    let next = '';
    if (zone) {
        const [x,y] = GetEntityCoords(PlayerPedId());
        if (Math.hypot(x-zone.x, y-zone.y) <= zone.rayon) next = id;
    }
    if (next === localZone) return;
    lighting(Boolean(next));
    const message = next ? 'Coupure de courant à ' + zone.nom :
        (id === localZone ? 'Vous quittez le secteur en panne.' : 'Le courant est rétabli.');
    localZone = next;
    BeginTextCommandThefeedPost('STRING');
    AddTextComponentSubstringPlayerName(message);
    EndTextCommandThefeedPostTicker(false, false);
}, 500);

on('onClientResourceStop', name => {
    if (name === GetCurrentResourceName() && localZone) lighting(false);
});
