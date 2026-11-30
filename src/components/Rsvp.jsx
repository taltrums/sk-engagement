import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Words } from './Reveal.jsx';
import { fx } from '../lib/fx.js';
import { RSVP, img, sandboxed } from '../config.js';
import { useGame } from '../game.js';

const people = n => `${n} ${n === 1 ? 'person' : 'people'}`;
const first = n => n.trim().split(/\s+/)[0];
const numV = {
  enter: d => ({ y: d > 0 ? 24 : -24, opacity: 0 }),
  center: { y: 0, opacity: 1 },
  exit: d => ({ y: d > 0 ? -24 : 24, opacity: 0 })
};

function sendEmail(p, changed) {
  return fetch('https://formsubmit.co/ajax/' + RSVP.email, {
    method: 'POST', keepalive: true,
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      _subject: `RSVP: ${p.name}, ${p.yes ? `Yes, ${people(p.n)}` : 'No'}${changed ? ' (changed)' : ''}`, _template: 'table', _captcha: 'false', _honey: '',
      ...(RSVP.cc ? { _cc: RSVP.cc } : {}),
      Name: p.name, Coming: p.yes ? 'Yes' : 'No', People: p.yes ? p.n : 0, Note: p.note || '-', 'Changed answer': changed ? 'Yes' : 'No'
    })
  }).then(async res => {
    const j = await res.json().catch(() => ({}));
    if (!res.ok && !/activat/i.test(j.message || '')) throw new Error(j.message || res.status);
  });
}

