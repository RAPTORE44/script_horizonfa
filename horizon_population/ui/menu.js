const find = selector => document.querySelector(selector);
const form = find('form'), mode = find('#mode'), radius = find('#radius'), center = find('#center');
const error = find('[role=alert]');
function update() {
    find('fieldset').hidden = radius.disabled = mode.value !== 'zone';
}
mode.onchange = update;
window.addEventListener('message', ({data}) => {
    if (data.action === 'close') form.hidden = true;
    if (data.action === 'error') error.textContent = data.error;
    if (data.action !== 'open') return;
    const c = data.config;
    mode.value = c.mode;
    radius.value = c.radius || 150;
    center.disabled = center.checked = c.mode !== 'zone';
    find('#position').textContent = c.mode === 'zone'
        ? 'Centre actuel · ' + [c.x, c.y, c.z].map(n => n.toFixed(1)).join(', ') : '';
    error.textContent = '';
    update();
    form.hidden = false;
});
async function post(name, data = {}) {
    try {
        const response = await fetch('https://' + GetParentResourceName() + '/' + name, {
            method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(data)
        });
        if (!response.ok) throw Error();
    } catch {
        error.textContent = 'Échec de la communication avec FiveM.';
    }
}
form.onsubmit = event => {
    event.preventDefault();
    post('save', {mode: mode.value, radius: Number(radius.value), recenter: center.checked});
};
find('button').onclick = () => post('close');
document.onkeydown = event => {
    if (!form.hidden && event.key === 'Escape') post('close');
};
