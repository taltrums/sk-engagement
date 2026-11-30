import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useAnimate, useInView, useMotionValue, useScroll, useSpring, useTransform, useVelocity } from 'motion/react';
import Toran from './Toran.jsx';
import Diyas from './Diyas.jsx';
import Venue from './Venue.jsx';
import { Ganesha, STAR4 } from '../lib/symbols.jsx';
import { archPath } from '../lib/arch.js';
import { fx } from '../lib/fx.js';
import { petals } from '../lib/petals.js';
import { jingle, ringBell } from '../lib/sound.js';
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
  const heroRef = useRef(null), stageRef = useRef(null), midRef = useRef(null), archRef = useRef(null), gRef = useRef(null);
  const figs = useRef({});
  const stRef = useRef(st); stRef.current = st;
  const inView = useInView(stageRef, { amount: .2 });
  const inViewRef = useRef(inView); inViewRef.current = inView;
  const [bub, setBub] = useState({ K: null, S: null });
  const timers = useRef({});
  const [arch, setArch] = useState(null);

  /* the figures squash and lean as you scroll fast */
  const { scrollY } = useScroll();
  const sv = useSpring(useVelocity(scrollY), { stiffness: 240, damping: 22 });
  const skew = useTransform(sv, [-2600, 0, 2600], [10, 0, -10], { clamp: true });
  const squash = useTransform(sv, [-2600, 0, 2600], [1.08, 1, .92], { clamp: true });
  /* the garland drifts slower than the page */
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const toranY = useTransform(scrollYProgress, [0, 1], [0, 160]);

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
      fx.hearts(r.left + r.width / 2, r.bottom - 10, 3);
    }, 4200);
    const tm = timers.current;
    return () => { clearTimeout(t0); clearInterval(iv); clearInterval(hv); Object.values(tm).forEach(clearTimeout); };
  }, [go, say]);

  useLayoutEffect(() => {
    const el = archRef.current;
    const m = () => setArch(a => (a && a.w === el.clientWidth && a.h === el.clientHeight ? a : { w: el.clientWidth, h: el.clientHeight }));
    m();
    const ro = new ResizeObserver(m);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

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

  const bless = () => {
    ringBell(1.5);
    const r = gRef.current.getBoundingClientRect();
    fx.sparks(r.left + r.width / 2, r.top + r.height / 2, 44);
    petals(10, true);
  };

  const outer = arch ? archPath(1, 1, arch.w - 1, arch.h) : '';
  const inner = arch ? archPath(8, 11, arch.w - 8, arch.h) : '';

  return (
    <section className="hero" id="top" ref={heroRef} tabIndex={-1} aria-label="The invitation">
      <motion.div style={{ y: toranY }} className="toranlayer"><Toran go={go} /></motion.div>
      <div className="crest">
        <motion.button ref={gRef} type="button" className="gbtn" aria-label="Ganesha. Tap for a blessing" onClick={bless}
          initial={{ scale: 0, opacity: 0, y: 24 }} animate={go ? { scale: 1, opacity: 1, y: 0 } : undefined}
          transition={{ type: 'spring', stiffness: 110, damping: 9, delay: .35 }} whileTap={{ scale: .9 }}>
          <span className="halo" aria-hidden="true" />
          <Ganesha className="ganesha" />
        </motion.button>
        <motion.p className="invoc" lang="hi" initial={{ opacity: 0, y: 8 }} animate={go ? { opacity: 1, y: 0 } : undefined} transition={{ delay: .65, duration: .6 }}>
          ॥ श्री गणेशाय नमः ॥
        </motion.p>
      </div>
      <div className="stage" ref={stageRef}>
        <Figure who="K" name="Karan" src={img('karan.webp')} w={345} h={827} go={go} delay={.35} bubble={bub.K} skew={skew} squash={squash}
          onTap={onTap} onDragCheck={onDragCheck} setRef={setRef} />
        <div className="mid" ref={midRef}>
          <div className="archbox" ref={archRef}>
            {arch && (
              <svg className="archline" width={arch.w} height={arch.h} viewBox={`0 0 ${arch.w} ${arch.h}`} aria-hidden="true">
                <motion.path d={outer} strokeWidth="1" strokeOpacity=".5" initial={{ pathLength: 0 }} animate={go ? { pathLength: 1 } : undefined} transition={{ duration: 1.8, ease: 'easeInOut', delay: .75 }} />
                <motion.path d={inner} strokeWidth="1.6" initial={{ pathLength: 0 }} animate={go ? { pathLength: 1 } : undefined} transition={{ duration: 1.6, ease: 'easeInOut', delay: .55 }} />
              </svg>
            )}
            <h1 className="names">
              <motion.span className="nm" initial={{ clipPath: 'inset(-30% 100% -30% -10%)' }} animate={go ? { clipPath: 'inset(-30% -12% -30% -10%)' } : undefined} transition={{ duration: 1, ease: [.65, 0, .35, 1], delay: .85 }}>Sheifali</motion.span>{' '}
              <motion.i className="amp" initial={{ scale: 0, rotate: -120, opacity: 0 }} animate={go ? { scale: 1, rotate: 0, opacity: 1 } : undefined} transition={{ type: 'spring', stiffness: 200, damping: 11, delay: 1.5 }}>&amp;</motion.i>{' '}
              <motion.span className="nm" initial={{ clipPath: 'inset(-30% 100% -30% -10%)' }} animate={go ? { clipPath: 'inset(-30% -12% -30% -10%)' } : undefined} transition={{ duration: .8, ease: [.65, 0, .35, 1], delay: 1.6 }}>Karan</motion.span>
            </h1>
            <motion.p className="mid-t" initial={{ opacity: 0, y: 12 }} animate={go ? { opacity: 1, y: 0 } : undefined} transition={{ delay: 2, duration: .6 }}>invite you to their engagement on</motion.p>
            <motion.p className="mid-d" initial={{ opacity: 0, scale: .5 }} animate={go ? { opacity: 1, scale: 1 } : undefined} transition={{ type: 'spring', stiffness: 160, damping: 10, delay: 2.25 }}>
              <span className="shimmer">12th December</span>
            </motion.p>
          </div>
        </div>
        <Figure who="S" name="Sheifali" src={img('sheifali.webp')} w={377} h={855} go={go} delay={.5} bubble={bub.S} skew={skew} squash={squash}
          onTap={onTap} onDragCheck={onDragCheck} setRef={setRef} />
      </div>
      <motion.p className="tapme" initial={{ opacity: 0, y: 10 }} animate={go ? { opacity: 1, y: 0 } : undefined} transition={{ delay: 2.6 }}>
        Tap us to dance, or drag one of us to the other
      </motion.p>
      <Diyas />
      <Venue />
    </section>
  );
}
