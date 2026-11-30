/* The invitation card artwork, drawn as SVG markup at any size, shared by the website hero and the printable PDF.
   Cream paper, a scalloped (multifoil) gold arch, pink cascades with bells at the top corners,
   a brass lamp and a kalash with lotuses at the foot. */
import { GANESHA } from './symbols.jsx';

export const INK = { maroon: '#7b1d3a', gold: '#b08a3e', goldd: '#8a6526', brown: '#6b4434', paper: '#fdf8f1', outer: '#f6e7df' };
const PINK = ['#fde4ea', '#f8c9d6', '#f2abc0', '#e98ea8', '#dc7491'];
const LEAF = ['#86a565', '#6a8c4d', '#a4bf83', '#577a3d'];

function rng(seed) {
  let s = seed | 0;
  return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const f1 = n => n.toFixed(1);

/* ---------- the arch ---------- */
function guide(x0, y0, x1, y1) {
  const w = x1 - x0, cx = (x0 + x1) / 2, top = Math.min(w * .5, (y1 - y0) * .3), ys = y0 + top;
  const A = [x0, ys], C1 = [x0, y0 + top * .3], C2 = [cx - w * .2, y0 + top * .05], B = [cx, y0];
  const at = t => { const u = 1 - t; return [u * u * u * A[0] + 3 * u * u * t * C1[0] + 3 * u * t * t * C2[0] + t * t * t * B[0], u * u * u * A[1] + 3 * u * u * t * C1[1] + 3 * u * t * t * C2[1] + t * t * t * B[1]]; };
  return { at, cx, ys };
}
/* a multifoil arch: rounded lobes bulging outward with small cusps between them, rising to a pointed top */
export function archPath(x0, y0, x1, y1, lobes = 3, close = false) {
  const { at, cx, ys } = guide(x0, y0, x1, y1), N = lobes + 1;
  const pts = Array.from({ length: N + 1 }, (_, k) => at(k / N));
  const seg = (p, q, last) => {
    const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1;
    const nx = dy / L, ny = -dx / L, b = L * (last ? .16 : .34);
    return `Q${f1(mx + nx * b)} ${f1(my + ny * b)} ${f1(q[0])} ${f1(q[1])}`;
  };
  let d = `M${f1(x0)} ${f1(y1)}V${f1(ys)}`;
  for (let k = 0; k < N; k++) d += seg(pts[k], pts[k + 1], k === N - 1);
  const m = p => [2 * cx - p[0], p[1]];
  for (let k = N; k > 0; k--) d += seg(m(pts[k]), m(pts[k - 1]), k === N);
  d += `V${f1(y1)}`;
  if (close) d += 'Z';
  return { d, cusps: [...pts.slice(1, N), ...pts.slice(1, N).map(m)], apex: [cx, y0], spring: ys };
}
/* how far down the arch's edge is at a given x (for keeping garlands out of the text) */
export function archEdgeY(x0, y0, x1, y1, x) {
  const { at, cx, ys } = guide(x0, y0, x1, y1);
  const xx = x > cx ? 2 * cx - x : x;
  if (xx <= x0) return Infinity;
  let lo = 0, hi = 1;
  for (let i = 0; i < 24; i++) { const mid = (lo + hi) / 2; if (at(mid)[0] < xx) lo = mid; else hi = mid; }
  return at(lo)[1] ?? ys;
}

/* ---------- florals ---------- */
function leaf(x, y, len, ang, col) {
  const w = len * .3;
  return `<path d="M0 0C${f1(w)} ${f1(-len * .25)} ${f1(w * .9)} ${f1(-len * .72)} 0 ${f1(-len)}C${f1(-w * .9)} ${f1(-len * .72)} ${f1(-w)} ${f1(-len * .25)} 0 0Z" fill="${col}" transform="translate(${f1(x)} ${f1(y)}) rotate(${ang.toFixed(0)})"/>` +
    `<path d="M0 0L0 ${f1(-len * .9)}" stroke="#ffffff" stroke-opacity=".25" stroke-width=".6" transform="translate(${f1(x)} ${f1(y)}) rotate(${ang.toFixed(0)})"/>`;
}
function blossom(x, y, r, col, rnd) {
  const n = 4 + ((rnd() * 2) | 0), a0 = rnd() * 6.28;
  let s = '';
  for (let i = 0; i < n; i++) {
    const a = a0 + (i / n) * 6.283, px = x + Math.cos(a) * r * .5, py = y + Math.sin(a) * r * .5;
    s += `<ellipse cx="${f1(px)}" cy="${f1(py)}" rx="${f1(r * .56)}" ry="${f1(r * .42)}" transform="rotate(${(a * 57.3).toFixed(0)} ${f1(px)} ${f1(py)})" fill="${col}"/>`;
  }
  return s + `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(Math.max(.6, r * .22))}" fill="#fff3c4"/>`;
}
/* a hanging raceme like wisteria: dense and wide at the top, tapering to a point */
function cascade(x, y, len, scale, seed, cls) {
  const rnd = rng(seed), sway = (rnd() - .5) * len * .14;
  let s = `<g class="${cls}" style="transform-origin:${f1(x)}px ${f1(y)}px">`;
  s += `<path d="M${f1(x)} ${f1(y)}Q${f1(x + sway)} ${f1(y + len * .5)} ${f1(x + sway * .4)} ${f1(y + len)}" fill="none" stroke="#6a8c4d" stroke-width="${f1(.9 * scale)}"/>`;
  for (let i = 0; i < 4; i++) s += leaf(x + (rnd() - .5) * 8 * scale, y + 3 * scale + i * 4 * scale, (11 + rnd() * 7) * scale, (rnd() - .5) * 100 + (i % 2 ? 55 : -55), LEAF[(rnd() * 4) | 0]);
  const count = Math.round(len / (1.35 * scale));
  for (let i = 0; i < count; i++) {
    const t = i / count, px = x + sway * (2 * t * (1 - t)) * 1.6 + sway * .4 * t * t, py = y + 6 * scale + (len - 6 * scale) * t;
    const width = (1 - t * .9) * 15 * scale, r = (4.2 - t * 2.4) * scale * (.8 + rnd() * .4);
    const col = PINK[Math.max(0, Math.min(4, Math.floor(1 + t * 2.2 + rnd() * 1.8)))];
    s += blossom(px + (rnd() - .5) * width, py + (rnd() - .5) * 3 * scale, r, col, rnd);
  }
  return s + '</g>';
}
/* a stylised garden rose */
function rose(x, y, r, seed) {
  const rnd = rng(seed);
  let s = `<g transform="rotate(${((rnd() - .5) * 40).toFixed(0)} ${f1(x)} ${f1(y)})">`;
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * 6.283 + rnd() * .4, px = x + Math.cos(a) * r * .52, py = y + Math.sin(a) * r * .5;
    s += `<ellipse cx="${f1(px)}" cy="${f1(py)}" rx="${f1(r * .56)}" ry="${f1(r * .44)}" transform="rotate(${(a * 57.3).toFixed(0)} ${f1(px)} ${f1(py)})" fill="#f8d3dd" stroke="#eaa5b9" stroke-width=".6"/>`;
  }
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * 6.283 + 1 + rnd() * .4, px = x + Math.cos(a) * r * .26, py = y + Math.sin(a) * r * .24;
    s += `<ellipse cx="${f1(px)}" cy="${f1(py)}" rx="${f1(r * .36)}" ry="${f1(r * .3)}" transform="rotate(${(a * 57.3).toFixed(0)} ${f1(px)} ${f1(py)})" fill="#f1aec2" stroke="#de8ca5" stroke-width=".5"/>`;
  }
  s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * .26)}" fill="#e48fa8"/>`;
  s += `<path d="M${f1(x - r * .14)} ${f1(y)}a${f1(r * .14)} ${f1(r * .14)} 0 1 1 ${f1(r * .28)} 0a${f1(r * .21)} ${f1(r * .21)} 0 1 1 ${f1(-r * .42)} 0" fill="none" stroke="#c4607f" stroke-width=".7"/>`;
  return s + '</g>';
}
function roseCluster(x, y, r, seed, flip) {
  const rnd = rng(seed), m = v => (flip ? -v : v);
  let s = '';
  for (let i = 0; i < 9; i++) s += leaf(x + m((rnd() - .3) * r * 2.4), y + (rnd() - .2) * r * 1.4, r * (1 + rnd() * .5), m((rnd() - .5) * 160), LEAF[(rnd() * 4) | 0]);
  s += rose(x + m(r * .9), y + r * .35, r * .8, seed + 1) + rose(x, y, r, seed + 2) + rose(x + m(r * 1.9), y - r * .1, r * .62, seed + 3);
  for (let i = 0; i < 6; i++) s += blossom(x + m((rnd() - .2) * r * 3), y + (rnd() - .3) * r * 1.6, r * .28, PINK[(rnd() * 3) | 0], rnd);
  return s;
}
/* a leafy branch along the top edge, sprinkled with blossoms */
function branch(x0, y0, x1, y1, scale, seed) {
  const rnd = rng(seed);
  let s = `<path d="M${f1(x0)} ${f1(y0)}Q${f1((x0 + x1) / 2)} ${f1(y0 + 10 * scale)} ${f1(x1)} ${f1(y1)}" fill="none" stroke="#6a8c4d" stroke-width="${f1(1.2 * scale)}"/>`;
  const n = Math.round(Math.abs(x1 - x0) / (6 * scale));
  for (let i = 0; i < n; i++) {
    const t = i / n, px = x0 + (x1 - x0) * t, py = y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * 5 * scale;
    s += leaf(px, py, (9 + rnd() * 7) * scale, (rnd() - .5) * 160, LEAF[(rnd() * 4) | 0]);
    if (rnd() > .45) s += blossom(px + (rnd() - .5) * 8, py + (rnd() - .2) * 6 * scale, (2.4 + rnd() * 1.6) * scale, PINK[1 + ((rnd() * 4) | 0)], rnd);
  }
  return s;
}

