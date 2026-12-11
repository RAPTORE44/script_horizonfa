const vm = require('node:vm'), fs = require('node:fs'), assert = require('node:assert/strict');
let pos = [0,2500,0], saved, cmd, update, changes = [];
const GlobalState = {};
function load(file, api) {
    let check;
    const ctx = {GlobalState, GetEntityCoords:()=>pos, exports:(name,f)=>check=f, ...api};
    for (const script of ['config',file]) vm.runInNewContext(fs.readFileSync(__dirname+'/'+script+'.js','utf8'),ctx);
    return check;
}
const start = () => load('server', {
    GetResourceKvpString:()=>saved, SetResourceKvp:(_,v)=>saved=v, GetPlayerPed:Number,
    RegisterCommand:(_,f,restricted)=>{assert.ok(restricted); cmd=(...args)=>f(1,args)}, emitNet(){}
});
let server = start();
const client = load('client', {PlayerPedId:()=>1, RegisterCommand(){}, setInterval:f=>update=f, setTick(){}, on(){},
    BeginTextCommandThefeedPost(){}, AddTextComponentSubstringPlayerName(){}, EndTextCommandThefeedPostTicker(){},
    emit:(_,ok)=>changes.push(ok)});
function check(ok) {
    assert.equal(server(1),ok);
    assert.equal(client(),ok);
    update();
}
check(false);
pos=[0,0,1];
check(true);
cmd('ajouter','test','-10');
check(true);
cmd('ajouter','test','100');
check(false);
server=start();
pos=[100,0,500];
check(false);
pos=[101,0,500];
check(true);
pos=[0,0,1];
cmd('supprimer','test');
check(true);
assert.deepEqual(changes,[false,true,false,true]);
console.log('Tests réseau réussis');
