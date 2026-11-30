/* Falling rose petals: a few always drifting, plus bursts on demand */
let box = null, reduce = false;

export function initPetals(el, reduced) {
  if (!el || box === el) return;
  box = el; reduce = !!reduced;
  petals(7, false);
}

export function petals(n, once) {
  if (!box || reduce) return;
  for (let i = 0; i < n; i++) {
    const p = document.createElement('i');
    p.className = once ? 'pt once' : 'pt';
    const s = 7 + Math.random() * 9, dur = once ? 4.5 + Math.random() * 3 : 11 + Math.random() * 8, delay = once ? Math.random() * 0.9 : -Math.random() * 18;
    p.style.cssText = `left:${(Math.random() * 100).toFixed(1)}%;--s:${s.toFixed(1)}px;--d:${dur.toFixed(2)}s;--w:${Math.round(10 + Math.random() * 28)}px;animation-delay:${delay.toFixed(2)}s`;
    p.appendChild(document.createElement('b'));
    if (once) p.addEventListener('animationend', e => { if (e.target === p) p.remove(); });
    box.appendChild(p);
  }
}