/* ---------- brass, bells, kalash, lotus ---------- */
const BRASS = 'url(#cBrass)';
function bell(x, y, chain, size, cls) {
  const s = size / 40;
  let links = '';
  for (let yy = 0; yy < chain; yy += 5 * s) links += `<ellipse cx="${f1(x)}" cy="${f1(y + yy + 2 * s)}" rx="${f1(1.3 * s)}" ry="${f1(2.4 * s)}" fill="none" stroke="#9a7330" stroke-width="${f1(.7 * s)}"/>`;
  return `<g class="${cls}" style="transform-origin:${f1(x)}px ${f1(y)}px">${links}<g transform="translate(${f1(x - 20 * s)} ${f1(y + chain)}) scale(${s.toFixed(3)})">` +
    '<path d="M17 9C17 6.6 18.4 5.6 20 5.6C21.6 5.6 23 6.6 23 9Z" fill="' + BRASS + '" stroke="#8a5a1a" stroke-width=".6"/>' +
    '<path d="M20 8.6C27.6 9.6 30.4 17 31 27C31.4 34 32.6 38.4 35.4 42H4.6C7.4 38.4 8.6 34 9 27C9.6 17 12.4 9.6 20 8.6Z" fill="' + BRASS + '" stroke="#8a5a1a" stroke-width=".8"/>' +
    '<ellipse cx="20" cy="42" rx="15.6" ry="3.2" fill="#b98330" stroke="#8a5a1a" stroke-width=".8"/>' +
    '<path d="M10.4 20Q20 23 29.6 20M9.4 31Q20 34.4 30.6 31" stroke="#8a5a1a" stroke-width=".8" fill="none"/>' +
    '<path d="M13.6 15C12.6 20 12.4 28 11.4 36" stroke="#fff4d0" stroke-opacity=".75" stroke-width="1.6" fill="none" stroke-linecap="round"/>' +
    '<circle cx="20" cy="47" r="3" fill="' + BRASS + '" stroke="#8a5a1a" stroke-width=".6"/></g></g>';
}
function flame(x, y, s, cls) {
  return `<g class="${cls}" style="transform-origin:${f1(x)}px ${f1(y)}px"><circle cx="${f1(x)}" cy="${f1(y - 6 * s)}" r="${f1(9 * s)}" fill="url(#cGlow)"/>` +
    `<path d="M${f1(x)} ${f1(y - 13 * s)}C${f1(x + 3.4 * s)} ${f1(y - 8 * s)} ${f1(x + 3.6 * s)} ${f1(y - 3 * s)} ${f1(x)} ${f1(y)}C${f1(x - 3.6 * s)} ${f1(y - 3 * s)} ${f1(x - 3.4 * s)} ${f1(y - 8 * s)} ${f1(x)} ${f1(y - 13 * s)}Z" fill="url(#cFlame)"/>` +
    `<path d="M${f1(x)} ${f1(y - 6 * s)}C${f1(x + 1.2 * s)} ${f1(y - 4 * s)} ${f1(x + 1.2 * s)} ${f1(y - 1.5 * s)} ${f1(x)} ${f1(y - .6 * s)}C${f1(x - 1.2 * s)} ${f1(y - 1.5 * s)} ${f1(x - 1.2 * s)} ${f1(y - 4 * s)} ${f1(x)} ${f1(y - 6 * s)}Z" fill="#fffef5"/></g>`;
}
/* a tall brass standing lamp (kuthu vilakku) with three flames; x is its centre, base its foot */
function lamp(x, base, h, flameCls) {
  const s = h / 160, X = v => f1(x + (v - 30) * s), Y = v => f1(base - (160 - v) * s);
  let g = `<ellipse cx="${X(30)}" cy="${Y(156)}" rx="${f1(28 * s)}" ry="${f1(4.5 * s)}" fill="#8a5a1a" opacity=".35"/>`;
  g += `<path d="M${X(4)} ${Y(154)}Q${X(30)} ${Y(158)} ${X(56)} ${Y(154)}L${X(50)} ${Y(146)}Q${X(44)} ${Y(128)} ${X(34)} ${Y(124)}H${X(26)}Q${X(16)} ${Y(128)} ${X(10)} ${Y(146)}Z" fill="${BRASS}" stroke="#7a4f16" stroke-width="${f1(.6 * s)}"/>`;
  g += `<rect x="${X(27.5)}" y="${Y(54)}" width="${f1(5 * s)}" height="${f1(72 * s)}" fill="${BRASS}" stroke="#7a4f16" stroke-width="${f1(.5 * s)}"/>`;
  [[118, 9], [96, 7], [76, 8], [58, 6]].forEach(([yy, r]) => { g += `<ellipse cx="${X(30)}" cy="${Y(yy)}" rx="${f1(r * s)}" ry="${f1(3.2 * s)}" fill="${BRASS}" stroke="#7a4f16" stroke-width="${f1(.5 * s)}"/>`; });
  g += `<path d="M${X(2)} ${Y(40)}Q${X(30)} ${Y(60)} ${X(58)} ${Y(40)}Q${X(30)} ${Y(46)} ${X(2)} ${Y(40)}Z" fill="${BRASS}" stroke="#7a4f16" stroke-width="${f1(.6 * s)}"/>`;
  g += `<ellipse cx="${X(30)}" cy="${Y(40)}" rx="${f1(28 * s)}" ry="${f1(4.5 * s)}" fill="#c99643" stroke="#7a4f16" stroke-width="${f1(.6 * s)}"/>`;
  g += `<ellipse cx="${X(30)}" cy="${Y(40.5)}" rx="${f1(22 * s)}" ry="${f1(2.8 * s)}" fill="#6e4211"/>`;
  g += `<path d="M${X(30)} ${Y(8)}C${X(34)} ${Y(16)} ${X(35)} ${Y(24)} ${X(30)} ${Y(30)}C${X(25)} ${Y(24)} ${X(26)} ${Y(16)} ${X(30)} ${Y(8)}Z" fill="${BRASS}" stroke="#7a4f16" stroke-width="${f1(.5 * s)}"/>`;
  g += `<rect x="${X(28.6)}" y="${Y(30)}" width="${f1(2.8 * s)}" height="${f1(10 * s)}" fill="${BRASS}"/>`;
  g += `<path d="M${X(13)} ${Y(30)}C${X(10)} ${Y(54)} ${X(12)} ${Y(118)} ${X(11)} ${Y(140)}" stroke="#fff4d0" stroke-opacity=".5" stroke-width="${f1(1.2 * s)}" fill="none"/>`;
  [4, 30, 56].forEach((fx, i) => { g += flame(x + (fx - 30) * s, base - (160 - 38) * s, 1.25 * s, `${flameCls} f${i}`); });
  return g;
}
function lotus(x, y, w, seed) {
  const s = w / 80, rnd = rng(seed);
  const P = ['M39 37.5C27 39.5 15.5 34 9 23.5C20 23 31.5 28.5 39 37.5Z', 'M41 37.5C53 39.5 64.5 34 71 23.5C60 23 48.5 28.5 41 37.5Z', 'M39 36C30 33.5 24.5 25 25 13.5C32.5 17 37.5 25 39 36Z', 'M41 36C50 33.5 55.5 25 55 13.5C47.5 17 42.5 25 41 36Z', 'M40 3C47 12 47.5 26 40 36C32.5 26 33 12 40 3Z'];
  let g = `<g transform="translate(${f1(x - 40 * s)} ${f1(y - 40 * s)}) scale(${s.toFixed(3)}) rotate(${((rnd() - .5) * 10).toFixed(0)} 40 38)">`;
  g += '<path d="M14 40C26 46 54 46 66 40C56 44 24 44 14 40Z" fill="#6a8c4d"/>';
  P.forEach((d, i) => { g += `<path d="${d}" fill="url(#cLotus${i > 1 ? 'F' : 'B'})" stroke="#c7607f" stroke-width=".6"/>`; });
  return g + '</g>';
}
function lotusPad(x, y, w, rot) {
  const rx = w / 2, ry = w / 6.5;
  return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${rot})"><path d="M0 0L${f1(rx * .92)} ${f1(-ry * .45)}A${f1(rx)} ${f1(ry)} 0 1 1 ${f1(rx * .92)} ${f1(ry * .45)}Z" fill="#86a565"/><path d="M0 0L${f1(-rx * .7)} ${f1(-ry * .5)}M0 0L${f1(-rx * .8)} ${f1(ry * .3)}M0 0L${f1(-rx * .2)} ${f1(ry * .85)}" stroke="#6a8c4d" stroke-width=".8"/></g>`;
}
/* the mangal kalash from the site, re-coloured: coconut, mango leaves, red thread, swastik */
function kalash(x, base, h) {
  const s = h / 112;
  return `<g transform="translate(${f1(x - 50 * s)} ${f1(base - 112 * s)}) scale(${s.toFixed(3)})">` +
    '<g fill="#3f8f3a" stroke="#2a6a28" stroke-width=".8"><path d="M50 40C40 34 26 30 12 33C22 39 36 42 50 40Z"/><path d="M50 40C60 34 74 30 88 33C78 39 64 42 50 40Z"/><path d="M50 38C43 30 33 21 21 17C27 27 38 35 50 38Z" fill="#4c9f44"/><path d="M50 38C57 30 67 21 79 17C73 27 62 35 50 38Z" fill="#4c9f44"/></g>' +
    '<path d="M50 8C60 12 64 22 63 30C62 37 57 40 50 40C43 40 38 37 37 30C36 22 40 12 50 8Z" fill="url(#cCoco)"/>' +
    '<ellipse cx="50" cy="41.5" rx="19" ry="4.2" fill="' + BRASS + '" stroke="#8a5a1a" stroke-width=".8"/>' +
    '<path d="M35 43.5C37 46 38.5 48 38.5 50C26 55 18 64 18 76C18 93 32 104 50 104C68 104 82 93 82 76C82 64 74 55 61.5 50C61.5 48 63 46 65 43.5Z" fill="' + BRASS + '" stroke="#8a5a1a" stroke-width=".9"/>' +
    '<path d="M38.5 49.4Q50 52.4 61.5 49.4M38 51.6Q50 54.8 62 51.6" stroke="#d1202f" stroke-width="1.3" fill="none"/>' +
    '<g transform="translate(39.5 66) scale(.52)" fill="none" stroke="#c8102e" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 20V8H31M20 20H32V31M20 20V32H9M20 20H8V9"/><g fill="#c8102e" stroke="none"><circle cx="14" cy="14" r="2"/><circle cx="26" cy="14" r="2"/><circle cx="14" cy="26" r="2"/><circle cx="26" cy="26" r="2"/></g></g>' +
    '<path d="M27 70C27 63 31 58 37 56" stroke="#fff6d8" stroke-opacity=".7" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
    '<path d="M38 103.5H62L65 110H35Z" fill="' + BRASS + '" stroke="#8a5a1a" stroke-width=".8"/></g>';
}
function petals(x0, x1, y, n, seed) {
  const rnd = rng(seed);
  let s = '';
  for (let i = 0; i < n; i++) s += `<ellipse cx="${f1(x0 + rnd() * (x1 - x0))}" cy="${f1(y - rnd() * 8)}" rx="${f1(2.6 + rnd() * 2)}" ry="${f1(1.6 + rnd())}" transform="rotate(${(rnd() * 180).toFixed(0)})" style="transform-box:fill-box;transform-origin:center" fill="${PINK[1 + ((rnd() * 4) | 0)]}"/>`;
  return s;
}

