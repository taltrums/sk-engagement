import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useAnimate, useInView, useMotionValue, useScroll, useSpring, useTransform, useVelocity } from 'motion/react';
import Diyas from './Diyas.jsx';
import InviteCard from './InviteCard.jsx';
import { STAR4 } from '../lib/symbols.jsx';
import { fx } from '../lib/fx.js';
import { jingle } from '../lib/sound.js';
import { LINES, YAY, img } from '../config.js';
import { useGame } from '../game.js';

const SPARKLES = {
  K: [['4%', '14%', 0, 16], ['82%', '30%', .8, 12], ['10%', '58%', 1.6, 11]],
  S: [['80%', '12%', .4, 16], ['6%', '34%', 1.2, 12], ['84%', '62%', 2, 11]]
};

function Figure({ who, src, w, h, name, go, delay, bubble, skew, squash, onTap, onDragCheck, setRef }) {
  const [scope, animateIn] = useAnimate();
  const x = useMotionValue(0);
  const tilt = useTransform(useSpring(useVelocity(x), { stiffness: 300, damping: 30 }), [-1400, 0, 1400], [-16, 0, 16], { clamp: true });
  const dragged = useRef(false);
  const [dragging, setDragging] = useState(false);

  const hop = () => {
    animateIn('.hopper', { y: [0, -40, 0, -12, 0], scaleY: [1, .88, 1.06, .97, 1], scaleX: [1, 1.08, .96, 1.02, 1] }, { duration: .9, ease: 'easeOut' });
    animateIn('.shadow', { scaleX: [1, .55, 1, .8, 1], opacity: [1, .45, 1, .8, 1] }, { duration: .9, ease: 'easeOut' });
  };

  return (
    <motion.figure ref={el => { scope.current = el; setRef(who, el); }} className={`fig ${who === 'K' ? 'k' : 's'}`} style={{ zIndex: dragging ? 8 : 3 }}
      initial={{ x: who === 'K' ? '-150%' : '150%', rotate: who === 'K' ? -30 : 30, opacity: 0 }}
      animate={go ? { x: 0, rotate: 0, opacity: 1 } : undefined}
      transition={{ type: 'spring', stiffness: 55, damping: 9, delay }}>
      <AnimatePresence>
        {bubble && (
          <motion.span key={bubble.id} className="bub" aria-hidden="true" initial={{ opacity: 0, scale: .3, y: 14 }} animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: .6, y: -8, transition: { duration: .18 } }} transition={{ type: 'spring', stiffness: 420, damping: 20 }}>
            {bubble.text}
          </motion.span>
        )}
      </AnimatePresence>
      <motion.button type="button" className="tapfig" aria-label={`Make ${name} dance`}
        drag="x" dragSnapToOrigin dragTransition={{ bounceStiffness: 200, bounceDamping: 10 }} style={{ x, rotate: tilt }} whileDrag={{ scale: 1.08 }}
        onDragStart={() => { dragged.current = true; setDragging(true); }}
        onDrag={() => onDragCheck(who)}
        onDragEnd={() => { setDragging(false); setTimeout(() => { dragged.current = false; }, 80); }}
        onClick={() => { if (dragged.current) return; hop(); onTap(who); }}>
        <span className="hopper">
          <motion.span className="squash" style={{ skewX: skew, scaleY: squash }}>
            <span className="lean"><img className="wig" src={src} alt={name} width={w} height={h} draggable="false" /></span>
          </motion.span>
        </span>
      </motion.button>
      <span className="shadow" aria-hidden="true" />
      {SPARKLES[who].map(([x0, y0, d, z], i) => (
        <svg key={i} className="spk" viewBox="0 0 24 24" style={{ '--x': x0, '--y': y0, '--d': `${d}s`, '--z': `${z}px` }} aria-hidden="true"><path d={STAR4} fill="currentColor" /></svg>
      ))}
    </motion.figure>
  );
}

