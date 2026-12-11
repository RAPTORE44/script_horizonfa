const lastShot = new Map();

function player(id) {
    const ped = GetPlayerPed(String(id));
    if (!ped) return;
    const [x,y,z] = GetEntityCoords(ped);
    if (y >= Nord.minY) return {id: Number(id), ped, x,y,z, bucket: GetPlayerRoutingBucket(String(id))};
}

function listeners() {
    return getPlayers().map(player).filter(Boolean);
}

// Envoyer seulement le mix relatif, sans identifiant ni coordonnées absolues.
function mix(a, b, cfg) {
    if (a.id === b.id || a.bucket !== b.bucket) return;
    const dx = a.x-b.x, dy = a.y-b.y;
    const distance = Math.hypot(dx, dy, a.z-b.z);
    if (distance <= cfg.debut || distance >= cfg.portee) return;
    const fade = Math.min(1, (distance-cfg.debut)/50);
    const gain = cfg.volume * fade * (cfg.portee-distance)/(cfg.portee-cfg.debut);
    if (gain > 0) return {gain, angle: Math.atan2(dy, dx)};
}

onNet('hfa:nord:shot', () => {
    const id = Number(source);
    const now = Date.now();
    if (now - (lastShot.get(id) || 0) < 120) return;
    lastShot.set(id, now);
    const shooter = player(id);
    if (!shooter) return;
    for (const ear of listeners()) {
        const sound = mix(shooter, ear, Nord.tirs);
        if (sound) emitNet('hfa:nord:echo', ear.id, sound);
    }
});
on('playerDropped', () => lastShot.delete(Number(source)));

setInterval(() => {
    if (!Nord.moteurs.volume) return;
    const people = listeners();
    const drivers = [];
    for (const p of people) {
        const car = GetVehiclePedIsIn(p.ped, false);
        if (!car || GetPedInVehicleSeat(car, -1) !== p.ped || !GetIsVehicleEngineRunning(car)) continue;
        const speed = GetEntitySpeed(car);
        if (speed > 2) drivers.push({...p, speed: Math.min(1, speed/50)});
    }
    for (const ear of people) {
        const sounds = [];
        for (const driver of drivers) {
            const s = mix(driver, ear, Nord.moteurs);
            if (s) sounds.push({...s, gain: s.gain*(0.35+0.65*driver.speed), speed: driver.speed});
        }
        if (sounds.length) emitNet('hfa:nord:cars', ear.id, sounds.sort((a,b)=>b.gain-a.gain).slice(0,3));
    }
}, 700);
