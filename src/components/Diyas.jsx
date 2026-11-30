import { useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { fx } from '../lib/fx.js';
import { petals } from '../lib/petals.js';
import { blessSfx, lightSfx } from '../lib/sound.js';
import { useGame } from '../game.js';

const FLOOR = ['#d7263d', '#f39a1e', '#f6c90e', '#2fa35f', '#ec5f9a'];

/* a strip of rangoli for the diyas to sit on */
function Floor() {
  const motifs = Array.from({ length: 15 }, (_, i) => i);
  return (
    <svg className="rang" viewBox="0 0 360 44" preserveAspectRatio="none" aria-hidden="true">
      <path d="M4 22Q180 2 356 22Q180 42 4 22Z" fill="#fff4e0" fillOpacity=".55" stroke="#e3c48d" strokeWidth="1" />
      {motifs.map(i => {
        const x = 18 + i * 23.2, y = 22 + Math.sin((i / 14) * Math.PI) * 0;
        const c = FLOOR[i % FLOOR.length];
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            <path d="M0 -7C3 -3 3 3 0 7C-3 3 -3 -3 0 -7Z" fill={c} />
            <path d="M-7 0C-3 -3 3 -3 7 0C3 3 -3 3 -7 0Z" fill={c} fillOpacity=".55" />
            <circle r="1.6" fill="#fff4e0" />
          </g>
        );
      })}
    </svg>
  );
}

function Lamp({ on }) {
  return (
    <svg viewBox="0 0 60 52" aria-hidden="true">
      <motion.circle cx="30" cy="15" r="17" fill="url(#glow)" initial={false} animate={{ opacity: on ? 1 : 0, scale: on ? 1 : .3 }} transition={{ duration: .6 }} />
      <motion.g initial={false} animate={{ scale: on ? 1 : 0, opacity: on ? 1 : 0 }} style={{ originX: .5, originY: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 11 }}>
        <g className="flick">
          <path d="M30 2C34.6 9 37 15 34.4 20.6C32.8 24.2 27.2 24.2 25.6 20.6C23 15 25.4 9 30 2Z" fill="url(#flame)" />
          <path d="M30 13C31.6 16 32 18.4 31 20.6C30.4 21.8 29.6 21.8 29 20.6C28 18.4 28.4 16 30 13Z" fill="#fffef5" />
        </g>
      </motion.g>
      <path d="M30 23.5V27" stroke="#3a1a08" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M5 27C7 39 17 46 30 46C43 46 53 39 55 27C47 31 39 32 30 32C21 32 13 31 5 27Z" fill="url(#clay)" />
      <ellipse cx="30" cy="27.6" rx="25" ry="4.6" fill="#a8471f" />
      <ellipse cx="30" cy="27.8" rx="21" ry="3" fill="#5a2a0c" />
      <g fill="#ffd36e"><circle cx="13" cy="36" r="1.2" /><circle cx="21" cy="39.6" r="1.2" /><circle cx="30" cy="40.8" r="1.2" /><circle cx="39" cy="39.6" r="1.2" /><circle cx="47" cy="36" r="1.2" /></g>
      <path d="M10 33Q30 41 50 33" stroke="#fff3d6" strokeOpacity=".5" strokeWidth=".8" fill="none" />
      <ellipse cx="30" cy="46.4" rx="8" ry="1.6" fill="#5c200b" />
    </svg>
  );
}

export default function Diyas() {
  const { st, patch, complete } = useGame();
  const lit = st.lit, n = lit.filter(Boolean).length, all = n === 5;
  const refs = useRef([]), rowRef = useRef(null);

  const light = i => {
    const r = refs.current[i].getBoundingClientRect();
    if (lit[i]) { fx.sparks(r.left + r.width / 2, r.top + r.height * .25, 10); return; }
    const next = lit.map((v, k) => (k === i ? true : v));
    patch({ lit: next });
    lightSfx(next.filter(Boolean).length - 1);
    fx.sparks(r.left + r.width / 2, r.top + r.height * .25, 26);
    if (next.every(Boolean)) {
      setTimeout(() => {
        blessSfx();
        petals(26, true);
        const b = rowRef.current.getBoundingClientRect();
        fx.confetti(b.left + b.width / 2, b.top, 130, 1.3);
        complete('diyas');
      }, 380);
    }
  };

  return (
    <section className="diyas" id="diyas" aria-labelledby="dh">
      <AnimatePresence mode="wait" initial={false}>
        <motion.p key={all ? 'all' : 'some'} className={`dh${all ? ' lit' : ''}`} id="dh" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
          {all ? 'Shubh ho! All five diyas are glowing for them.' : n ? `${n} of 5 diyas lit. Keep going!` : 'Light the five diyas for the couple'}
        </motion.p>
      </AnimatePresence>
      <div className={`floor${all ? ' all' : ''}`} ref={rowRef}>
        <Floor />
        <div className="drow">
          {lit.map((on, i) => (
            <motion.button key={i} ref={el => { refs.current[i] = el; }} type="button" className={`diya${on ? ' on' : ''}`} aria-pressed={on}
              aria-label={on ? `Diya ${i + 1} is lit` : `Light diya ${i + 1}`} onClick={() => light(i)}
              initial={{ y: 34, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true, amount: .5 }}
              transition={{ type: 'spring', stiffness: 150, damping: 12, delay: i * .08 }} whileTap={{ scale: .88 }}>
              <Lamp on={on} />
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  );
}
