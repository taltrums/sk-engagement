import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { animate, motion, useMotionValue } from 'motion/react';
import { BellSvg } from '../lib/symbols.jsx';
import { jingle, ringBell } from '../lib/sound.js';
import { fx } from '../lib/fx.js';

/* A bandanwar: mango leaves on a rope, marigold swags, and hanging marigold strands with ghungroo bells.
   Each strand is a little pendulum: it swings in, sways in the breeze, and gets knocked about by scrolling and taps. */
function layout(W, H) {
  const n = Math.max(3, Math.round(W / 120)), sw = W / n, r = Math.max(5.5, Math.min(9, H / 9)), low = H * .44;
  const swags = [], strands = [], leaves = [];
  for (let x = 6; x < W - 2; x += 15) leaves.push({ x, rot: ((x / 15) | 0) % 2 ? 14 : -10, h: r * 2.6 });
  for (let i = 0; i < n; i++) {
    const x0 = i * sw, x1 = x0 + sw, cx = x0 + sw / 2, cy = 2 * low - 4, pts = [];
    const steps = Math.max(4, Math.round(sw / (r * 1.7)));
    for (let k = 0; k <= steps; k++) {
      const t = k / steps;
      pts.push([(1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1, (1 - t) * (1 - t) * 4 + 2 * (1 - t) * t * cy + t * t * 4]);
    }
    swags.push({ x0, x1, cx, cy, pts });
  }
  for (let i = 1; i < n; i++) strands.push({ x: i * sw, len: i % 2 ? 4 : 3 });
  return { r, swags, strands, leaves };
}

function TempleBell({ side, pitch }) {
  const rot = useMotionValue(0);
  const ref = useRef(null);
  const ring = () => {
    ringBell(pitch);
    animate(rot, 0, { type: 'spring', velocity: (side === 'l' ? 1 : -1) * 260, stiffness: 42, damping: 3.2, mass: 1 });
    const r = ref.current.getBoundingClientRect();
    fx.sparks(r.left + r.width / 2, r.bottom - 6, 16);
  };
  return (
    <motion.button ref={ref} type="button" className={`tbell ${side}`} style={{ rotate: rot }} onClick={ring} aria-label="Ring the temple bell"
      initial={{ y: -120 }} animate={{ y: 0 }} transition={{ type: 'spring', stiffness: 60, damping: 9, delay: side === 'l' ? .5 : .65 }}>
      <span className="chain" aria-hidden="true" />
      <BellSvg className="bellsvg" />
    </motion.button>
  );
}

export default function Toran({ go }) {
  const wrap = useRef(null);
  const [size, setSize] = useState({ W: 0, H: 0 });
  const gRefs = useRef([]);
  const phys = useRef([]);
  const visible = useRef(true);

  useLayoutEffect(() => {
    const el = wrap.current;
    const measure = () => setSize(s => (s.W === el.clientWidth && s.H === el.clientHeight ? s : { W: el.clientWidth, H: el.clientHeight }));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const L = useMemo(() => (size.W ? layout(size.W, size.H) : null), [size.W, size.H]);

  /* pendulum physics for the hanging strands */
  useEffect(() => {
    if (!L || !go) return;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    phys.current = L.strands.map((s, i) => ({ a: reduce ? 0 : (i % 2 ? 1 : -1) * (.7 + Math.random() * .4), v: 0, ph: Math.random() * 6 }));
    if (reduce) return;
    let raf = 0, last = performance.now(), lastY = window.scrollY;
    const io = new IntersectionObserver(es => { visible.current = es.some(e => e.isIntersecting); });
    io.observe(wrap.current);
    const onScroll = () => {
      const dy = Math.max(-70, Math.min(70, window.scrollY - lastY));
      lastY = window.scrollY;
      phys.current.forEach((p, i) => { p.v += dy * .022 * (i % 2 ? 1 : -.8); });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    const step = now => {
      const dt = Math.min(.033, (now - last) / 1000); last = now;
      if (visible.current) {
        const t = now / 1000;
        phys.current.forEach((p, i) => {
          const wind = Math.sin(t * 1.3 + p.ph) * .5 + Math.sin(t * .47 + p.ph * 2) * .3;
          p.v += (-14 * p.a - 1.15 * p.v + wind) * dt;
          p.a += p.v * dt;
          p.a = Math.max(-1.1, Math.min(1.1, p.a));
          const el = gRefs.current[i], s = L.strands[i];
          if (el) el.setAttribute('transform', `rotate(${(p.a * 57.3).toFixed(2)} ${s.x.toFixed(1)} 4)`);
        });
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => { cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener('scroll', onScroll); };
  }, [L, go]);

  const poke = e => {
    if (!L) return;
    const box = wrap.current.getBoundingClientRect(), x = e.clientX - box.left;
    let best = -1, bd = 1e9;
    L.strands.forEach((s, i) => { const d = Math.abs(s.x - x); if (d < bd) { bd = d; best = i; } });
    if (best >= 0 && bd < 60 && phys.current[best]) {
      phys.current[best].v += (x < L.strands[best].x ? 1 : -1) * 5.5;
      jingle();
    }
  };

  return (
    <div className="toranwrap">
      <motion.div ref={wrap} className="toranbox" onPointerDown={poke} initial={{ y: -90, opacity: 0 }} animate={go ? { y: 0, opacity: 1 } : {}}
        transition={{ type: 'spring', stiffness: 70, damping: 12 }}>
        {L && (
          <svg className="toran" viewBox={`0 0 ${size.W} ${size.H}`} aria-hidden="true">
            <path d={`M0 3H${size.W}`} stroke="#8a5a1a" strokeWidth="1.6" />
            {L.leaves.map((l, i) => (
              <use key={i} href="#mango" x={l.x - l.h * .2} y="2" width={l.h * .4} height={l.h} transform={`rotate(${l.rot} ${l.x} 3)`} />
            ))}
            {L.swags.map((s, i) => (
              <g key={i}>
                <path d={`M${s.x0} 4Q${s.cx} ${s.cy} ${s.x1} 4`} fill="none" stroke="#3f7d3a" strokeWidth="1.6" />
                {s.pts.map(([x, y], k) => <use key={k} href={`#mari${k % 2}`} x={x - L.r} y={y - L.r} width={2 * L.r} height={2 * L.r} />)}
              </g>
            ))}
            {L.strands.map((s, i) => (
              <g key={i} ref={el => { gRefs.current[i] = el; }}>
                <path d={`M${s.x} 4V${4 + s.len * L.r * 1.75}`} stroke="#3f7d3a" strokeWidth="1.2" />
                {Array.from({ length: s.len }, (_, k) => (
                  <use key={k} href={`#mari${(k + i) % 2}`} x={s.x - L.r} y={4 + k * L.r * 1.75} width={2 * L.r} height={2 * L.r} />
                ))}
                <use href="#ghungroo" x={s.x - L.r * .7} y={4 + s.len * L.r * 1.75 - L.r * .25} width={L.r * 1.4} height={L.r * 1.6} />
              </g>
            ))}
          </svg>
        )}
      </motion.div>
      {go && <TempleBell side="l" pitch={1} />}
      {go && <TempleBell side="r" pitch={1.19} />}
    </div>
  );
}
