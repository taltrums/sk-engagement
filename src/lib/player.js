/* One music button for two sources: the couple's song on YouTube first, the synthesised shehnai as the fallback */
import { musicOn, onMusic, startMusic, stopMusic } from './sound.js';
import { onSong, pauseSong, playSong, songState } from './song.js';

let fallback = 0;

/* the song taking over silences the shehnai */
onSong(s => { if (s.playing) { clearTimeout(fallback); stopMusic(); } });

export const anyPlaying = () => songState().playing || musicOn();

export function playAll() {
  clearTimeout(fallback);
  const s = songState();
  if (!s.failed && playSong()) {
    /* phones that will not start a YouTube video from our button get the shehnai instead */
    fallback = setTimeout(() => { if (!songState().playing) startMusic(); }, 2600);
  } else startMusic();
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
