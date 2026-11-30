import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';
import { Ganesha, Mandala } from '../lib/symbols.jsx';
import { cornerGarlands, defs } from '../lib/cardArt.js';
import { fx } from '../lib/fx.js';
import { petals } from '../lib/petals.js';
import { ringBell } from '../lib/sound.js';
import { startOpening } from '../lib/player.js';
import { useGame } from '../game.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const HELLO = "You're invited";

export default function Envelope({ onOpened }) {
  const { reduce } = useGame();
  const [opening, setOpening] = useState(false);
  const envRef = useRef(null), sealRef = useRef(null);
  const rx = useMotionValue(0), ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 110, damping: 13 }), sry = useSpring(ry, { stiffness: 110, damping: 13 });
  const [vp, setVp] = useState(() => ({ W: window.innerWidth, H: window.innerHeight }));
  useEffect(() => {
    const r = () => setVp(v => (v.W === window.innerWidth ? v : { W: window.innerWidth, H: window.innerHeight }));
    window.addEventListener('resize', r);
    return () => window.removeEventListener('resize', r);
  }, []);
  const garland = useMemo(() => defs() + cornerGarlands(vp.W, vp.H, 'live'), [vp.W, vp.H]);

  const tilt = e => {
    if (opening || !envRef.current) return;
    const r = envRef.current.getBoundingClientRect();
    rx.set(clamp((e.clientY - r.top - r.height / 2) / r.height, -1, 1) * -11);
    ry.set(clamp((e.clientX - r.left - r.width / 2) / r.width, -1, 1) * 15);
  };

  const open = () => {
    if (opening) return;
    setOpening(true); rx.set(0); ry.set(0);
    ringBell(1);
    startOpening();
    setTimeout(() => ringBell(1.26), 260);
    const r = sealRef.current.getBoundingClientRect();
    fx.sparks(r.left + r.width / 2, r.top + r.height / 2, 90);
    setTimeout(() => petals(24, true), reduce ? 0 : 900);
    setTimeout(onOpened, reduce ? 80 : 2150);
  };

  return (
    <motion.div className="intro" onPointerMove={tilt} onPointerLeave={() => { rx.set(0); ry.set(0); }}
      onClick={e => { if (e.target === e.currentTarget) open(); }}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 1.14, filter: 'blur(10px)' }}
      transition={{ duration: .75, ease: [.4, 0, .2, 1] }}>
      <Mandala className="mandala" />
      <svg className="igarland" viewBox={`0 0 ${vp.W} ${vp.H}`} preserveAspectRatio="xMidYMin slice" aria-hidden="true" dangerouslySetInnerHTML={{ __html: garland }} />
      <motion.p className="shubh" lang="hi" initial={{ opacity: 0, y: -14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .15, duration: .6 }}>
        ॥ शुभ सगाई ॥
      </motion.p>
      <p className="hi" aria-label={HELLO}>
        {HELLO.split('').map((ch, i) => (
          <motion.span key={i} aria-hidden="true" initial={{ opacity: 0, y: 18, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ delay: .35 + i * .045, type: 'spring', stiffness: 200, damping: 18 }}>
            {ch === ' ' ? ' ' : ch}
          </motion.span>
        ))}
      </p>
      <motion.div className="ewrap" initial={{ y: 90, scale: .7, rotate: -9, opacity: 0 }} animate={{ y: 0, scale: 1, rotate: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 70, damping: 12, delay: .25 }}>
        <motion.div animate={opening ? { y: 0 } : { y: [0, -9, 0] }}
          transition={opening ? { duration: .3 } : { duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}>
          <motion.button ref={envRef} type="button" className={`env${opening ? ' open' : ''}`} style={{ rotateX: srx, rotateY: sry }}
            onClick={open} aria-label="Open the invitation" aria-expanded={opening} whileTap={opening ? undefined : { scale: .96 }}>
            <span className="eback" />
            <span className="mini" aria-hidden="true">
              <Ganesha className="mini-g" />
              <span className="mn">Sheifali <i className="amp">&amp;</i> Karan</span>
              <span className="md">12.12.2026</span>
            </span>
            <svg className="pocket" viewBox="0 0 300 204" preserveAspectRatio="none" aria-hidden="true">
              <path d="M0 0L146 110L0 204Z" fill="url(#pk)" stroke="#d4b6a8" strokeWidth=".8" />
              <path d="M300 0L154 110L300 204Z" fill="url(#pk)" stroke="#d4b6a8" strokeWidth=".8" />
              <path d="M0 204L150 96L300 204Z" fill="url(#pp)" stroke="#d4b6a8" strokeWidth=".8" />
            </svg>
            <span className="flap" aria-hidden="true">
              <span className="face out"><svg viewBox="0 0 300 118" preserveAspectRatio="none"><path d="M0 0H300L161 113Q150 120 139 113Z" fill="url(#pp)" stroke="#d4b6a8" strokeWidth=".8" /></svg></span>
              <span className="face in"><svg viewBox="0 0 300 118" preserveAspectRatio="none"><path d="M0 118H300L161 5Q150 -2 139 5Z" fill="url(#ln)" /></svg></span>
            </span>
            <span className="seal" ref={sealRef} aria-hidden="true">
              <span className="half l"><svg viewBox="0 0 100 100"><use href="#seal" /></svg></span>
              <span className="half r"><svg viewBox="0 0 100 100"><use href="#seal" /></svg></span>
            </span>
          </motion.button>
        </motion.div>
      </motion.div>
      <motion.p className="tap" initial={{ opacity: 0 }} animate={opening ? { opacity: 0 } : { opacity: [.5, 1, .5] }}
        transition={opening ? { duration: .3 } : { duration: 2.2, repeat: Infinity, delay: 1.2 }}>
        Tap the seal to open, with sound on
      </motion.p>
    </motion.div>
  );
}
