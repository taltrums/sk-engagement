import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Words, Rise } from './Reveal.jsx';
import { useGame } from '../game.js';

const COLORS = [['Marigold', '#f7a325'], ['Kumkum', '#e0283f'], ['Haldi', '#f9d423'], ['Mehndi', '#35b06a'], ['Peacock', '#2b9be0'], ['Gulaal', '#f0619f'], ['Rice flour', '#fff4e0']];
const N = 8;

/* draw on a dark floor; every stroke is repeated 16 ways like a real rangoli */
export default function Rangoli() {
  const { st, complete } = useGame();
  const cv = useRef(null), ctx = useRef(null), size = useRef(0), last = useRef(null), drawn = useRef(0), down = useRef(false), auto = useRef(0);
  const [col, setCol] = useState(0);
  const colRef = useRef(0); colRef.current = col;
  const doneRef = useRef(!!st.d.rangoli);

  const floor = useCallback(() => {
    const c = cv.current;
    if (!c) return;
    const d = Math.min(2, window.devicePixelRatio || 1), S = c.offsetWidth || 320;
    size.current = S;
    c.width = Math.round(S * d); c.height = Math.round(S * d);
    const g = c.getContext('2d');
    g.setTransform(d, 0, 0, d, 0, 0);
    ctx.current = g;
    const m = S / 2, R = m * .96;
    const bg = g.createRadialGradient(m, m, 10, m, m, R);
    bg.addColorStop(0, '#5a1a30'); bg.addColorStop(1, '#2c0816');
    g.fillStyle = bg; g.beginPath(); g.arc(m, m, R, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(255,244,224,.14)'; g.lineWidth = 1;
    g.setLineDash([2, 6]);
    [.22, .44, .66, .88].forEach(k => { g.beginPath(); g.arc(m, m, R * k, 0, Math.PI * 2); g.stroke(); });
    g.setLineDash([]);
    for (let k = 0; k < N * 2; k++) { const a = (k * Math.PI) / N; g.beginPath(); g.moveTo(m, m); g.lineTo(m + Math.cos(a) * R, m + Math.sin(a) * R); g.stroke(); }
    g.fillStyle = 'rgba(255,244,224,.5)'; g.beginPath(); g.arc(m, m, 2.5, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#e3c48d'; g.lineWidth = 2; g.beginPath(); g.arc(m, m, R, 0, Math.PI * 2); g.stroke();
  }, []);

  useEffect(() => {
    floor();
    let w = cv.current.offsetWidth;
    const ro = new ResizeObserver(() => { if (cv.current && cv.current.offsetWidth !== w) { w = cv.current.offsetWidth; floor(); } });
    ro.observe(cv.current);
    return () => { ro.disconnect(); cancelAnimationFrame(auto.current); };
  }, [floor]);

  /* one stroke segment, mirrored and rotated around the centre */
  const seg = (x0, y0, x1, y1, color, w) => {
    const g = ctx.current, m = size.current / 2, R = m * .96;
    if (!g) return;
    g.save();
    g.beginPath(); g.arc(m, m, R - 2, 0, Math.PI * 2); g.clip();
    g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = w; g.strokeStyle = color; g.fillStyle = color;
    g.shadowColor = color; g.shadowBlur = 7;
    for (let k = 0; k < N; k++) {
      for (const f of [1, -1]) {
        g.save();
        g.translate(m, m); g.rotate((k * 2 * Math.PI) / N); g.scale(1, f);
        g.beginPath(); g.moveTo(x0 - m, y0 - m); g.lineTo(x1 - m, y1 - m); g.stroke();
        g.globalAlpha = .7;
        for (let i = 0; i < 2; i++) g.fillRect(x1 - m + (Math.random() - .5) * w * 1.6, y1 - m + (Math.random() - .5) * w * 1.6, 1.4, 1.4);
        g.globalAlpha = 1;
        g.restore();
      }
    }
    g.restore();
  };

  const finish = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    complete('rangoli');
  };

  const point = e => {
    const r = cv.current.getBoundingClientRect(), k = size.current / (r.width || 1);
    return [(e.clientX - r.left) * k, (e.clientY - r.top) * k];
  };
  const onDown = e => {
    e.preventDefault();
    down.current = true; last.current = point(e);
    try { cv.current.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ }
    const [x, y] = last.current; seg(x - .1, y, x, y, COLORS[colRef.current][1], 6);
  };
  const onMove = e => {
    if (!down.current) return;
    const p = point(e), l = last.current;
    const len = Math.hypot(p[0] - l[0], p[1] - l[1]);
    if (len < 1.5) return;
    seg(l[0], l[1], p[0], p[1], COLORS[colRef.current][1], 5 + Math.min(3, len / 10));
    last.current = p;
    drawn.current += len;
    if (drawn.current > 700) finish();
  };
  const onUp = () => { down.current = false; last.current = null; };

  /* "Fill it for me": a procedural rangoli drawn stroke by stroke */
  const fill = () => {
    cancelAnimationFrame(auto.current);
    const S = size.current, m = S / 2, R = m * .9, H = Math.PI / N;
    const P = (r, a) => [m + Math.cos(a) * r * R, m + Math.sin(a) * r * R];
    const off = (Math.random() * COLORS.length) | 0, colr = i => COLORS[(off + i) % COLORS.length][1];
    const lines = [];
    const add = (pts, color, w) => { for (let i = 1; i < pts.length; i++) lines.push([...pts[i - 1], ...pts[i], color, w]); };
    const steps = 22, T = f => Array.from({ length: steps + 1 }, (_, i) => f(i / steps));
    add(T(t => P(.1 + .22 * t, H * .7 * Math.sin(Math.PI * t))), colr(0), 6);
    add(T(t => P(.36 + .1 * Math.sin(Math.PI * t), H * t)), colr(1), 5);
    add(T(t => P(.5 + .04 * Math.sin(4 * Math.PI * t), H * t)), colr(2), 4);
    add(T(t => P(.58 + .24 * t, H * .55 * Math.sin(Math.PI * t))), colr(3), 6);
    add(T(t => P(.64 + .2 * Math.sin(Math.PI * t), H * t)), colr(4), 4);
    add(T(t => { const a = t * Math.PI * 2; return P(.92 + .025 * Math.cos(a), H * .5 + .03 * Math.sin(a)); }), colr(5), 4);
    add(T(t => P(.2 + .1 * t, 0)), colr(6), 3);
    let i = 0;
    const step = () => {
      for (let k = 0; k < 5 && i < lines.length; k++, i++) { const [a, b, c, d, color, w] = lines[i]; seg(a, b, c, d, color, w); }
      if (i < lines.length) auto.current = requestAnimationFrame(step);
      else if (!doneRef.current) finish();
    };
    step();
  };

  const clear = () => { cancelAnimationFrame(auto.current); floor(); drawn.current = 0; };

  return (
    <section className="band wine rangoli" id="rangoli" aria-labelledby="rgh">
      <div className="rgrid">
        <div className="rtext">
          <Words as="h2" id="rgh" text="Draw a rangoli for them" />
          <Rise as="p" className="lede light" delay={.1}>Swirl your finger on the floor. Every stroke repeats sixteen ways, just like a real rangoli at the door.</Rise>
          <Rise className="chips" delay={.2} role="group" aria-label="Rangoli colours">
            {COLORS.map(([nm, c], i) => (
              <motion.button key={nm} type="button" className="chip" aria-label={nm} aria-pressed={col === i} title={nm} onClick={() => setCol(i)}
                style={{ '--c': c }} whileTap={{ scale: .85 }} animate={{ scale: col === i ? 1.18 : 1 }} />
            ))}
          </Rise>
          <Rise className="ract" delay={.3}>
            <motion.button type="button" className="pill gold" onClick={fill} whileTap={{ scale: .95 }}>Fill it for me</motion.button>
            <motion.button type="button" className="pill ghost" onClick={clear} whileTap={{ scale: .95 }}>Clear the floor</motion.button>
          </Rise>
        </div>
        <motion.div className="rfloor" initial={{ opacity: 0, scale: .8, rotate: -20 }} whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
          viewport={{ once: true, amount: .3 }} transition={{ type: 'spring', stiffness: 60, damping: 14 }}>
          <canvas ref={cv} className="rcanvas" aria-label="Rangoli drawing floor. Drag to draw." role="img"
            onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} />
        </motion.div>
      </div>
    </section>
  );
}
