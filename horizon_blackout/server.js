const ids = Object.keys(Blackout.zones);
const minute = 60000;
let active = '';
let deadline;

function randomMinutes([min, max]) {
    return min + Math.floor(Math.random() * (max - min + 1));
}

function switchPower(zone = '', duration = 0) {
    active = zone;
    GlobalState.horizonBlackout = zone;
    const delay = zone ? duration : randomMinutes(Blackout.attente);
    deadline = Date.now() + delay * minute;
    console.log(zone ? 'Panne à ' + Blackout.zones[zone].nom + ' pour ' + duration + ' min' : 'Réseau rétabli');
}

switchPower();
setInterval(() => {
    if (Date.now() < deadline) return;
    if (active) switchPower();
    else if (Blackout.automatique && ids.length) {
        switchPower(ids[Math.floor(Math.random() * ids.length)], randomMinutes(Blackout.duree));
    }
}, 1000);

RegisterCommand('blackout', (id, args) => {
    function reply(message) {
        if (id) emitNet('chat:addMessage', id, {args: ['Horizon Énergie', message]});
        else console.log(message);
    }
    const [action, zone, value] = args;
    if (!action || action === 'status') {
        const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / minute));
        return reply(active ? Blackout.zones[active].nom + ' · ' + remaining + ' min restantes' :
            'Réseau normal · ' + (Blackout.automatique ? 'prochaine panne dans ' + remaining + ' min' : 'mode manuel'));
    }
    if (action === 'off') {
        switchPower();
        return reply('Courant rétabli.');
    }
    const minutes = Number(value ?? 5);
    if (action !== 'on' || !ids.includes(zone) || !Number.isInteger(minutes) || minutes < 1 || minutes > 60) {
        return reply('/blackout on [' + ids.join('|') + '] [1-60 min] ou /blackout off');
    }
    switchPower(zone, minutes);
    reply('Coupure à ' + Blackout.zones[zone].nom + ' pour ' + minutes + ' min.');
}, true);