export default function Rsvp() {
  const { st, patch, complete } = useGame();
  const saved = st.rsvp && st.rsvp.name ? st.rsvp : null;
  const [flipped, setFlipped] = useState(!!saved);
  const [name, setName] = useState('');
  const [yes, setYes] = useState(null);
  const [n, setN] = useState(1);
  const [dir, setDir] = useState(1);
  const [note, setNote] = useState('');
  const [err, setErr] = useState(''), [errKey, setErrKey] = useState(0);
  const [fallback, setFallback] = useState(null);
  const [busy, setBusy] = useState(false);
  const cardRef = useRef(null), nameRef = useRef(null), changeRef = useRef(null);

  const showErr = m => { setErr(m); setErrKey(k => k + 1); };
  const bump = d => { setDir(d); setN(v => Math.max(1, Math.min(20, v + d))); };

  const finish = (viaWa, p) => {
    patch({ rsvp: { ...p, wa: !!viaWa } });
    setFlipped(true); setFallback(null); setErr('');
    const b = cardRef.current.getBoundingClientRect();
    setTimeout(() => {
      if (p.yes) fx.confetti(b.left + b.width / 2, b.top + b.height / 2, 170, 1.5);
      else fx.hearts(b.left + b.width / 2, b.top + b.height / 2, 12);
    }, 350);
    complete('rsvp');
    setTimeout(() => changeRef.current && changeRef.current.focus({ preventScroll: true }), 950);
  };

  const submit = async e => {
    e.preventDefault();
    const nm = name.trim(), nt = note.trim(), changed = !!saved;
    setErr('');
    if (!nm) { showErr('Please add your name.'); nameRef.current.focus(); return; }
    if (yes === null) { showErr('Let them know if you can come.'); return; }
    const p = { name: nm, yes, n: yes ? n : 0, note: nt };
    const text = `RSVP${changed ? ' (changed)' : ''}: ${yes ? `Yes, ${people(n)}` : "No, can't make it"}. ${nm}.${nt ? ` Note: ${nt}` : ''}`;
    const waUrl = RSVP.wa ? `https://wa.me/${RSVP.wa}?text=${encodeURIComponent(text)}` : '';
    const emailOn = !!RSVP.email && !sandboxed;
    /* WhatsApp opens straight from the tap; the email copy goes out quietly in the background */
    if (waUrl) {
      if (emailOn) sendEmail(p, changed).catch(() => {});
      if (!sandboxed) {
        const w = window.open(waUrl, '_blank');
        if (w) { try { w.opener = null; } catch (x) { /* ignore */ } finish(true, p); return; }
      }
      setFallback({ href: waUrl, text: 'Open WhatsApp to send', p });
      showErr('Tap the button above, then press send in WhatsApp.');
      return;
    }
    if (emailOn) {
      setBusy(true);
      try { await sendEmail(p, changed); finish(false, p); }
      catch (x) { showErr("That didn't go through. Check your connection and try again."); }
      finally { setBusy(false); }
    }
  };

  const change = () => {
    if (saved) { setName(saved.name || ''); setNote(saved.note || ''); setYes(saved.yes); if (saved.n) setN(saved.n); }
    setFallback(null); setErr('');
    setFlipped(false);
    setTimeout(() => nameRef.current && nameRef.current.focus({ preventScroll: true }), 600);
  };

  const r = saved;
  const thanks = r ? (r.yes ? `Thank you, ${first(r.name)}!` : `Thank you, ${first(r.name)}`) : 'Thank you!';
  const summary = r ? (r.yes ? (r.n === 1 ? "You're coming. See you on 12 December!" : `${r.n} of you are coming. See you on 12 December!`) : "We'll miss you, and we're glad you let us know.") + (r.wa ? ' Make sure you hit send in WhatsApp.' : '') : '';

  return (
    <section className="band rsvp" id="rsvp" aria-labelledby="rh">
      <motion.div className="rcard" ref={cardRef} initial={{ opacity: 0, y: 60, scale: .94 }} whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, amount: .2 }} transition={{ type: 'spring', stiffness: 80, damping: 15 }}>
        <motion.div className="rinner" initial={false} animate={{ rotateY: flipped ? 180 : 0 }} transition={{ type: 'spring', stiffness: 55, damping: 12 }}>
          <div className="rface rfront" inert={flipped ? true : undefined}>
            <p className="rk">Kindly reply</p>
            <Words as="h2" id="rh" text="Will you join us?" />
            <p className="rsub">Saturday, 12 December at 12 noon</p>
            <form className="rf" onSubmit={submit} noValidate>
              <label htmlFor="rname">Your name
                <input id="rname" ref={nameRef} value={name} onChange={e => setName(e.target.value)} maxLength={60} autoComplete="name" enterKeyHint="next" />
              </label>
              <div>
                <span className="rlab" id="rclab">Will you be there?</span>
                <div className="rchoice" role="group" aria-labelledby="rclab">
                  {[['yes', 'Joyfully accept'], ['no', 'Regretfully decline']].map(([v, label]) => {
                    const on = yes === (v === 'yes');
                    return (
                      <motion.button key={v} type="button" className={`rc ${v}`} aria-pressed={on} whileTap={{ scale: .95 }}
                        onClick={() => { setYes(v === 'yes'); setErr(''); }}>
                        {on && <motion.span layoutId="rcbg" className="rcbg" transition={{ type: 'spring', stiffness: 420, damping: 32 }} />}
                        {label}
                      </motion.button>
                    );
                  })}
                </div>
              </div>
              <AnimatePresence initial={false}>
                {yes && (
                  <motion.div className="rcount" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: .32 }}>
                    <div className="rcount-in">
                      <span className="rlab" id="rnlab">How many of you are coming?</span>
                      <div className="step">
                        <button type="button" onClick={() => bump(-1)} disabled={n <= 1} aria-label="One fewer person">&minus;</button>
                        <output className="num" aria-live="polite" aria-labelledby="rnlab">
                          <AnimatePresence initial={false} custom={dir} mode="popLayout">
                            <motion.span key={n} custom={dir} variants={numV} initial="enter" animate="center" exit="exit" transition={{ type: 'spring', stiffness: 500, damping: 32 }}>{n}</motion.span>
                          </AnimatePresence>
                        </output>
                        <button type="button" onClick={() => bump(1)} disabled={n >= 20} aria-label="One more person">+</button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
              <label htmlFor="rnote">A note for Sheifali &amp; Karan (optional)
                <textarea id="rnote" value={note} onChange={e => setNote(e.target.value)} rows={3} maxLength={500} />
              </label>
              {fallback ? (
                <a className="pill solid" href={fallback.href} target="_blank" rel="noopener" onClick={() => setTimeout(() => finish(true, fallback.p), 400)}>{fallback.text}</a>
              ) : (
                <motion.button className="pill solid send" type="submit" disabled={busy} whileHover={{ y: -2 }} whileTap={{ scale: .95 }}>
                  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.7.3a2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z" /></svg>
                  {busy ? 'Sending...' : 'Send my RSVP'}
                </motion.button>
              )}
              {err && (
                <motion.p key={errKey} className="rerr" role="alert" initial={{ x: 0, opacity: 0 }} animate={{ x: [0, -9, 9, -6, 6, 0], opacity: 1 }} transition={{ duration: .42 }}>{err}</motion.p>
              )}
            </form>
          </div>
          <div className="rface rback" inert={flipped ? undefined : true}>
            <div className="rfigs" aria-hidden="true">
              <img className="cheer a" src={img('karan.webp')} alt="" />
              <img className="cheer b" src={img('sheifali.webp')} alt="" />
            </div>
            <h2>{thanks}</h2>
            <p className="rsum">{summary}</p>
            <motion.button ref={changeRef} className="pill line" type="button" onClick={change} whileTap={{ scale: .95 }}>Change my RSVP</motion.button>
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}