/* ---------- the whole card ---------- */
export function defs() {
  return '<defs>' +
    '<linearGradient id="cBrass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe7a8"/><stop offset=".45" stop-color="#d9a441"/><stop offset="1" stop-color="#8a5a1a"/></linearGradient>' +
    '<radialGradient id="cFlame" cx="50%" cy="72%" r="60%"><stop offset="0" stop-color="#fffbe6"/><stop offset=".35" stop-color="#ffd54a"/><stop offset=".75" stop-color="#ff8a1f"/><stop offset="1" stop-color="#e2461b"/></radialGradient>' +
    '<radialGradient id="cGlow"><stop offset="0" stop-color="#ffcf6b" stop-opacity=".7"/><stop offset="1" stop-color="#ff9b3d" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="cCoco" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#b07a45"/><stop offset="1" stop-color="#5e3617"/></radialGradient>' +
    '<linearGradient id="cLotusB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fdeaf0"/><stop offset="1" stop-color="#f0a9bd"/></linearGradient>' +
    '<linearGradient id="cLotusF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbd3df"/><stop offset="1" stop-color="#e07f9c"/></linearGradient>' +
    '<radialGradient id="cPaper" cx="50%" cy="42%" r="70%"><stop offset="0" stop-color="#fffdf8"/><stop offset="1" stop-color="#f9efe3"/></radialGradient>' +
    '<pattern id="cDamask" width="34" height="34" patternUnits="userSpaceOnUse"><g fill="#c49a5a" fill-opacity=".14"><path d="M17 7C19 11 19 13 17 17C15 13 15 11 17 7ZM17 17C19 21 19 23 17 27C15 23 15 21 17 17ZM7 17C11 15 13 15 17 17C13 19 11 19 7 17ZM17 17C21 15 23 15 27 17C23 19 21 19 17 17Z"/><circle cx="0" cy="0" r="1.4"/><circle cx="34" cy="0" r="1.4"/><circle cx="0" cy="34" r="1.4"/><circle cx="34" cy="34" r="1.4"/></g></pattern>' +
    '</defs>';
}

