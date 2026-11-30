/* The guest pass: a 1080x1920 story-sized image drawn on a canvas */
import { drawGanesha } from './symbols.jsx';
import { heartPath } from './fx.js';
import { img } from '../config.js';

let imgs = null;
const load = () => {
  if (imgs) return imgs;
  const k = new Image(), s = new Image();
  k.src = img('karan.webp'); s.src = img('sheifali.webp');
  imgs = { k, s };
  return imgs;
};

const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const fitFont = (g, text, tpl, max, size) => { let s = size; g.font = tpl.replace('#', s); while (g.measureText(text).width > max && s > 24) { s -= 2; g.font = tpl.replace('#', s); } return s; };

export async function drawPass(name, sup) {
  const { k: kImg, s: sImg } = load();
  try {
    await Promise.all([
      document.fonts.load('100px "Pinyon Script"'), document.fonts.load('600 40px "Cormorant Garamond"'),
      document.fonts.load('italic 500 40px "Cormorant Garamond"'), document.fonts.load('500 30px Jost'), document.fonts.load('600 30px Jost'),
      document.fonts.load('400 40px Amita', 'शुभ सगाई'),
      kImg.decode ? kImg.decode().catch(() => {}) : null, sImg.decode ? sImg.decode().catch(() => {}) : null
    ]);
  } catch (e) { /* draw with what we have */ }
  const c = document.createElement('canvas');
  c.width = 1080; c.height = 1920;
  const g = c.getContext('2d');
  const bg = g.createRadialGradient(540, 760, 80, 540, 900, 1300);
  bg.addColorStop(0, '#74223f'); bg.addColorStop(.55, '#5b1730'); bg.addColorStop(1, '#2c0816');
  g.fillStyle = bg; g.fillRect(0, 0, 1080, 1920);
  g.fillStyle = 'rgba(227,196,141,.1)';
  for (let y = 40, row = 0; y < 1920; y += 80, row++) for (let x = row % 2 ? 80 : 40; x < 1080; x += 80) {
    g.save(); g.translate(x, y);
    for (let q = 0; q < 4; q++) { g.rotate(Math.PI / 2); g.beginPath(); g.ellipse(0, -7, 3, 7, 0, 0, Math.PI * 2); g.fill(); }
    g.restore();
  }
  g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  g.fillStyle = '#e3c48d'; g.font = '96px "Pinyon Script", cursive';
  g.fillText("I'll be there!", 540, 150);
  const X = 90, Y = 210, W = 900, H = 1500, R = 34, NY = Y + 1105, NR = 34;
  const tk = new Path2D();
  tk.moveTo(X + R, Y); tk.lineTo(X + W - R, Y); tk.arcTo(X + W, Y, X + W, Y + R, R);
  tk.lineTo(X + W, NY - NR); tk.arc(X + W, NY, NR, -Math.PI / 2, Math.PI / 2, true);
  tk.lineTo(X + W, Y + H - R); tk.arcTo(X + W, Y + H, X + W - R, Y + H, R);
  tk.lineTo(X + R, Y + H); tk.arcTo(X, Y + H, X, Y + H - R, R);
  tk.lineTo(X, NY + NR); tk.arc(X, NY, NR, Math.PI / 2, -Math.PI / 2, true);
  tk.lineTo(X, Y + R); tk.arcTo(X, Y, X + R, Y, R); tk.closePath();
  g.save(); g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 40; g.shadowOffsetY = 18; g.fillStyle = '#fffaf6'; g.fill(tk); g.restore();
  g.strokeStyle = 'rgba(168,121,47,.8)'; g.lineWidth = 2;
  rr(g, X + 24, Y + 24, W - 48, NY - Y - 74, 16); g.stroke();
  rr(g, X + 24, NY + 50, W - 48, Y + H - NY - 74, 16); g.stroke();
  drawGanesha(g, 540 - 62, Y + 40, 124, '#a8792f');
  g.fillStyle = '#a8792f'; g.font = '400 34px Amita, serif';
  g.fillText('॥ श्री गणेशाय नमः ॥', 540, Y + 200);
  const floor = g.createRadialGradient(540, Y + 715, 10, 540, Y + 715, 330);
  floor.addColorStop(0, 'rgba(91,23,48,.16)'); floor.addColorStop(1, 'rgba(91,23,48,0)');
  g.fillStyle = floor; g.fillRect(X + 30, Y + 660, W - 60, 110);
  const fig = (im, cx, bottom, h) => { if (!im.naturalWidth) return; const w = h * im.naturalWidth / im.naturalHeight; g.drawImage(im, cx - w / 2, bottom - h, w, h); };
  fig(kImg, 540 - 150, Y + 728, 470);
  fig(sImg, 540 + 150, Y + 728, 470);
  g.save(); g.translate(540, Y + 440); g.fillStyle = '#c65d78'; heartPath(g, 46); g.restore();
  g.fillStyle = '#6c4652'; g.font = 'italic 500 44px "Cormorant Garamond", Georgia, serif';
  g.fillText('at the engagement of', 540, Y + 800);
  const n1 = 'Sheifali', n2 = 'Karan', amp = '&';
  g.font = '118px "Pinyon Script", cursive'; const w1 = g.measureText(n1).width, w3 = g.measureText(n2).width;
  g.font = 'italic 500 72px "Cormorant Garamond", Georgia, serif'; const w2 = g.measureText(amp).width + 36;
  const x0 = 540 - (w1 + w2 + w3) / 2;
  g.textAlign = 'left';
  g.fillStyle = '#5b1730'; g.font = '118px "Pinyon Script", cursive'; g.fillText(n1, x0, Y + 915);
  g.fillStyle = '#a8792f'; g.font = 'italic 500 72px "Cormorant Garamond", Georgia, serif'; g.fillText(amp, x0 + w1 + 18, Y + 907);
  g.fillStyle = '#5b1730'; g.font = '118px "Pinyon Script", cursive'; g.fillText(n2, x0 + w1 + w2, Y + 915);
  g.textAlign = 'center';
  g.fillStyle = '#3b1222'; g.font = '500 36px Jost, sans-serif';
  g.fillText('Saturday, 12 December 2026 at 12 noon', 540, Y + 982);
  g.fillStyle = '#6c4652'; g.font = '400 33px Jost, sans-serif';
  g.fillText('Tivoli Lotus Court, Sector 117, Noida', 540, Y + 1028);
  g.save(); g.setLineDash([16, 14]); g.strokeStyle = 'rgba(168,121,47,.75)'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(X + 52, NY); g.lineTo(X + W - 52, NY); g.stroke(); g.restore();
  g.fillStyle = '#a8792f'; g.font = '600 30px Jost, sans-serif';
  g.fillText('GUEST PASS', 540, NY + 112);
  g.fillStyle = '#5b1730';
  fitFont(g, name, '#px "Pinyon Script", cursive', 700, 124);
  g.fillText(name, 540, NY + 250);
  g.fillStyle = '#6c4652'; g.font = 'italic 500 42px "Cormorant Garamond", Georgia, serif';
  g.fillText('See you there', 540, NY + 330);
  if (sup) {
    g.save(); g.translate(X + W - 130, Y + 150); g.rotate(-.24);
    g.fillStyle = 'rgba(227,196,141,.3)'; g.beginPath(); g.arc(0, 0, 86, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#a8792f'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 86, 0, Math.PI * 2); g.stroke();
    g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 72, 0, Math.PI * 2); g.stroke();
    g.fillStyle = '#8a5e1f'; g.font = '600 28px Jost, sans-serif'; g.fillText('SUPER', 0, -4); g.fillText('GUEST', 0, 30);
    g.beginPath(); g.moveTo(0, -54); g.lineTo(6, -41); g.lineTo(20, -41); g.lineTo(9, -32); g.lineTo(13, -19); g.lineTo(0, -27); g.lineTo(-13, -19); g.lineTo(-9, -32); g.lineTo(-20, -41); g.lineTo(-6, -41); g.closePath(); g.fill();
    g.restore();
  }
  g.fillStyle = '#e3c48d'; g.font = '600 64px "Cormorant Garamond", Georgia, serif';
  g.fillText('12 . 12 . 2026', 540, 1832);
  return new Promise(res => c.toBlob(b => res(b), 'image/png'));
}
