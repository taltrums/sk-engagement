/* Auspicious symbols, drawn as line art so they can be animated and reused on the guest pass canvas */

/* Ganesha, invoked first at every auspicious beginning. Each part: d = path, fo = fill opacity in the line colour,
   fill = own colour, w = stroke width, s = own stroke colour, ns = no stroke */
const circle = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
export const GANESHA = [
  { d: 'M37.5 32C29 25 15 26 11 37C7 48 13 60 25 61C31 61.5 35 58 37.5 54', fo: .12 },
  { d: 'M33 36C26 33 19 37 18.5 44C18 51 23 55 30 54', w: 1.1 },
  { d: 'M62.5 32C71 25 85 26 89 37C93 48 87 60 75 61C69 61.5 65 58 62.5 54', fo: .12 },
  { d: 'M67 36C74 33 81 37 81.5 44C82 51 77 55 70 54', w: 1.1 },
  { d: 'M36 29Q50 32 64 29' },
  { d: 'M38 28.5L40.5 20.5H59.5L62 28.5', fo: .14 },
  { d: 'M43 20.5L45 13.5H55L57 20.5', fo: .14 },
  { d: 'M46.5 13.5C47 9 49 7 50 4C51 7 53 9 53.5 13.5', fo: .14 },
  { d: circle(50, 2.6, 1.3), fo: 1 },
  { d: circle(50, 24.6, 1.6), fo: 1, ns: true },
  { d: circle(44.5, 24.8, .9), fo: 1, ns: true },
  { d: circle(55.5, 24.8, .9), fo: 1, ns: true },
  { d: circle(50, 17.2, 1), fo: 1, ns: true },
  { d: 'M37.5 30C35.5 38 36.5 45 41 50' },
  { d: 'M62.5 30C64.5 38 63.5 45 59 50' },
  { d: 'M50 30.5V35.5', s: '#c8102e', w: 1.6 },
  { d: circle(50, 37.4, 1), fill: '#c8102e', ns: true },
  { d: 'M41.8 39.6Q44.6 37.4 47.4 39.6Q44.6 41 41.8 39.6Z', fo: 1 },
  { d: 'M52.6 39.6Q55.4 37.4 58.2 39.6Q55.4 41 52.6 39.6Z', fo: 1 },
  { d: 'M46.2 42.5C45.5 51 44.6 60 45.6 67C46.8 76 52 83.5 60 85.5C66.5 87 71.5 83.5 71 78.5C70.6 74.6 66 73.4 63.6 76.2' },
  { d: 'M53.8 42.5C54 51 53.6 58 54.1 64C54.7 71 58 76.5 63.6 76.2' },
  { d: 'M46 51Q50 52.6 54 51', w: 1 },
  { d: 'M45.6 57Q50 58.8 54 57', w: 1 },
  { d: 'M45.8 63Q50 64.8 54.2 63', w: 1 },
  { d: 'M43.6 55.6C40 57.4 38 61 38.4 65.6C40.6 62.6 42.8 61 45 60.4', fill: '#fffaf0' },
  { d: 'M41 50C42 53 43 54.6 45 55.4', w: 1.2 },
  { d: 'M59 50C58 53 57 54.8 54.4 56', w: 1.2 },
  { d: 'M66 92C66 88 69.5 86.5 72 84.5C74.5 86.5 78 88 78 92C78 94.6 75.4 96 72 96C68.6 96 66 94.6 66 92Z', fo: .22 },
  { d: 'M72 85V95M68.6 87.8C69.6 91 70.4 93 71 95.6M75.4 87.8C74.4 91 73.6 93 73 95.6', w: .9 }
];

export function Ganesha({ className, title }) {
  return (
    <svg className={className} viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      {GANESHA.map((p, i) => (
        <path key={i} d={p.d} fill={p.fill || (p.fo ? 'currentColor' : 'none')} fillOpacity={p.fill ? undefined : p.fo} stroke={p.ns ? 'none' : p.s || undefined} strokeWidth={p.w} />
      ))}
    </svg>
  );
}

/* draw the same Ganesha on a canvas */
export function drawGanesha(g, x, y, size, color) {
  g.save();
  g.translate(x, y); g.scale(size / 100, size / 100);
  g.lineCap = 'round'; g.lineJoin = 'round';
  GANESHA.forEach(p => {
    const path = new Path2D(p.d);
    if (p.fill) { g.fillStyle = p.fill; g.fill(path); }
    else if (p.fo) { g.globalAlpha = p.fo; g.fillStyle = color; g.fill(path); g.globalAlpha = 1; }
    if (!p.ns) { g.strokeStyle = p.s || color; g.lineWidth = p.w || 1.8; g.stroke(path); }
  });
  g.restore();
}