/* paper, damask, the arch and its gold lines; returns markup plus the inner arch box for the text */
export function frame(W, H) {
  const m = Math.max(12, W * .045), ax0 = m + W * .035, ax1 = W - m - W * .035, ay0 = H * .035, ay1 = H - m * .6;
  const outer = archPath(ax0, ay0, ax1, ay1, 3, true);
  const line1 = archPath(ax0 + 5, ay0 + 7, ax1 - 5, ay1 - 3, 3, false);
  const line2 = archPath(ax0 + 9, ay0 + 13, ax1 - 9, ay1 - 3, 3, false);
  let s = `<rect width="${W}" height="${H}" fill="${INK.outer}"/><rect width="${W}" height="${H}" fill="url(#cDamask)"/>`;
  s += `<path d="${outer.d}" fill="url(#cPaper)"/>`;
  s += `<path class="arch-l1" pathLength="1" d="${line1.d}" fill="none" stroke="${INK.gold}" stroke-width="1.6"/>`;
  s += `<path class="arch-l2" pathLength="1" d="${line2.d}" fill="none" stroke="${INK.gold}" stroke-width=".7" stroke-opacity=".7"/>`;
  s += `<path d="${outer.d}" fill="none" stroke="${INK.gold}" stroke-width=".8" stroke-opacity=".55"/>`;
  outer.cusps.forEach(([x, y]) => { s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="1.8" fill="${INK.gold}"/>`; });
  const [px, py] = outer.apex;
  s += `<path d="M${f1(px)} ${f1(py - 10)}C${f1(px + 4)} ${f1(py - 5)} ${f1(px + 4)} ${f1(py - 1)} ${f1(px)} ${f1(py + 2)}C${f1(px - 4)} ${f1(py - 1)} ${f1(px - 4)} ${f1(py - 5)} ${f1(px)} ${f1(py - 10)}Z" fill="${INK.gold}"/>`;
  return { svg: s, box: { x0: ax0, y0: ay0, x1: ax1, y1: ay1 }, spring: outer.spring };
}

/* garlands, bells, lamp, kalash, lotuses and petals around the arch */
export function decor(W, H, box, opts = {}) {
  const sc = Math.max(.75, Math.min(1.5, W / 480)), cls = opts.cls || '';
  let back = '', front = '';
  const edge = x => archEdgeY(box.x0, box.y0, box.x1, box.y1, x);
  /* garlands at both top corners: a leafy branch along the top, cascades hanging into the spandrels */
  const xs = [.025, .075, .125, .18, .24, .3];
  const lens = [.44, .33, .38, .24, .17, .1];
  [0, 1].forEach(side => {
    const mir = x => (side ? W - x : x);
    back += branch(mir(0), 3, mir(W * .4), 5 * sc, sc, 11 + side);
    xs.forEach((fx, i) => {
      const x = mir(W * fx), room = Math.min(H * lens[i], edge(x) - 10 - 6 * sc);
      if (room > 14 * sc) front += cascade(x, 6, room, sc, 100 + i * 7 + side * 50, `${cls} sway s${i % 3}`);
    });
    front += roseCluster(mir(W * .07), 14 * sc, 15 * sc, 300 + side * 10, side === 1);
  });
  /* bells hang just outside the arch at the top corners */
  [[.21, .1], [.79, .13]].forEach(([fx, ch], i) => { front += bell(W * fx, 2, H * ch, 26 * sc, `${cls} bell b${i}`); });
  /* the foot of the card: lamp and lotus on the left, kalash and lotus on the right */
  const base = H - H * .012;
  front += lotusPad(W * .2, base - 4 * sc, 70 * sc, -6) + lotusPad(W * .82, base - 3 * sc, 64 * sc, 5);
  front += lamp(W * .1, base, Math.min(H * .27, W * .4), `${cls} lampflame`);
  front += kalash(W * .88, base + 2 * sc, Math.min(H * .19, W * .28));
  front += lotus(W * .23, base - 2 * sc, 62 * sc, 5) + lotus(W * .05, base + 4 * sc, 46 * sc, 6);
  front += lotus(W * .74, base - 1 * sc, 54 * sc, 7) + lotus(W * .97, base + 6 * sc, 40 * sc, 8);
  front += roseCluster(W * .32, base - 6 * sc, 11 * sc, 400, false) + roseCluster(W * .68, base - 6 * sc, 10 * sc, 410, true);
  front += petals(W * .36, W * .64, base, 12, 9);
  return { back, front };
}

/* Ganesha as markup, for the card */
export function ganeshaSvg(color) {
  return GANESHA.map(p => `<path d="${p.d}" fill="${p.fill || (p.fo ? color : 'none')}"${p.fill ? '' : p.fo ? ` fill-opacity="${p.fo}"` : ''} stroke="${p.ns ? 'none' : p.s || color}" stroke-width="${p.w || 1.8}" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
}

/* just the hanging garlands and roses for the top corners of a page (no arch to avoid) */
export function cornerGarlands(W, H, cls = '') {
  const sc = Math.max(.75, Math.min(1.4, W / 480));
  let s = '';
  [0, 1].forEach(side => {
    const mir = x => (side ? W - x : x);
    s += branch(mir(0), 3, mir(Math.min(W * .42, 260 * sc)), 5 * sc, sc, 21 + side);
    [.02, .06, .1, .15, .2].forEach((fx, i) => { s += cascade(mir(Math.min(W * fx, 130 * sc * (i + 1) / 2.4)), 6, H * [.3, .2, .24, .14, .09][i], sc, 500 + i * 7 + side * 40, `${cls} sway s${i % 3}`); });
    s += roseCluster(mir(30 * sc), 14 * sc, 15 * sc, 600 + side * 10, side === 1);
  });
  return s;
}
