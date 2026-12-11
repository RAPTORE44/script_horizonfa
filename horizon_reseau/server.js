const key = 'zones_v1';
const zones = JSON.parse(GetResourceKvpString(key) || '[]');
GlobalState.horizonZonesReseau = zones;

function position(id) {
    const ped = GetPlayerPed(String(id));
    return ped ? GetEntityCoords(ped) : null;
}
exports('HasService', id => {
    const point = position(id);
    return !!point && Reseau.couvert(point);
});

RegisterCommand('zonereseau', (id, [action, nom, valeur]) => {
    const reply = text => id ? emitNet('chat:addMessage', id, {args:['Horizon Réseau', text]}) : console.log(text);
    const index = zones.findIndex(z => z.nom === nom);
    if (action === 'liste') {
        const all = Reseau.zones.concat(zones);
        if (!all.length) return reply('Aucune zone supplémentaire.');
        for (const z of all) reply(z.nom + ' · ' + Math.round(z.x) + ', ' + Math.round(z.y) + ' · ' + z.rayon + ' m');
        return;
    }
    if (action === 'ajouter') {
        const rayon = Number(valeur);
        if (!nom || !/^[a-z0-9_-]{1,24}$/.test(nom) || !Number.isInteger(rayon) || rayon < 1 || rayon > 5000)
            return reply('Nom en minuscules sans espaces et rayon de 1 à 5000 m requis.');
        if (index >= 0 || Reseau.zones.some(z => z.nom === nom)) return reply('Nom déjà utilisé.');
        const point = id && position(id);
        if (!point) return reply('Placez-vous en jeu au centre de la zone.');
        zones.push({nom, x:point[0], y:point[1], rayon});
    } else if (action === 'supprimer') {
        if (index < 0) return reply('Zone inconnue ou définie dans config.js.');
        zones.splice(index, 1);
    } else return reply('/zonereseau ajouter nom rayon | supprimer nom | liste');
    SetResourceKvp(key, JSON.stringify(zones));
    GlobalState.horizonZonesReseau = zones.slice();
    reply('Zones mises à jour.');
}, true);