export const SWASTIK = 'M20 20V8H31M20 20H32V31M20 20V32H9M20 20H8V9';
export function Swastik({ className, color = '#c8102e' }) {
  return (
    <svg className={className} viewBox="0 0 40 40" fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={SWASTIK} />
      <g fill={color} stroke="none"><circle cx="14" cy="14" r="2" /><circle cx="26" cy="14" r="2" /><circle cx="14" cy="26" r="2" /><circle cx="26" cy="26" r="2" /></g>
    </svg>
  );
}

export function Kalash({ className }) {
  return (
    <svg className={className} viewBox="0 0 100 112" aria-hidden="true">
      <g className="k-leaves">
        <g fill="#3f8f3a" stroke="#2a6a28" strokeWidth=".8">
          <path d="M50 40C40 34 26 30 12 33C22 39 36 42 50 40Z" />
          <path d="M50 40C60 34 74 30 88 33C78 39 64 42 50 40Z" />
          <path d="M50 38C43 30 33 21 21 17C27 27 38 35 50 38Z" fill="#4c9f44" />
          <path d="M50 38C57 30 67 21 79 17C73 27 62 35 50 38Z" fill="#4c9f44" />
        </g>
        <path d="M50 40L14 33.4M50 40L86 33.4M50 38L23 18.5M50 38L77 18.5" stroke="#2a6a28" strokeWidth=".6" fill="none" />
      </g>
      <path d="M50 8C60 12 64 22 63 30C62 37 57 40 50 40C43 40 38 37 37 30C36 22 40 12 50 8Z" fill="url(#coco)" />
      <path d="M50 8C49 5 50 3 51.5 2" stroke="#5e3617" strokeWidth="1.4" fill="none" strokeLinecap="round" />
      <path d="M44 16C42 22 42 29 44 36M50 12V38M56 16C58 22 58 29 56 36" stroke="#d9b07a" strokeOpacity=".45" strokeWidth=".7" fill="none" />
      <ellipse cx="50" cy="41.5" rx="19" ry="4.2" fill="url(#brass)" stroke="#8a5a1a" strokeWidth=".8" />
      <path d="M35 43.5C37 46 38.5 48 38.5 50C26 55 18 64 18 76C18 93 32 104 50 104C68 104 82 93 82 76C82 64 74 55 61.5 50C61.5 48 63 46 65 43.5Z" fill="url(#brass)" stroke="#8a5a1a" strokeWidth=".9" />
      <path d="M38.5 49.4Q50 52.4 61.5 49.4M38 51.6Q50 54.8 62 51.6" stroke="#d1202f" strokeWidth="1.3" fill="none" />
      <g fill="#7d1b36"><circle cx="30" cy="62" r="1" /><circle cx="38" cy="59.4" r="1" /><circle cx="46" cy="58.2" r="1" /><circle cx="54" cy="58.2" r="1" /><circle cx="62" cy="59.4" r="1" /><circle cx="70" cy="62" r="1" /></g>
      <path d="M22 88Q50 98 78 88" stroke="#7d1b36" strokeWidth=".9" fill="none" strokeDasharray="1.6 2.2" />
      <g transform="translate(39.5 66) scale(.52)" fill="none" stroke="#c8102e" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path d={SWASTIK} />
        <g fill="#c8102e" stroke="none"><circle cx="14" cy="14" r="2" /><circle cx="26" cy="14" r="2" /><circle cx="14" cy="26" r="2" /><circle cx="26" cy="26" r="2" /></g>
      </g>
      <path d="M27 70C27 63 31 58 37 56" stroke="#fff6d8" strokeOpacity=".7" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <path d="M38 103.5H62L65 110H35Z" fill="url(#brass)" stroke="#8a5a1a" strokeWidth=".8" />
    </svg>
  );
}