export default function Stage({ go }) {
  const { st, patch, complete } = useGame();
  const stageRef = useRef(null), midRef = useRef(null);
  const figs = useRef({});
  const stRef = useRef(st); stRef.current = st;
  const inView = useInView(stageRef, { amount: .2 });
  const inViewRef = useRef(inView); inViewRef.current = inView;
  const [bub, setBub] = useState({ K: null, S: null });
  const timers = useRef({});

  /* the figures squash and lean as you scroll fast */
  const { scrollY } = useScroll();
  const sv = useSpring(useVelocity(scrollY), { stiffness: 240, damping: 22 });
  const skew = useTransform(sv, [-2600, 0, 2600], [10, 0, -10], { clamp: true });
  const squash = useTransform(sv, [-2600, 0, 2600], [1.08, 1, .92], { clamp: true });
  const setRef = useCallback((who, el) => { figs.current[who] = el; }, []);

  const say = useCallback((who, text, ms = 2300) => {
    setBub(b => ({ ...b, [who]: { text, id: Math.random() } }));
    clearTimeout(timers.current[who]);
    timers.current[who] = setTimeout(() => setBub(b => ({ ...b, [who]: null })), ms);
  }, []);

  useEffect(() => {
    if (!go) return;
    let bi = 0;
    const next = () => {
      if (!inViewRef.current || document.hidden) return;
      const who = bi % 2 ? 'S' : 'K', arr = LINES[who];
      say(who, arr[Math.floor(bi / 2) % arr.length]);
      bi++;
    };
    const t0 = setTimeout(next, 1900);
    const iv = setInterval(next, 2900);
    const hv = setInterval(() => {
      if (!inViewRef.current || document.hidden || !midRef.current) return;
      const r = midRef.current.getBoundingClientRect();
      if (r.width) fx.hearts(r.left + r.width / 2, r.top + r.height * .3, 3);
    }, 4200);
    const tm = timers.current;
    return () => { clearTimeout(t0); clearInterval(iv); clearInterval(hv); Object.values(tm).forEach(clearTimeout); };
  }, [go, say]);

  const wigRect = who => { const im = figs.current[who] && figs.current[who].querySelector('.wig'); return im ? im.getBoundingClientRect() : null; };

  const onTap = useCallback(who => {
    const r = wigRect(who);
    if (r) { fx.hearts(r.left + r.width / 2, r.top + r.height * .18, 10); fx.sparks(r.left + r.width / 2, r.top + r.height * .45, 18); }
    say(who, YAY[(Math.random() * YAY.length) | 0], 1500);
    const d = stRef.current.danced;
    if (!d.includes(who)) {
      const nd = [...d, who];
      patch({ danced: nd });
      if (nd.length === 2) complete('dance');
    }
  }, [say, patch, complete]);

  const meetAt = useRef(0);
  const onDragCheck = useCallback(who => {
    const a = wigRect(who), b = wigRect(who === 'K' ? 'S' : 'K');
    if (!a || !b) return;
    const ax = (a.left + a.right) / 2, bx = (b.left + b.right) / 2;
    if (Math.abs(ax - bx) < Math.max(a.width, b.width) * .62 && performance.now() - meetAt.current > 1600) {
      meetAt.current = performance.now();
      const mx = (ax + bx) / 2, my = Math.min(a.top, b.top) + a.height * .22;
      fx.hearts(mx, my, 18); fx.sparks(mx, my, 50); fx.confetti(mx, my, 70, 1.2, .8);
      say('K', 'Together!', 1900); say('S', 'Forever!', 1900);
      jingle();
      complete('meet');
    }
  }, [say, complete]);

  return (
    <section className="hero" id="top" tabIndex={-1} aria-label="The invitation">
      <div className="herogrid" ref={stageRef}>
        <div className="hcard"><InviteCard go={go} /></div>
        <Figure who="K" name="Karan" src={img('karan.webp')} w={345} h={827} go={go} delay={.6} bubble={bub.K} skew={skew} squash={squash}
          onTap={onTap} onDragCheck={onDragCheck} setRef={setRef} />
        <div className="mid" ref={midRef} aria-hidden="true">
          <motion.svg className="rings" viewBox="0 0 64 48" initial={{ scale: 0, rotate: -40 }} animate={go ? { scale: 1, rotate: 0 } : undefined} transition={{ delay: 1.2, type: 'spring', stiffness: 120, damping: 9 }}>
            <circle cx="24" cy="29" r="13" fill="none" stroke="url(#brass)" strokeWidth="3.4" />
            <circle cx="40" cy="29" r="13" fill="none" stroke="url(#brass)" strokeWidth="3.4" />
            <path d="M36 11l4-5 4 5-4 4.5z" fill="#fff4f8" stroke="#c99643" strokeWidth="1" />
          </motion.svg>
        </div>
        <Figure who="S" name="Sheifali" src={img('sheifali.webp')} w={377} h={855} go={go} delay={.75} bubble={bub.S} skew={skew} squash={squash}
          onTap={onTap} onDragCheck={onDragCheck} setRef={setRef} />
      </div>
      <motion.p className="tapme" initial={{ opacity: 0, y: 10 }} animate={go ? { opacity: 1, y: 0 } : undefined} transition={{ delay: 2.2 }}>
        Tap Karan and Sheifali to dance, or drag one to the other
      </motion.p>
      <Diyas />
    </section>
  );
}
