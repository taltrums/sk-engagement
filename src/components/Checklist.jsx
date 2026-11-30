import { AnimatePresence, motion } from 'motion/react';
import { Words } from './Reveal.jsx';
import { Chev } from '../lib/symbols.jsx';
import { QUESTS } from '../config.js';
import { useGame } from '../game.js';

export default function Checklist() {
  const { st } = useGame();
  const n = QUESTS.filter(q => st.d[q.id]).length, all = n === QUESTS.length;
  return (
    <section className="band quest" aria-labelledby="qh">
      <motion.div className="qbox" initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .15 }}
        transition={{ type: 'spring', stiffness: 80, damping: 15 }}>
        <div className="qhead">
          <Words as="h2" id="qh" text="Things to do before 12 December" />
          <span className="qcount">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span key={n} className="qn" initial={{ y: -14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 14, opacity: 0 }}>{n}</motion.span>
            </AnimatePresence>
            {' '}of {QUESTS.length} done
          </span>
        </div>
        <div className="qbar"><motion.i initial={false} animate={{ scaleX: n / QUESTS.length }} transition={{ type: 'spring', stiffness: 70, damping: 15 }} /></div>
        <motion.ol className="quests" initial="hidden" whileInView="show" viewport={{ once: true, amount: .15 }} variants={{ show: { transition: { staggerChildren: .07 } } }}>
          {QUESTS.map(q => {
            const d = !!st.d[q.id];
            return (
              <motion.li key={q.id} variants={{ hidden: { opacity: 0, x: -26 }, show: { opacity: 1, x: 0, transition: { type: 'spring', stiffness: 140, damping: 16 } } }}>
                <a className={`q${d ? ' done' : ''}`} href={q.go}>
                  <motion.span key={d ? 'on' : 'off'} className="tick" initial={{ scale: d ? .3 : 1 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 400, damping: 12 }}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
                      <motion.path d="M5 12.5l4.5 4.5L19 7.5" initial={{ pathLength: d ? 0 : 0 }} animate={{ pathLength: d ? 1 : 0 }} transition={{ duration: .45, delay: .15 }} />
                    </svg>
                  </motion.span>
                  <span><span className="qt">{q.t}</span><span className="qs">{d ? 'Done' : q.s(st)}</span></span>
                  <span className="qgo">Go<Chev /></span>
                </a>
              </motion.li>
            );
          })}
        </motion.ol>
        <AnimatePresence mode="wait" initial={false}>
          <motion.p key={all ? 'a' : 'b'} className={`qprize${all ? ' won' : ''}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            {all ? 'All done. Your guest pass now carries the gold Super Guest stamp.' : `Finish all ${QUESTS.length} to unlock a gold Super Guest stamp on your guest pass.`}
          </motion.p>
        </AnimatePresence>
      </motion.div>
    </section>
  );
}