export function BellSvg({ className }) {
  return (
    <svg className={className} viewBox="0 0 40 56" aria-hidden="true">
      <circle cx="20" cy="4.6" r="3.2" fill="none" stroke="url(#brass)" strokeWidth="1.8" />
      <path d="M17 11C17 8.6 18.4 7.6 20 7.6C21.6 7.6 23 8.6 23 11Z" fill="url(#brass)" stroke="#8a5a1a" strokeWidth=".6" />
      <path d="M20 10.6C27.6 11.6 30.4 19 31 29C31.4 36 32.6 40.4 35.4 44H4.6C7.4 40.4 8.6 36 9 29C9.6 19 12.4 11.6 20 10.6Z" fill="url(#brass)" stroke="#8a5a1a" strokeWidth=".8" />
      <ellipse cx="20" cy="44" rx="15.6" ry="3.2" fill="#b98330" stroke="#8a5a1a" strokeWidth=".8" />
      <path d="M10.4 22Q20 25 29.6 22M9.4 33Q20 36.4 30.6 33" stroke="#8a5a1a" strokeWidth=".8" fill="none" />
      <path d="M13.6 17C12.6 22 12.4 30 11.4 38" stroke="#fff4d0" strokeOpacity=".75" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <path d="M20 46V49.5" stroke="#6b4413" strokeWidth="1.2" />
      <circle className="clapper" cx="20" cy="51.6" r="3" fill="url(#brass)" stroke="#8a5a1a" strokeWidth=".6" />
    </svg>
  );
}

export const LOTUS = [
  'M39 37.5C27 39.5 15.5 34 9 23.5C20 23 31.5 28.5 39 37.5Z',
  'M41 37.5C53 39.5 64.5 34 71 23.5C60 23 48.5 28.5 41 37.5Z',
  'M39 36C30 33.5 24.5 25 25 13.5C32.5 17 37.5 25 39 36Z',
  'M41 36C50 33.5 55.5 25 55 13.5C47.5 17 42.5 25 41 36Z',
  'M40 3C47 12 47.5 26 40 36C32.5 26 33 12 40 3Z'
];
export function Lotus({ className }) {
  return (
    <svg className={className} viewBox="0 0 80 46" aria-hidden="true">
      <g fill="currentColor" fillOpacity=".12" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round">
        {LOTUS.map((d, i) => <path key={i} d={d} />)}
        <path d="M18 42.5C30 45.5 50 45.5 62 42.5" fill="none" />
      </g>
      <circle cx="12" cy="42" r="1.3" fill="currentColor" /><circle cx="68" cy="42" r="1.3" fill="currentColor" />
    </svg>
  );
}

export const Corner = ({ className }) => (
  <svg className={className} viewBox="0 0 40 40" aria-hidden="true">
    <path d="M3 30V10Q3 3 10 3H30" fill="none" stroke="currentColor" strokeWidth="1.2" />
    <path d="M8 23Q8 8 23 8" fill="none" stroke="currentColor" strokeWidth="1" />
    <circle cx="12.5" cy="12.5" r="1.8" fill="currentColor" />
  </svg>
);
export const Chev = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 5.5 16 12l-6.5 6.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
export const STAR4 = 'M12 0C13 8 16 11 24 12C16 13 13 16 12 24C11 16 8 13 0 12C8 11 11 8 12 0Z';

export const ShehnaiIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <g transform="rotate(38 12 12)">
      <rect x="11.3" y=".8" width="1.4" height="2.6" rx=".5" fill="#f3dfb6" />
      <path d="M11 3.2H13L14.1 15.6H9.9Z" fill="currentColor" />
      <path d="M9.9 15.4C9.9 17.6 7 19.2 6.2 21.8H17.8C17 19.2 14.1 17.6 14.1 15.4Z" fill="currentColor" />
      <g fill="#5b1730"><circle cx="12" cy="6" r=".55" /><circle cx="12" cy="8.3" r=".6" /><circle cx="12" cy="10.6" r=".6" /><circle cx="12" cy="12.9" r=".65" /></g>
    </g>
  </svg>
);
export const FlowerIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <g transform="translate(12 12)">
      {[0, 72, 144, 216, 288].map(a => <ellipse key={a} cy="-5.4" rx="3" ry="5" transform={`rotate(${a})`} />)}
      <circle r="2.6" fill="#5b1730" />
    </g>
  </svg>
);

