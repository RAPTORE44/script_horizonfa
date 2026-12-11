function inside(c, [x, y, z]) {
    return c.mode === 'global' || (c.mode === 'zone' &&
        (x-c.x)**2 + (y-c.y)**2 + (z-c.z)**2 <= c.radius**2);
}

setTick(() => {
    const c = GlobalState.horizonPopulation;
    if (!c || !inside(c, GetEntityCoords(PlayerPedId()))) return;
    SetPedDensityMultiplierThisFrame(0);
    SetScenarioPedDensityMultiplierThisFrame(0, 0);
    SetVehicleDensityMultiplierThisFrame(0);
    SetRandomVehicleDensityMultiplierThisFrame(0);
    SetParkedVehicleDensityMultiplierThisFrame(0);
});

function ambient(entity, c) {
    if (!DoesEntityExist(entity) || IsEntityAMissionEntity(entity)) return false;
    const type = GetEntityPopulationType(entity);
    return type >= 1 && type <= 5 && inside(c, GetEntityCoords(entity)) &&
        (!NetworkGetEntityIsNetworked(entity) || NetworkHasControlOfEntity(entity));
}

function remove(entity) {
    SetEntityAsMissionEntity(entity, true, true);
    DeleteEntity(entity);
}

setInterval(() => {
    const c = GlobalState.horizonPopulation;
    if (!c || c.mode === 'off') return;
    const protectedCars = new Set();
    for (const id of GetActivePlayers()) {
        const ped = GetPlayerPed(id);
        protectedCars.add(GetVehiclePedIsIn(ped, false));
        protectedCars.add(GetVehiclePedIsIn(ped, true));
        protectedCars.add(GetVehiclePedIsTryingToEnter(ped));
    }
    for (const car of GetGamePool('CVehicle')) {
        if (protectedCars.has(car) || !ambient(car, c) || IsVehiclePreviouslyOwnedByPlayer(car)) continue;
        const occupants = [];
        for (let seat = -1; seat < GetVehicleMaxNumberOfPassengers(car); seat++) {
            const ped = GetPedInVehicleSeat(car, seat);
            if (ped) occupants.push(ped);
        }
        if (occupants.some(p => IsPedAPlayer(p) || !ambient(p, c))) continue;
        occupants.forEach(remove);
        remove(car);
    }
    for (const ped of GetGamePool('CPed')) {
        if (!IsPedAPlayer(ped) && !IsPedInAnyVehicle(ped, false) && ambient(ped, c)) remove(ped);
    }
}, 1500);

let open = false;
function closeMenu() {
    open = false;
    SetNuiFocus(false, false);
    SendNuiMessage(JSON.stringify({action: 'close'}));
}
onNet('horizon:open', config => {
    open = true;
    SetNuiFocus(true, true);
    SendNuiMessage(JSON.stringify({action: 'open', config}));
});
onNet('horizon:saved', closeMenu);
onNet('horizon:error', error => SendNuiMessage(JSON.stringify({action: 'error', error})));
on('onClientResourceStop', name => {
    if (open && name === GetCurrentResourceName()) closeMenu();
});
for (const name of ['save', 'close']) {
    RegisterNuiCallbackType(name);
    on('__cfx_nui:' + name, (data, cb) => {
        if (name === 'close') closeMenu();
        else if (open) emitNet('horizon:save', data.mode, data.radius, data.recenter);
        cb({ok: true});
    });
}
