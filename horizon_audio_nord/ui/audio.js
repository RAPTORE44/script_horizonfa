const ctx = new AudioContext();
function gainNode(level, output) {
    const node = ctx.createGain();
    node.gain.value = level;
    node.connect(output);
    return node;
}
const limiter = ctx.createDynamicsCompressor();
limiter.connect(ctx.destination);
const master = gainNode(0, limiter);
const wind = gainNode(0, master);
const noise = ctx.createBuffer(1, ctx.sampleRate*4, ctx.sampleRate);
const samples = noise.getChannelData(0);
for (let i=0; i<samples.length; i++) samples[i] = Math.random()*2-1;

function rumble(freq, output) {
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = freq;
    filter.connect(output);
    const source = ctx.createBufferSource();
    source.buffer = noise;
    source.loop = true;
    source.connect(filter);
    return source;
}
rumble(650, wind).start();
function stereo(pan) {
    const node = ctx.createStereoPanner();
    node.pan.value = pan;
    node.connect(master);
    return node;
}
function envelope(start, peak, attack, duration, output) {
    const g = gainNode(0, output);
    g.gain.setValueAtTime(0, start);
    g.gain.linearRampToValueAtTime(peak, start+attack);
    g.gain.exponentialRampToValueAtTime(0.00001, start+duration);
    return g;
}
function tone(start, from, to, duration, output, wave='sine') {
    const osc = ctx.createOscillator();
    osc.type = wave;
    osc.frequency.setValueAtTime(from, start);
    osc.frequency.exponentialRampToValueAtTime(to, start+duration);
    osc.connect(output);
    osc.start(start);
    osc.stop(start+duration);
}
function echo({gain,pan}) {
    const out = stereo(pan);
    for (const delay of [0,0.18,0.36]) {
        const t = ctx.currentTime+delay;
        const g = envelope(t, gain/(1+delay*20), 0.006, 1.1, out);
        const burst = rumble(delay ? 650 : 1800, g);
        burst.start(t, Math.random()*2);
        burst.stop(t+1.1);
        tone(t, 145, 52, 0.32, gainNode(0.38,g));
    }
}

// Trois voix continues, avec extinction automatique si les mises à jour cessent.
const engines = Array.from({length:3}, () => {
    const pan = stereo(0);
    const g = gainNode(0, pan);
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.connect(gainNode(0.38,g));
    osc.start();
    rumble(420,g).start();
    return {pan,g,osc};
});
let carsUntil = 0, nature = 0, night = false, nextCall = 0, enabled = false;
function cars(list) {
    const t = ctx.currentTime;
    engines.forEach(({pan,g,osc},i) => {
        const s = list[i];
        g.gain.setTargetAtTime(s ? s.gain : 0,t,0.14);
        if (!s) return;
        pan.pan.setTargetAtTime(s.pan,t,0.18);
        osc.frequency.setTargetAtTime(55+85*s.speed,t,0.2);
    });
    carsUntil = list.length ? t+1.1 : 0;
}
function ambience() {
    const t = ctx.currentTime;
    if (carsUntil && t > carsUntil) cars([]);
    if (!nature) return;
    wind.gain.setTargetAtTime(nature*(0.25+0.09*Math.sin(t*0.53)+0.06*Math.sin(t*0.21)),t,0.6);
    if (t < nextCall) return;
    nextCall = t + (night ? 1 : 3) + Math.random()*4;
    const out = stereo(Math.random()*1.6-0.8);
    const freq = night ? 3850 : 1600+Math.random()*800;
    for (let i=0; i<(night?5:3); i++) {
        const start = t+i*(night?0.095:0.21);
        const duration = night ? 0.065 : 0.17;
        const g = envelope(start,nature*(night?0.04:0.09),0.018,duration,out);
        tone(start,freq,freq*(night?1.03:i===1?0.8:1.45),duration,g);
    }
}
setInterval(ambience,250);
window.addEventListener('message', ({data:d}) => {
    if (d.type === 'area') {
        enabled = d.volume > 0;
        if (enabled && ctx.state === 'suspended') ctx.resume();
        master.gain.setTargetAtTime(d.volume,ctx.currentTime,0.12);
        nature = enabled ? d.nature : 0;
        night = d.night;
        if (!nature) wind.gain.setTargetAtTime(0,ctx.currentTime,0.2);
        if (!enabled && carsUntil) cars([]);
    } else if (enabled && d.type === 'shot') echo(d);
    else if (enabled && d.type === 'cars') cars(d.list);
});