/* a rangoli mandala for the envelope backdrop */
export function Mandala({ className }) {
  const ring = (n, r, el) => Array.from({ length: n }, (_, i) => <g key={i} transform={`rotate(${(360 / n) * i}) translate(0 ${-r})`}>{el}</g>);
  return (
    <svg className={className} viewBox="-100 -100 200 200" aria-hidden="true" fill="none" stroke="currentColor">
      <circle r="96" strokeWidth=".6" strokeDasharray="1 3" />
      <circle r="88" strokeWidth=".5" />
      {ring(24, 80, <path d="M0 -9C4 -4 4 4 0 9C-4 4 -4 -4 0 -9Z" strokeWidth=".7" />)}
      <circle r="70" strokeWidth=".5" />
      {ring(12, 56, <path d="M0 -14C8 -6 8 8 0 14C-8 8 -8 -6 0 -14Z" strokeWidth=".8" />)}
      {ring(12, 56, <circle r="2" fill="currentColor" stroke="none" />)}
      <circle r="40" strokeWidth=".5" strokeDasharray="2 2" />
      {ring(8, 28, <path d="M0 -12C6 -4 6 6 0 12C-6 6 -6 -4 0 -12Z" strokeWidth=".9" />)}
      <circle r="12" strokeWidth=".8" />
      {ring(8, 12, <circle r="1.6" fill="currentColor" stroke="none" />)}
    </svg>
  );
}

