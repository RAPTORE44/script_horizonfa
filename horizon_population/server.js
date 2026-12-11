const key = 'population_v1';
const validPoint = p => p && [p.x, p.y, p.z].every(Number.isFinite);
function config(mode, radius, point) {
    if (mode === 'off' || mode === 'global') return {mode};
    if (mode === 'zone' && Number.isInteger(radius) && radius >= 10 && radius <= 5000 && validPoint(point)) {
        return {mode, radius, x: point.x, y: point.y, z: point.z};
    }
}

let current = {mode: 'global'};
try {
    const saved = JSON.parse(GetResourceKvpString(key) || 'null');
    if (saved) current = config(saved.mode, saved.radius, saved) || current;
} catch {
    console.warn('Configuration illisible, mode global actif.');
}
GlobalState.horizonPopulation = current;

const allowed = id => id > 0 && IsPlayerAceAllowed(String(id), 'command.population');
RegisterCommand('population', id => {
    if (allowed(id)) emitNet('horizon:open', id, current);
}, true);

onNet('horizon:save', (mode, radius, recenter) => {
    const id = source;
    if (!allowed(id)) return;
    let point = current;
    if (mode === 'zone' && (recenter || current.mode !== 'zone')) {
        const ped = GetPlayerPed(String(id));
        if (!ped) return emitNet('horizon:error', id, 'Position indisponible. Vérifiez OneSync.');
        const [x, y, z] = GetEntityCoords(ped);
        point = {x, y, z};
    }
    const next = config(mode, radius, point);
    if (!next) return emitNet('horizon:error', id, 'Rayon attendu entre 10 et 5 000 mètres.');
    SetResourceKvp(key, JSON.stringify(next));
    current = next;
    GlobalState.horizonPopulation = next;
    emitNet('horizon:saved', id);
});
