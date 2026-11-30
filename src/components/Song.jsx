import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Words, Rise } from './Reveal.jsx';
import { SONG, mountSong, onSong, songState } from '../lib/song.js';

/* the couple's song, shown in YouTube's own player so it plays from the official video */
export default function Song() {
  const wrap = useRef(null);
  const [st, setSt] = useState(songState);
  useEffect(() => onSong(setSt), []);
  useEffect(() => {
    const el = document.createElement('div');
    wrap.current.appendChild(el);
    const t = setTimeout(() => mountSong(el), 300);
    return () => clearTimeout(t);
  }, []);

  if (st.failed) return null;
  return (
    <section className="band song" id="song" aria-labelledby="sgh">
      <div className="songbox">
        <Rise as="p" className="rk">Our song</Rise>
        <Words as="h2" id="sgh" text={SONG.title} />
        <Rise as="p" className="lede" delay={.1}>From {SONG.from}. {SONG.credit}.</Rise>
        <motion.div className={`yt${st.playing ? ' on' : ''}`} initial={{ opacity: 0, y: 40, scale: .96 }} whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: .3 }} transition={{ type: 'spring', stiffness: 80, damping: 15 }}>
          <div ref={wrap} className="ytframe" />
          {!st.ready && <span className="ytwait">Loading the song</span>}
        </motion.div>
        <p className="songnote">{st.playing ? 'Now playing. The music button pauses it.' : 'Tap play to hear it. The shehnai steps aside while it plays.'}</p>
      </div>
    </section>
  );
}