/* shared gradients and small symbols */
export function SvgDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffe29a" /><stop offset=".45" stopColor="#d9a441" /><stop offset="1" stopColor="#8a5a1a" /></linearGradient>
        <linearGradient id="clay" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c8643a" /><stop offset="1" stopColor="#7c2c12" /></linearGradient>
        <radialGradient id="flame" cx="50%" cy="72%" r="60%"><stop offset="0" stopColor="#fffbe6" /><stop offset=".35" stopColor="#ffd54a" /><stop offset=".75" stopColor="#ff8a1f" /><stop offset="1" stopColor="#e2461b" /></radialGradient>
        <radialGradient id="coco" cx="40%" cy="35%" r="70%"><stop offset="0" stopColor="#b07a45" /><stop offset="1" stopColor="#5e3617" /></radialGradient>
        <radialGradient id="glow" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#ffcf6b" stopOpacity=".75" /><stop offset=".5" stopColor="#ff9b3d" stopOpacity=".28" /><stop offset="1" stopColor="#ff9b3d" stopOpacity="0" /></radialGradient>
        <radialGradient id="wax" cx="38%" cy="32%" r="75%"><stop offset="0" stopColor="#a8344f" /><stop offset=".55" stopColor="#7d1b36" /><stop offset="1" stopColor="#4c0d21" /></radialGradient>
        <linearGradient id="pp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fcf3ee" /><stop offset="1" stopColor="#f1ded4" /></linearGradient>
        <linearGradient id="pk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f3e2d9" /><stop offset="1" stopColor="#ead3c8" /></linearGradient>
        <pattern id="ln" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#5b1730" /><path fill="#e3c48d" fillOpacity=".45" d="M8 3c1.3 2.6 1.3 3.4 0 5c-1.3-1.6-1.3-2.4 0-5zM8 8c1.3 1.6 1.3 2.4 0 5c-1.3-2.6-1.3-3.4 0-5zM3 8c2.6-1.3 3.4-1.3 5 0c-1.6 1.3-2.4 1.3-5 0zM8 8c1.6-1.3 2.4-1.3 5 0c-2.6 1.3-3.4 1.3-5 0z" /></pattern>
        <path id="sealp" d="M94.2 50.0C94.2 52.4 95.2 54.8 95.0 57.1C94.9 59.5 94.0 61.8 93.4 64.1C92.7 66.4 92.4 69.0 91.1 70.9C89.8 72.9 87.2 74.1 85.6 75.9C83.9 77.6 82.8 79.6 81.2 81.2C79.6 82.8 77.5 83.8 75.8 85.5C74.1 87.2 72.9 89.6 71.0 91.3C69.2 93.0 67.2 95.3 64.8 95.6C62.5 95.9 59.3 93.4 56.9 93.3C54.4 93.2 52.3 95.1 50.0 95.1C47.7 95.1 45.4 94.0 43.1 93.5C40.8 93.1 38.5 92.8 36.3 92.2C34.1 91.6 31.9 90.7 29.7 89.9C27.4 89.1 24.9 88.6 22.9 87.3C21.0 86.0 19.3 84.0 17.9 82.1C16.6 80.1 16.1 77.5 14.9 75.5C13.6 73.5 11.6 72.1 10.5 70.1C9.4 68.1 9.3 65.7 8.3 63.6C7.3 61.4 5.1 59.5 4.4 57.2C3.7 55.0 4.0 52.4 4.0 50.0C4.0 47.6 4.2 45.2 4.6 42.8C5.0 40.4 5.8 38.2 6.2 35.8C6.7 33.3 6.2 30.4 7.2 28.2C8.3 26.0 10.7 24.5 12.4 22.7C14.1 20.9 15.6 18.9 17.5 17.5C19.4 16.1 22.1 15.7 24.0 14.2C25.9 12.8 27.0 10.1 29.1 8.9C31.1 7.7 33.8 7.9 36.1 7.2C38.4 6.5 40.5 5.2 42.8 4.7C45.1 4.3 47.6 5.0 50.0 4.8C52.4 4.6 55.1 3.1 57.3 3.6C59.6 4.1 61.6 6.5 63.8 7.6C65.9 8.7 68.3 9.0 70.3 10.1C72.4 11.2 74.3 12.6 76.1 14.1C77.9 15.6 79.1 17.6 81.0 19.0C82.8 20.5 85.6 21.3 87.2 22.9C88.9 24.6 89.8 27.0 90.9 29.1C92.1 31.2 93.6 33.3 94.3 35.6C95.0 37.9 95.1 40.5 95.0 42.9C95.0 45.3 94.2 47.6 94.2 50.0Z" />
        <symbol id="seal" viewBox="0 0 100 100">
          <use href="#sealp" transform="translate(1.4 2.6)" fill="#22050f" fillOpacity=".35" />
          <use href="#sealp" fill="url(#wax)" />
          <circle cx="50" cy="50" r="33" fill="none" stroke="#3f0a1b" strokeOpacity=".5" strokeWidth="2.4" />
          <circle cx="50" cy="50" r="31.2" fill="none" stroke="#c8607a" strokeOpacity=".55" strokeWidth="1" />
          <text x="51" y="60.2" textAnchor="middle" fontFamily="Pinyon Script, Snell Roundhand, cursive" fontSize="29" fill="#3a0918" fillOpacity=".6">S<tspan fontFamily="Cormorant Garamond, Georgia, serif" fontStyle="italic" fontSize="19" dx="1" dy="-1">&amp;</tspan><tspan dx="1" dy="1">K</tspan></text>
          <text x="50" y="59" textAnchor="middle" fontFamily="Pinyon Script, Snell Roundhand, cursive" fontSize="29" fill="#e58ba2">S<tspan fontFamily="Cormorant Garamond, Georgia, serif" fontStyle="italic" fontSize="19" dx="1" dy="-1">&amp;</tspan><tspan dx="1" dy="1">K</tspan></text>
          <ellipse cx="35" cy="27" rx="17" ry="7" fill="#fff" fillOpacity=".13" transform="rotate(-28 35 27)" />
        </symbol>
        <symbol id="mari0" viewBox="0 0 20 20"><circle cx="10" cy="10" r="9.6" fill="#ec7f16" /><circle cx="10" cy="10" r="6.6" fill="#f99b28" /><circle cx="10" cy="10" r="3" fill="#cf5f08" /><circle cx="7" cy="6.5" r="2" fill="#ffd27a" fillOpacity=".7" /></symbol>
        <symbol id="mari1" viewBox="0 0 20 20"><circle cx="10" cy="10" r="9.6" fill="#f7b519" /><circle cx="10" cy="10" r="6.6" fill="#ffcf45" /><circle cx="10" cy="10" r="3" fill="#e2930a" /><circle cx="7" cy="6.5" r="2" fill="#fff1b0" fillOpacity=".75" /></symbol>
        <symbol id="mango" viewBox="0 0 12 30"><path d="M6 0C10.5 6 11.5 17 6 30C.5 17 1.5 6 6 0Z" fill="#2f7d34" /><path d="M6 1.5V27" stroke="#9fd18a" strokeOpacity=".55" strokeWidth=".7" /></symbol>
        <symbol id="ghungroo" viewBox="0 0 14 16"><path d="M7 1.5C10.8 1.5 12.6 5 12.6 9C12.6 12.6 10.2 15 7 15C3.8 15 1.4 12.6 1.4 9C1.4 5 3.2 1.5 7 1.5Z" fill="url(#brass)" stroke="#8a5a1a" strokeWidth=".6" /><path d="M3.6 11.2H10.4" stroke="#6b4413" strokeWidth="1" strokeLinecap="round" /><circle cx="5" cy="6" r="1.2" fill="#fff4d0" fillOpacity=".8" /></symbol>
      </defs>
    </svg>
  );
}
