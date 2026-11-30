import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion, useReducedMotion, useScroll, useSpring } from 'motion/react';
import Envelope from './components/Envelope.jsx';
import Stage from './components/Stage.jsx';
import Song from './components/Song.jsx';
import Rsvp from './components/Rsvp.jsx';
import Rangoli from './components/Rangoli.jsx';
import Checklist from './components/Checklist.jsx';
import Countdown from './components/Countdown.jsx';
import GuestPass from './components/GuestPass.jsx';
import Footer from './components/Footer.jsx';
import Fabs from './components/Fabs.jsx';
import { SvgDefs } from './lib/symbols.jsx';
import { fx, initFx } from './lib/fx.js';
import { initPetals } from './lib/petals.js';
import { blessSfx } from './lib/sound.js';
import { loadState, saveState } from './lib/store.js';
import { QUESTS } from './config.js';
import { Game } from './game.js';

function ScrollBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: .001 });
  return <motion.div className="progress" style={{ scaleX }} aria-hidden="true" />;
}

export default function App() {
  const reduce = useReducedMotion();
  const [intro, setIntro] = useState(true);
  const [round, setRound] = useState(0);
  const [st, setSt] = useState(loadState);
  const stRef = useRef(st);
  const [toasts, setToasts] = useState([]);
  const passRef = useRef(null);
  const fxRef = useRef(null), petalRef = useRef(null);

  const toast = useCallback(msg => {
    const id = Math.random().toString(36).slice(2);
    setToasts(t => [...t.slice(-1), { id, msg }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3200);
  }, []);

  const commit = useCallback(next => { stRef.current = next; setSt(next); saveState(next); }, []);
  const patch = useCallback(obj => commit({ ...stRef.current, ...obj }), [commit]);

  const complete = useCallback(id => {
    const cur = stRef.current;
    if (cur.d[id]) return;
    const next = { ...cur, d: { ...cur.d, [id]: 1 } };
    commit(next);
    const n = QUESTS.filter(q => next.d[q.id]).length;
    if (n === QUESTS.length) {
      setTimeout(() => {
        toast(`All ${QUESTS.length} done. You are officially a Super Guest!`);
        fx.confetti(window.innerWidth / 2, window.innerHeight * .75, 230, 1.6, 1.15);
        blessSfx();
        if (passRef.current && id !== 'pass') passRef.current();
      }, 900);
    } else {
      const q = QUESTS.find(x => x.id === id);
      toast(`${q.t}: done. ${n} of ${QUESTS.length}`);
    }
  }, [commit, toast]);

  useEffect(() => { initFx(fxRef.current, reduce); }, [reduce]);
  useEffect(() => { document.body.classList.toggle('lock', intro); }, [intro]);
  useEffect(() => { if (!intro) initPetals(petalRef.current, reduce); }, [intro, reduce]);

  /* a sparkle trail follows your finger, and taps on empty space twinkle */
  useEffect(() => {
    if (reduce) return;
    let last = 0;
    const move = e => {
      const now = performance.now();
      if (now - last < (e.pointerType === 'mouse' ? 22 : 34)) return;
      last = now;
      fx.trail(e.clientX, e.clientY);
    };
    const down = e => {
      if (e.target.closest && e.target.closest('button,a,input,textarea,label,canvas,select,.vband,.intro')) return;
      fx.sparks(e.clientX, e.clientY, 10);
    };
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerdown', down, { passive: true });
    return () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerdown', down); };
  }, [reduce]);

  const opened = useCallback(() => {
    setIntro(false);
    setTimeout(() => complete('open'), 2600);
    setTimeout(() => { const h = document.getElementById('top'); if (h) h.focus({ preventScroll: true }); }, 900);
  }, [complete]);

  const again = useCallback(() => {
    window.scrollTo(0, 0);
    setRound(r => r + 1);
    setIntro(true);
  }, []);

  const ctx = useMemo(() => ({ st, patch, complete, toast, reduce, passRef }), [st, patch, complete, toast, reduce]);

  return (
    <MotionConfig reducedMotion="user">
      <Game.Provider value={ctx}>
        <SvgDefs />
        {!intro && <ScrollBar />}
        <AnimatePresence>{intro && <Envelope key={`env${round}`} onOpened={opened} />}</AnimatePresence>
        <main inert={intro ? true : undefined}>
          <Stage key={round} go={!intro} />
          <Song />
          <Rsvp />
          <Rangoli />
          <Checklist />
          <Countdown />
          <GuestPass />
          <Footer onAgain={again} />
        </main>
        {!intro && <Fabs />}
        <div className="toasts" role="status" aria-live="polite">
          <AnimatePresence>
            {toasts.map(t => (
              <motion.div key={t.id} className="toast" layout initial={{ opacity: 0, y: -30, scale: .9 }} animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -16, scale: .95 }} transition={{ type: 'spring', stiffness: 380, damping: 26 }}>
                {t.msg}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
        <div className="petals" ref={petalRef} aria-hidden="true" />
        <canvas className="fx" ref={fxRef} aria-hidden="true" />
      </Game.Provider>
    </MotionConfig>
  );
}
