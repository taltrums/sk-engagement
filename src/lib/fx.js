/* Confetti, sparks, hearts and the finger trail, all on one fixed canvas */
let c = null, g = null, W = 0, H = 0, parts = [], running = false, reduce = false;
const COL = ['#e3c48d', '#c9a052', '#f7e7e2', '#e48da2', '#7d1b36', '#fff1cf', '#c65d78'];
const pick = a => a[(Math.random() * a.length) | 0];

export const heartPath = (ctx, s) => {
  ctx.beginPath();
  ctx.moveTo(0, s * 0.3);
  ctx.bezierCurveTo(0, -s * 0.1, -s * 0.6, -s * 0.1, -s * 0.6, s * 0.3);
  ctx.bezierCurveTo(-s * 0.6, s * 0.6, 0, s * 0.8, 0, s);
  ctx.bezierCurveTo(0, s * 0.8, s * 0.6, s * 0.6, s * 0.6, s * 0.3);
  ctx.bezierCurveTo(s * 0.6, -s * 0.1, 0, -s * 0.1, 0, s * 0.3);
  ctx.fill();
};

const size = () => {
  if (!c) return;
  const d = Math.min(2, window.devicePixelRatio || 1);
  W = window.innerWidth; H = window.innerHeight;
  c.width = Math.round(W * d); c.height = Math.round(H * d);
  g.setTransform(d, 0, 0, d, 0, 0);
};

export function initFx(canvas, reduced) {
  if (!canvas || c === canvas) return;
  c = canvas; g = c.getContext('2d'); reduce = !!reduced;
  size();
  window.addEventListener('resize', size);
}

const star = r => {
  g.beginPath();
  g.moveTo(0, -r); g.lineTo(r * 0.28, -r * 0.28); g.lineTo(r, 0); g.lineTo(r * 0.28, r * 0.28);
  g.lineTo(0, r); g.lineTo(-r * 0.28, r * 0.28); g.lineTo(-r, 0); g.lineTo(-r * 0.28, -r * 0.28);
  g.closePath(); g.fill();
};

const frame = () => {
  g.clearRect(0, 0, W, H);
  parts = parts.filter(p => p.t < p.life && p.y < H + 80);
  for (const p of parts) {
    p.t++; p.vx *= p.drag; p.vy = p.vy * p.drag + p.grav; p.x += p.vx; p.y += p.vy; p.a += p.va;
    g.save();
    g.globalAlpha = Math.max(0, Math.min(1, (p.life - p.t) / 25));
    g.translate(p.x, p.y); g.rotate(p.a); g.fillStyle = p.col;
    if (p.k === 's') star(p.s * (0.6 + 0.4 * Math.abs(Math.sin(p.t / 5))));
    else if (p.k === 'h') heartPath(g, p.s);
    else { g.scale(1, Math.cos(p.t / 6 + p.s)); g.fillRect(-p.s / 2, -p.s * 0.35, p.s, p.s * 0.7); }
    g.restore();
  }
  if (parts.length) requestAnimationFrame(frame);
  else { running = false; g.clearRect(0, 0, W, H); }
};

const add = list => {
  if (reduce || !g) return;
  parts.push(...list);
  if (parts.length > 700) parts.splice(0, parts.length - 700);
  if (!running) { running = true; requestAnimationFrame(frame); }
};

export const fx = {
  confetti(x, y, n = 120, spread = 1.1, power = 1) {
    add(Array.from({ length: n }, () => {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * spread, v = (5 + Math.random() * 9) * power;
      return { k: 'c', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, grav: 0.2, drag: 0.985, a: Math.random() * 6, va: (Math.random() - 0.5) * 0.3, s: 7 + Math.random() * 7, col: pick(COL), t: 0, life: 160 + Math.random() * 70 };
    }));
  },
  sparks(x, y, n = 60) {
    add(Array.from({ length: n }, () => {
      const a = Math.random() * Math.PI * 2, v = 1.5 + Math.random() * 5.5;
      return { k: 's', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, grav: 0.05, drag: 0.96, a: 0, va: 0, s: 3 + Math.random() * 5, col: pick(['#fff1cf', '#e3c48d', '#f6d9a0', '#ffffff']), t: 0, life: 50 + Math.random() * 40 };
    }));
  },
  hearts(x, y, n = 10) {
    add(Array.from({ length: n }, () => ({ k: 'h', x: x + (Math.random() - 0.5) * 40, y, vx: (Math.random() - 0.5) * 2.4, vy: -2 - Math.random() * 3, grav: -0.02, drag: 0.99, a: (Math.random() - 0.5) * 0.5, va: (Math.random() - 0.5) * 0.02, s: 10 + Math.random() * 12, col: pick(['#e48da2', '#c65d78', '#f7c5cf', '#e3c48d']), t: 0, life: 80 + Math.random() * 40 })));
  },
  trail(x, y) {
    add(Array.from({ length: 2 }, () => ({ k: 's', x: x + (Math.random() - 0.5) * 10, y: y + (Math.random() - 0.5) * 10, vx: (Math.random() - 0.5) * 1.2, vy: -0.4 - Math.random(), grav: 0.03, drag: 0.95, a: 0, va: 0, s: 2 + Math.random() * 3, col: pick(['#e3c48d', '#f6d9a0', '#fff1cf', '#e48da2']), t: 0, life: 28 + Math.random() * 20 })));
  }
};
