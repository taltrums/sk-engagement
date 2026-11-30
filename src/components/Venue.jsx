import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Corner, Lotus } from '../lib/symbols.jsx';
import { fx, heartPath } from '../lib/fx.js';
import { EVENT } from '../config.js';
import { useGame } from '../game.js';

/* the details card: time, a gold foil to scratch off the venue, and the map */
export default function Venue() {
  const { st, complete } = useGame();
  const [done, setDone] = useState(!!st.d.scratch);
  const doneRef = useRef(done);
  const band = useRef(null), cv = useRef(null), down = useRef(false), last = useRef(null), moves = useRef(0);

  const paint = useCallback(() => {
    const foil = cv.current;
    if (!foil) return;
    const d = Math.min(2, window.devicePixelRatio || 1), w = foil.offsetWidth || 300, h = foil.offsetHeight || 80;
    foil.width = Math.round(w * d); foil.height = Math.round(h * d);
    const g = foil.getContext('2d', { willReadFrequently: true });
    g.setTransform(d, 0, 0, d, 0, 0);
    g.globalCompositeOperation = 'source-over';
    const gr = g.createLinearGradient(0, 0, w, h);
    gr.addColorStop(0, '#f6e2ad'); gr.addColorStop(.42, '#c99f50'); gr.addColorStop(.58, '#efd59a'); gr.addColorStop(1, '#a2762f');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 6;
    for (let x = -h; x < w + h; x += 22) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + h, 0); g.stroke(); }
    for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(255,255,255,${(Math.random() * .45).toFixed(2)})`; g.fillRect(Math.random() * w, Math.random() * h, 1.3, 1.3); }
    g.fillStyle = 'rgba(91,23,48,.55)'; g.font = '600 15px Jost, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('Scratch here', w / 2 + 12, h / 2);
    g.save(); g.translate(w / 2 - g.measureText('Scratch here').width / 2 - 6, h / 2 - 8); heartPath(g, 14); g.restore();
    g.globalCompositeOperation = 'destination-out'; g.strokeStyle = '#000'; g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 30;
  }, []);

  useEffect(() => {
    if (doneRef.current) return;
    paint();
    let rw = window.innerWidth;
    const onResize = () => { if (window.innerWidth === rw) return; rw = window.innerWidth; if (!doneRef.current) paint(); };
    window.addEventListener('resize', onResize);
    if (document.fonts) document.fonts.ready.then(() => { if (!doneRef.current && !moves.current) paint(); });
    return () => window.removeEventListener('resize', onResize);
  }, [paint]);

  const cleared = () => {
    const foil = cv.current, data = foil.getContext('2d').getImageData(0, 0, foil.width, foil.height).data;
    let c = 0, n = 0;
    for (let i = 3; i < data.length; i += 32) { n++; if (data[i] < 40) c++; }
    return c / n;
  };

  const reveal = quiet => {
    if (doneRef.current) return;
    doneRef.current = true; setDone(true);
    if (!quiet) {
      const r = band.current.getBoundingClientRect();
      fx.sparks(r.left + r.width / 2, r.top + r.height / 2, 40);
      fx.confetti(r.left + r.width / 2, r.top + r.height / 2, 140, 1.4);
      complete('scratch');
    }
  };

  const at = e => {
    const foil = cv.current, r = foil.getBoundingClientRect();
    const x = (e.clientX - r.left) * (foil.offsetWidth / (r.width || 1)), y = (e.clientY - r.top) * (foil.offsetHeight / (r.height || 1));
    const g = foil.getContext('2d'), l = last.current || [x - .1, y];
    g.beginPath(); g.moveTo(l[0], l[1]); g.lineTo(x, y); g.stroke();
    last.current = [x, y];
    if (++moves.current % 6 === 0 && cleared() > .5) reveal(false);
  };
  const end = () => {
    if (!down.current) return;
    down.current = false; last.current = null;
    if (!doneRef.current && cleared() > .5) reveal(false);
  };

  return (
    <motion.article className="card" id="where" style={{ transformPerspective: 900 }} initial={{ opacity: 0, y: 70, rotateX: 26 }} whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      viewport={{ once: true, amount: .25 }} transition={{ type: 'spring', stiffness: 70, damping: 14 }}>
      <Corner className="cn a" /><Corner className="cn b" /><Corner className="cn c" /><Corner className="cn d" />
      <Lotus className="lt card-lotus" />
      <p className="time">Saturday at 12 noon</p>
      <div className={`scr${done ? ' done' : ''}`}>
        <p className="scr-h">{done ? 'See you at' : 'Scratch the gold to see where'}</p>
        <div className="vband" ref={band}
          onPointerDown={e => { if (doneRef.current) return; e.preventDefault(); down.current = true; last.current = null; try { band.current.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ } at(e); }}
          onPointerMove={e => { if (down.current && !doneRef.current) at(e); }}
          onPointerUp={end} onPointerCancel={end}>
          <motion.p className="venue" initial={false} animate={done ? { scale: [.9, 1.07, 1] } : { scale: 1 }} transition={{ duration: .6 }}>
            <b>{EVENT.venue}</b><span>{EVENT.area}</span>
          </motion.p>
          <canvas ref={cv} className={done ? 'clear' : ''} aria-hidden="true" />
        </div>
        {!done && <button className="reveal" type="button" onClick={() => reveal(false)}>Can't scratch? Tap to reveal</button>}
      </div>
      <motion.a className="pill line map" href={EVENT.map} target="_blank" rel="noopener" whileHover={{ y: -2 }} whileTap={{ scale: .96 }}>
        <svg className="pin" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z" /><circle cx="12" cy="10" r="2.4" /></svg>
        Open in Google Maps
      </motion.a>
    </motion.article>
  );
}
