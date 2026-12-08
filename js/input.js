// Keyboard, mouse and touch input.
const down = new Set();
const pressed = new Set();

const ALIAS = {
  ArrowUp: 'KeyW', ArrowDown: 'KeyS', ArrowLeft: 'KeyA', ArrowRight: 'KeyD',
  ShiftRight: 'ShiftLeft', Enter: 'KeyE', NumpadEnter: 'KeyE',
};
const norm = (c) => ALIAS[c] || c;
const BLOCK = new Set(['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab']);

export const input = {
  down: (c) => down.has(c),
  pressed: (c) => pressed.has(c),
  consume: (c) => { const h = pressed.has(c); pressed.delete(c); return h; },
  endFrame: () => pressed.clear(),
  clear: () => { down.clear(); pressed.clear(); },
  press(code) { code = norm(code); if (!down.has(code)) pressed.add(code); down.add(code); },
  release(code) { down.delete(norm(code)); },
  axis() {
    let x = 0, y = 0;
    if (down.has('KeyW')) y--;
    if (down.has('KeyS')) y++;
    if (down.has('KeyA')) x--;
    if (down.has('KeyD')) x++;
    return [x, y];
  },
};

window.addEventListener('keydown', (e) => {
  if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT')) return;
  if (BLOCK.has(e.code)) e.preventDefault();
  if (e.repeat) return;
  input.press(e.code);
});
window.addEventListener('keyup', (e) => input.release(e.code));
window.addEventListener('blur', () => input.clear());

// Touch controls: elements with data-key act like held keys.
export function bindTouch(root) {
  for (const el of root.querySelectorAll('[data-key]')) {
    const k = el.dataset.key;
    // Synthetic key events reach the game, dialogue, menus and minigames alike.
    const on = (e) => { e.preventDefault(); window.dispatchEvent(new KeyboardEvent('keydown', { code: k, key: k })); el.classList.add('on'); };
    const off = (e) => { e.preventDefault(); if (el.classList.contains('on')) window.dispatchEvent(new KeyboardEvent('keyup', { code: k, key: k })); el.classList.remove('on'); };
    el.addEventListener('pointerdown', on);
    el.addEventListener('pointerup', off);
    el.addEventListener('pointercancel', off);
    el.addEventListener('pointerleave', off);
  }
}
