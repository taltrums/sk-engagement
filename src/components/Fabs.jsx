import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { FlowerIcon, ShehnaiIcon } from '../lib/symbols.jsx';
import { musicOn, onMusic, startMusic, stopMusic } from '../lib/sound.js';
import { petals } from '../lib/petals.js';
import { fx } from '../lib/fx.js';

const NOTE = 'M9 3v10.6A3 3 0 1 0 11 16V7h5V3Z';

export default function Fabs() {
  const [on, setOn] = useState(musicOn());
  useEffect(() => onMusic(setOn), []);
  return (
    <>
      <motion.button type="button" className="fab pet" aria-label="Shower petals" onClick={() => { petals(30, true); fx.hearts(window.innerWidth - 38, window.innerHeight - 96, 8); }}
        initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 200, damping: 12, delay: .7 }} whileTap={{ scale: .85, rotate: 40 }}>
        <FlowerIcon />
      </motion.button>
      <motion.button type="button" className={`fab mus${on ? ' on' : ''}`} aria-pressed={on} aria-label={on ? 'Pause the shehnai' : 'Play the shehnai'}
        onClick={() => (on ? stopMusic() : startMusic())}
        initial={{ scale: 0, rotate: 90 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 200, damping: 12, delay: .55 }} whileTap={{ scale: .85 }}>
        <ShehnaiIcon />
        <AnimatePresence>
          {on && [0, 1, 2].map(i => (
            <motion.svg key={i} className="note" viewBox="0 0 20 20" aria-hidden="true" initial={{ opacity: 0, x: 0, y: 0, scale: .4 }}
              animate={{ opacity: [0, 1, 0], x: [0, -10 - i * 6, -18 - i * 8], y: [0, -26, -50], scale: [.4, 1, .8], rotate: [0, -12, 10] }}
              exit={{ opacity: 0 }} transition={{ duration: 2.4, repeat: Infinity, delay: i * .8, ease: 'easeOut' }}>
              <path d={NOTE} fill="currentColor" />
            </motion.svg>
          ))}
        </AnimatePresence>
      </motion.button>
    </>
  );
}
