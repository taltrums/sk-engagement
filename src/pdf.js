/* The printable invitation: a 5 x 7 inch card (480 x 672 CSS px), rendered once and printed to PDF */
import '@fontsource/great-vibes/latin-400.css';
import '@fontsource/cormorant-garamond/latin-500.css';
import '@fontsource/cormorant-garamond/latin-600.css';
import '@fontsource/cormorant-garamond/latin-500-italic.css';
import '@fontsource/amita/devanagari-400.css';
import { defs, frame, decor, ganeshaSvg, INK } from './lib/cardArt.js';
import './card.css';

const W = 480, H = 672;
const params = new URLSearchParams(location.search);
const qr = params.get('qr');
const f = frame(W, H);
const d = decor(W, H, f.box);
const el = document.getElementById('card');
el.className = 'icard print';
el.style.width = `${W}px`; el.style.height = `${H}px`;
el.innerHTML = `
  <svg class="iart" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">${defs()}${f.svg}${d.back}</svg>
  <div class="itext" style="left:${f.box.x0 + 30}px;right:${W - f.box.x1 + 30}px;top:${f.box.y0 + 40}px">
    <svg class="iganesha" viewBox="0 0 100 100" aria-hidden="true">${ganeshaSvg(INK.gold)}</svg>
    <p class="iinvoc" lang="hi">॥ श्री गणेशाय नमः ॥</p>
    <p class="icaps">With the divine blessings of our families</p>
    <p class="icaps">we joyfully invite you to the engagement of</p>
    <p class="iorn"><i></i>✿<i></i></p>
    <h1 class="iname">Sheifali</h1>
    <p class="iand"><i></i>and<i></i></p>
    <h1 class="iname">Karan</h1>
    <div class="idate">
      <p class="icaps">Saturday</p>
      <p class="irow"><span>December</span><i></i><b>12</b><i></i><span>2026</span></p>
      <p class="icaps">Ring ceremony at 12 noon</p>
    </div>
    <p class="ivh"><i></i>Venue<i></i></p>
    <p class="ivenue">Tivoli Lotus Court</p>
    <p class="iarea">Sector 117, Noida</p>
    <p class="iclose">Your presence will make our day complete</p>
    ${qr ? `<div class="iqr"><img src="${qr}" alt="QR code to the invitation website"><span>Scan to RSVP and see the location</span></div>` : '<p class="iheart">♥</p>'}
  </div>
  <svg class="iart top" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">${defs()}${d.front}</svg>`;
document.fonts.ready.then(() => { document.body.dataset.ready = '1'; });
