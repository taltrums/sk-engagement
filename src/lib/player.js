/* One music button. The shehnai plays until the couple's tune file is added (see TUNE below). */
import { musicOn, onMusic, startMusic, stopMusic } from './sound.js';

export const anyPlaying = () => musicOn();
export function startOpening() { startMusic(); }
export function playAll() { startMusic(); }
export function pauseAll() { stopMusic(); }
export const onAny = f => onMusic(() => f(anyPlaying()));
