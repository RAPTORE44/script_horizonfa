const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const state = {};
function load(name, api) {
    const context = {GlobalState: state, ...api};
    for (const file of ['config', name]) {
        vm.runInNewContext(fs.readFileSync(__dirname + '/' + file + '.js', 'utf8'), context);
    }
    return context;
}
let now = 0, tick, command;
const server = load('server', {
    Date: {now: () => now}, Math: {...Math, floor: Math.floor, random: () => 0},
    setInterval: f => tick = f,
    RegisterCommand(name, f, restricted) {
        assert.equal(name, 'blackout');
        assert.equal(restricted, true);
        command = args => f(0, args.split(' '));
    }
});
now = 29*60000;
tick();
assert.equal(state.horizonBlackout, '');
now += 60000;
tick();
assert.equal(state.horizonBlackout, 'paleto');
let update, stop, x = -145;
const lights = [], vehicles = [];
load('client', {
    setInterval: f => update = f, on: (_, f) => stop = f,
    GetCurrentResourceName: () => 'horizon_blackout',
    PlayerPedId: () => 1, GetEntityCoords: () => [x,6350,30],
    SetArtificialLightsState: v => lights.push(v),
    SetArtificialLightsStateAffectsVehicles: v => vehicles.push(v),
    BeginTextCommandThefeedPost(){}, AddTextComponentSubstringPlayerName(){}, EndTextCommandThefeedPostTicker(){}
});
update();
x += 850;
update();
x++;
update();
x--;
update();
now += 3*60000;
tick();
update();
assert.deepEqual(lights, [true,false,true,false]);
assert.deepEqual(vehicles, [false,true,false,true]);
server.Blackout.automatique = false;
now += 60*60000;
tick();
command('on sandy 61');
command('on inconnue 1');
assert.equal(state.horizonBlackout, '');
command('on sandy 1');
assert.equal(state.horizonBlackout, 'sandy');
now += 60000;
tick();
assert.equal(state.horizonBlackout, '');
command('on grapeseed');
command('off');
assert.equal(state.horizonBlackout, '');
command('on paleto');
update();
stop('horizon_blackout');
assert.deepEqual(lights.slice(-2), [true,false]);
console.log('Tests Horizon Blackout réussis');
