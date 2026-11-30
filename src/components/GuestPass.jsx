import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useAnimate, useInView, useMotionTemplate, useMotionValue, useSpring, useTransform } from 'motion/react';
import { Words, Rise } from './Reveal.jsx';
import { drawPass } from '../lib/pass.js';
import { fx } from '../lib/fx.js';
import { QUESTS, sandboxed } from '../config.js';
import { useGame } from '../game.js';

export default function GuestPass() {
  const { st, complete, toast, passRef } = useGame();
  const stRef = useRef(st); stRef.current = st;
  const [name, setName] = useState('');
  const nameRef = useRef(''); nameRef.current = name;
  const [url, setUrl] = useState('');
  const [made, setMade] = useState(false);
  const [canShare, setCanShare] = useState(false);
  const [dl, setDl] = useState(null);
  const blob = useRef(null), urlRef = useRef('');
  const box = useRef(null), inputRef = useRef(null);
  const near = useInView(box, { margin: '600px 0px', once: true });
  const [scope, animateCard] = useAnimate();

  /* the pass tilts toward your finger, with a moving shine */
  const rx = useMotionValue(0), ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 150, damping: 14 }), sry = useSpring(ry, { stiffness: 150, damping: 14 });
  const sx = useTransform(sry, [-16, 16], [0, 100]), sy = useTransform(srx, [-12, 12], [100, 0]);
  const shine = useMotionTemplate`radial-gradient(circle at ${sx}% ${sy}%, rgba(255,255,255,.55), rgba(255,255,255,0) 55%)`;
  const tilt = e => {
    const r = e.currentTarget.getBoundingClientRect();
    rx.set(((e.clientY - r.top) / r.height - .5) * -22);
    ry.set(((e.clientX - r.left) / r.width - .5) * 30);
  };

  const make = useCallback(async preview => {
    const nm = preview ? 'Your name' : (nameRef.current.trim() || 'Our guest');
    const s = stRef.current;
    const sup = !preview && QUESTS.every(q => s.d[q.id] || q.id === 'pass');
    const b = await drawPass(nm, sup);
    if (!b) return;
    blob.current = b;
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = URL.createObjectURL(b);
    setUrl(urlRef.current);
    if (!preview) {
      setMade(true);
      if (!sandboxed) {
        try { setCanShare(!!(navigator.canShare && navigator.canShare({ files: [new File([b], 'guest-pass.png', { type: 'image/png' })] }))); } catch (e) { setCanShare(false); }
      }
      if (scope.current) {
        animateCard(scope.current, { rotateY: [0, 360], scale: [1, .9, 1] }, { duration: .9, ease: [.3, .7, .2, 1] });
        const r = scope.current.getBoundingClientRect();
        setTimeout(() => fx.sparks(r.left + r.width / 2, r.top + r.height / 2, 60), 500);
      }
    }
  }, [animateCard, scope]);

  useEffect(() => { if (near && !urlRef.current) make(true); }, [near, make]);
  useEffect(() => { if (st.rsvp && st.rsvp.name && !nameRef.current) setName(st.rsvp.name); }, [st.rsvp]);
  useEffect(() => {
    if (!sandboxed) return;
    (async () => { try { const d = await window.claude.use('downloads'); if (d) setDl(d); } catch (e) { /* not offered */ } })();
  }, []);

  const submit = e => {
    e.preventDefault();
    if (!name.trim()) { inputRef.current.focus(); toast('Add your name first'); return; }
    inputRef.current.blur();
    passRef.current = () => make(false);
    make(false).then(() => complete('pass'));
  };

  const save = async () => {
    if (!blob.current) return;
    if (dl) {
      try { await dl.save({ filename: 'guest-pass.png', data: blob.current }); toast('Pass saved'); }
      catch (e) { if (!e || e.code !== 'declined') toast('Could not save here. Press and hold the pass instead.'); }
      return;
    }
    const a = document.createElement('a');
    a.href = urlRef.current; a.download = 'guest-pass.png';
    document.body.appendChild(a); a.click(); a.remove();
  };
  const share = async () => {
    if (!blob.current) return;
    try { await navigator.share({ files: [new File([blob.current], 'guest-pass.png', { type: 'image/png' })], text: "I'll be at Sheifali & Karan's engagement on 12 December!" }); }
    catch (e) { if (e && e.name !== 'AbortError') toast('Sharing did not work here. Save the image instead.'); }
  };

  return (
    <section className="band pass" id="pass" aria-labelledby="ph" ref={box}>
      <div className="pgrid">
        <div>
          <Words as="h2" id="ph" text="Your guest pass" />
          <Rise as="p" className="lede" delay={.1}>Put your name on it and share it to your status, so everyone knows you'll be there.</Rise>
          <Rise as="form" className="pf" onSubmit={submit} delay={.2}>
            <label htmlFor="pname">Name on the pass</label>
            <input id="pname" ref={inputRef} value={name} onChange={e => setName(e.target.value)} maxLength={30} autoComplete="name" enterKeyHint="done" placeholder="Your name" />
            <motion.button className="pill solid" type="submit" whileHover={{ y: -2 }} whileTap={{ scale: .95 }}>Make my pass</motion.button>
          </Rise>
          <Rise as="p" className="phint" delay={.3}>Finish everything on the checklist and your pass gets a gold Super Guest stamp.</Rise>
        </div>
        <div className="pout">
          <motion.div ref={scope} className="tflip" initial={{ opacity: 0, y: 60, rotate: 6 }} whileInView={{ opacity: 1, y: 0, rotate: 0 }} viewport={{ once: true, amount: .3 }}
            transition={{ type: 'spring', stiffness: 70, damping: 13 }}>
            <motion.div className="ticket" style={{ rotateX: srx, rotateY: sry }} onPointerMove={tilt} onPointerLeave={() => { rx.set(0); ry.set(0); }}>
              {url ? <img src={url} alt={made ? `Guest pass for ${name.trim() || 'our guest'}` : 'Sample guest pass'} draggable="false" /> : <span className="tph">Your pass will appear here</span>}
              <motion.span className="shine" style={{ backgroundImage: shine }} aria-hidden="true" />
            </motion.div>
          </motion.div>
          {made && (
            <motion.div className="pact" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
              {canShare && <motion.button className="pill solid" type="button" onClick={share} whileTap={{ scale: .95 }}>Share to your status</motion.button>}
              {(!sandboxed || dl) && <motion.button className="pill line" type="button" onClick={save} whileTap={{ scale: .95 }}>Save image</motion.button>}
              {sandboxed && !dl && <p className="pnote">Press and hold the pass to save it.</p>}
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}
