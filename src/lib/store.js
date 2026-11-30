/* Progress is kept in this guest's browser only */
const KEY = 'sk-engagement-react-v1';
const OLD = 'sk-engagement-v3';

const base = () => ({ d: {}, rsvp: null, danced: [], lit: [false, false, false, false, false] });

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const s = { ...base(), ...JSON.parse(raw) };
      if (!Array.isArray(s.danced)) s.danced = [];
      if (!Array.isArray(s.lit) || s.lit.length !== 5) s.lit = base().lit;
      return s;
    }
    const old = JSON.parse(localStorage.getItem(OLD) || 'null');
    if (old) return { ...base(), d: old.d || {}, rsvp: old.rsvp || null, danced: old.d && old.d.dance ? ['K', 'S'] : [] };
  } catch (e) { /* storage can be missing */ }
  return base();
}

export function saveState(s) {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* ignore */ }
}
