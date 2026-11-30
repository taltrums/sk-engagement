import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { defs, frame, decor, ganeshaSvg, INK } from '../lib/cardArt.js';
import { fx, heartPath } from '../lib/fx.js';
import { ringBell } from '../lib/sound.js';
import { EVENT } from '../config.js';
import { useGame } from '../game.js';

/* lines of the card appear one after another, like a video invitation */
const line = {
  hidden: { opacity: 0, y: 14, filter: 'blur(4px)' },
  show: i => ({ opacity: 1, y: 0, filter: 'blur(0px)', transition: { delay: i, duration: .7, ease: [.2, .7, .2, 1] } })
};
const write = {
  hidden: { clipPath: 'inset(-40% 100% -40% -12%)' },
  show: i => ({ clipPath: 'inset(-40% -14% -40% -12%)', transition: { delay: i, duration: 1.1, ease: [.65, 0, .35, 1] } })
};

/* the venue under a gold foil to scratch away */
function VenueScratch({ go }) {
  const { st, complete } = useGame();
  const [done, setDone] = useState(!!st.d.scratch);
  const doneRef = useRef(done);
  const band = useRef(null), cv = useRef(null), down = useRef(false), last = useRef(null), moves = useRef(0);

  const paint = useCallback(() => {
    const foil = cv.current;
    if (!foil) return;
    const d = Math.min(2, window.devicePixelRatio || 1), w = foil.offsetWidth || 260, h = foil.offsetHeight || 64;
    foil.width = Math.round(w * d); foil.height = Math.round(h * d);
    const g = foil.getContext('2d', { willReadFrequently: true });
    g.setTransform(d, 0, 0, d, 0, 0);
    g.globalCompositeOperation = 'source-over';
    const gr = g.createLinearGradient(0, 0, w, h);
    gr.addColorStop(0, '#f6e2ad'); gr.addColorStop(.42, '#c99f50'); gr.addColorStop(.58, '#efd59a'); gr.addColorStop(1, '#a2762f');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 6;
    for (let x = -h; x < w + h; x += 22) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + h, 0); g.stroke(); }
    for (let i = 0; i < 220; i++) { g.fillStyle = `rgba(255,255,255,${(Math.random() * .45).toFixed(2)})`; g.fillRect(Math.random() * w, Math.random() * h, 1.3, 1.3); }
    g.fillStyle = 'rgba(91,23,48,.6)'; g.font = '600 14px "Cormorant Garamond", Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('SCRATCH HERE', w / 2 + 11, h / 2 + 1);
    g.save(); g.translate(w / 2 - g.measureText('SCRATCH HERE').width / 2 - 7, h / 2 - 7); heartPath(g, 12); g.restore();
    g.globalCompositeOperation = 'destination-out'; g.strokeStyle = '#000'; g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 28;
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
      fx.confetti(r.left + r.width / 2, r.top + r.height / 2, 130, 1.4);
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
  const end = () => { if (!down.current) return; down.current = false; last.current = null; if (!doneRef.current && cleared() > .5) reveal(false); };

  return (
    <motion.div className={`iscr${done ? ' done' : ''}`} id="where" variants={line} custom={3.3} initial="hidden" animate={go ? 'show' : 'hidden'}>
      <p className="ivh"><i />Venue<i /></p>
      <div className="ivband" ref={band}
        onPointerDown={e => { if (doneRef.current) return; e.preventDefault(); down.current = true; last.current = null; try { band.current.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ } at(e); }}
        onPointerMove={e => { if (down.current && !doneRef.current) at(e); }}
        onPointerUp={end} onPointerCancel={end}>
        <motion.div initial={false} animate={done ? { scale: [.92, 1.06, 1] } : { scale: 1 }} transition={{ duration: .6 }}>
          <p className="ivenue">{EVENT.venue}</p>
          <p className="iarea">{EVENT.area}</p>
        </motion.div>
        <canvas ref={cv} className={done ? 'clear' : ''} aria-hidden="true" />
      </div>
      {!done && <button className="ireveal" type="button" onClick={() => reveal(false)}>Can't scratch? Tap to reveal</button>}
    </motion.div>
  );
}

export default function InviteCard({ go }) {
  const ref = useRef(null);
  const [size, setSize] = useState(null);

  useLayoutEffect(() => {
    const el = ref.current;
    const m = () => setSize(s => (s && s.W === el.offsetWidth && Math.abs(s.H - el.offsetHeight) < 2 ? s : { W: el.offsetWidth, H: el.offsetHeight }));
    m();
    const ro = new ResizeObserver(m);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const art = useMemo(() => {
    if (!size || size.W < 50) return null;
    const f = frame(size.W, size.H);
    const d = decor(size.W, size.H, f.box, { cls: 'live' });
    return { back: defs() + f.svg + d.back, front: d.front };
  }, [size]);

  /* the bells in the garland ring when tapped */
  const tapArt = e => {
    const b = e.target.closest && e.target.closest('.bell');
    if (!b) return;
    ringBell(b.classList.contains('b1') ? 1.19 : 1);
    b.classList.remove('ring'); void b.getBoundingClientRect(); b.classList.add('ring');
    const r = b.getBoundingClientRect();
    fx.sparks(r.left + r.width / 2, r.bottom - 6, 16);
  };

  const A = go ? 'show' : 'hidden';
  return (
    <div className={`icard web${go ? ' go' : ''}`} ref={ref}>
      {art && <svg className="iart" viewBox={`0 0 ${size.W} ${size.H}`} aria-hidden="true" dangerouslySetInnerHTML={{ __html: art.back }} />}
      <div className="itext web">
        <motion.svg className="iganesha" viewBox="0 0 100 100" aria-hidden="true" dangerouslySetInnerHTML={{ __html: ganeshaSvg(INK.gold) }}
          initial={{ opacity: 0, scale: .4 }} animate={go ? { opacity: 1, scale: 1 } : { opacity: 0, scale: .4 }} transition={{ delay: .35, type: 'spring', stiffness: 90, damping: 11 }} />
        <motion.p className="iinvoc" lang="hi" variants={line} custom={.8} initial="hidden" animate={A}>॥ श्री गणेशाय नमः ॥</motion.p>
        <motion.p className="icaps" variants={line} custom={1.1} initial="hidden" animate={A}>With the divine blessings of our families</motion.p>
        <motion.p className="icaps" variants={line} custom={1.35} initial="hidden" animate={A}>we joyfully invite you to the engagement of</motion.p>
        <motion.p className="iorn" aria-hidden="true" variants={line} custom={1.55} initial="hidden" animate={A}><i />✿<i /></motion.p>
        <h1 className="inames">
          <motion.span className="iname" variants={write} custom={1.7} initial="hidden" animate={A}>Sheifali</motion.span>{' '}
          <motion.span className="iand" variants={line} custom={2.45} initial="hidden" animate={A}><i />and<i /></motion.span>{' '}
          <motion.span className="iname" variants={write} custom={2.6} initial="hidden" animate={A}>Karan</motion.span>
        </h1>
        <motion.div className="idate" variants={line} custom={3.0} initial="hidden" animate={A}>
          <p className="icaps">Saturday</p>
          <p className="irow"><span>December</span><i /><b>12</b><i /><span>2026</span></p>
          <p className="icaps">Ring ceremony at 12 noon</p>
        </motion.div>
        <VenueScratch go={go} />
        <motion.p className="iclose" variants={line} custom={3.7} initial="hidden" animate={A}>Your presence will make our day complete</motion.p>
        <motion.p className="iheart" aria-hidden="true" variants={line} custom={3.9} initial="hidden" animate={A}>♥</motion.p>
        <motion.a className="pill line imap" href={EVENT.map} target="_blank" rel="noopener" variants={line} custom={4.1} initial="hidden" animate={A} whileTap={{ scale: .95 }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z" /><circle cx="12" cy="10" r="2.4" /></svg>
          Open in Google Maps
        </motion.a>
      </div>
      {art && <svg className="iart top" viewBox={`0 0 ${size.W} ${size.H}`} aria-hidden="true" onClick={tapArt} dangerouslySetInnerHTML={{ __html: art.front }} />}
    </div>
  );
}
