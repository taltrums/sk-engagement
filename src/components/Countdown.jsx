import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Words } from './Reveal.jsx';
import { Kalash } from '../lib/symbols.jsx';
import { fx } from '../lib/fx.js';
import { ringBell } from '../lib/sound.js';
import { EVENT, sandboxed } from '../config.js';

const UN = [['day', 864e5, 1e9], ['hour', 36e5, 24], ['minute', 6e4, 60], ['second', 1e3, 60]];

function Digit({ v }) {
  return (
    <span className="dg">
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span key={v} initial={{ y: '-90%', opacity: 0, rotateX: 70 }} animate={{ y: '0%', opacity: 1, rotateX: 0 }} exit={{ y: '90%', opacity: 0, rotateX: -70 }}
          transition={{ type: 'spring', stiffness: 260, damping: 24 }}>{v}</motion.span>
      </AnimatePresence>
    </span>
  );
}

export default function Countdown() {
  const [now, setNow] = useState(() => Date.now());
  const kRef = useRef(null);
  useEffect(() => { const iv = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(iv); }, []);
  const ms = EVENT.start - now;
  const vals = UN.map(([, size, mod]) => Math.floor(Math.max(0, ms) / size) % mod);

  const tapKalash = () => {
    ringBell(1.12);
    const r = kRef.current.getBoundingClientRect();
    fx.sparks(r.left + r.width / 2, r.top + r.height * .3, 36);
  };

  return (
    <section className="band wine count" aria-labelledby="ct">
      <motion.button ref={kRef} type="button" className="kbtn" aria-label="Mangal kalash. Tap for good luck" onClick={tapKalash}
        initial={{ opacity: 0, y: 40, scale: .7 }} whileInView={{ opacity: 1, y: 0, scale: 1 }} viewport={{ once: true }}
        transition={{ type: 'spring', stiffness: 90, damping: 10 }} whileTap={{ rotate: [0, -10, 9, -5, 0], transition: { duration: .5 } }}>
        <Kalash className="kalash" />
      </motion.button>
      <Words as="h2" id="ct" text="Counting down to the celebration" />
      {ms > 0 ? (
        <div className="clock" role="timer" aria-label={`${vals[0]} days, ${vals[1]} hours and ${vals[2]} minutes to go`}>
          {UN.map(([name], i) => (
            <motion.div className="unit" key={name} initial={{ opacity: 0, y: 30, rotateX: -60 }} whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
              viewport={{ once: true }} transition={{ type: 'spring', stiffness: 100, damping: 13, delay: .1 + i * .1 }}>
              <div className="tile" aria-hidden="true">
                {String(vals[i]).padStart(2, '0').split('').map((c, k, a) => <Digit key={a.length - k} v={c} />)}
              </div>
              <span aria-hidden="true">{vals[i] === 1 ? name : name + 's'}</span>
            </motion.div>
          ))}
        </div>
      ) : (
        <p className="cdone">{ms > -EVENT.hours * 36e5 ? 'The celebration is happening right now.' : 'Thank you for celebrating with us.'}</p>
      )}
      {ms > 0 && (
        <div className="calrow">
          <motion.a className="pill gold" href={EVENT.gcal} target="_blank" rel="noopener" whileHover={{ y: -2 }} whileTap={{ scale: .95 }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5" /><path d="M3.5 10h17M8 3v4M16 3v4" /></svg>
            Add to Google Calendar
          </motion.a>
          {!sandboxed && (
            <motion.a className="pill ghost" href="event.ics" download="sheifali-karan-engagement.ics" whileHover={{ y: -2 }} whileTap={{ scale: .95 }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 19.5h14" /></svg>
              Apple or Outlook calendar
            </motion.a>
          )}
        </div>
      )}
    </section>
  );
}
