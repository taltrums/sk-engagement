/* One music button for two sources: the couple's song on YouTube first, the synthesised shehnai as the fallback */
import { musicOn, onMusic, startMusic, stopMusic } from './sound.js';
import { onSong, pauseSong, playSong, songState } from './song.js';

let fallback = 0, last = 'shehnai';

/* the song taking over (a guest pressed play on it) silences the shehnai */
onSong(s => { if (s.playing) { last = 'song'; clearTimeout(fallback); stopMusic(); } });

/* opening the envelope: the shehnai, which phones always allow straight from the tap */
export function startOpening() {
  last = 'shehnai';
  startMusic();
}

export const anyPlaying = () => songState().playing || musicOn();

/* the music button resumes whichever was playing last */
export function playAll() {
  clearTimeout(fallback);
  if (last === 'song' && !songState().failed && playSong()) {
    /* if the phone won't restart the video from our button, the shehnai plays instead */
    fallback = setTimeout(() => { if (!songState().playing) { pauseSong(); startMusic(); } }, 2600);
  } else { pauseSong(); startMusic(); }
}

export function pauseAll() {
  clearTimeout(fallback);
  pauseSong();
  stopMusic();
}

export function onAny(f) {
  const a = onMusic(() => f(anyPlaying()));
  const b = onSong(() => f(anyPlaying()));
  return () => { a(); b(); };
}

if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (document.hidden) pauseAll(); });
