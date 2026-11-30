import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Netlify sets URL during its builds; SITE_URL overrides it for other hosts.
const SITE = (process.env.SITE_URL || process.env.URL || 'https://taltrums.github.io/sk-engagement').replace(/\/$/, '');

// Calendar file, folded to 75 octets per line as RFC 5545 asks.
function ics(site) {
  const lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Sheifali and Karan//Engagement Invite//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'BEGIN:VEVENT', 'UID:sheifali-karan-engagement-20261213@taltrums.github.io', 'SEQUENCE:2', 'DTSTAMP:20261130T060000Z',
    'DTSTART:20261212T063000Z', 'DTEND:20261212T093000Z', "SUMMARY:Sheifali & Karan's Engagement",
    'LOCATION:Tivoli Lotus Court\\, Sector 117\\, Noida',
    `DESCRIPTION:Join us to celebrate the engagement of Sheifali and Karan.\\nMap: https://maps.app.goo.gl/NCJLB6j4PZ4fvA547\\nInvite: ${site}/`,
    `URL:${site}/`,
    'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', "DESCRIPTION:Sheifali & Karan's engagement is tomorrow at 12 noon", 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR'
  ];
  const fold = l => {
    const out = [];
    let b = Buffer.from(l);
    while (b.length > 75) {
      let cut = out.length ? 74 : 75;
      while ((b[cut] & 0xc0) === 0x80) cut--;
      out.push(b.subarray(0, cut).toString());
      b = b.subarray(cut);
    }
    out.push(b.toString());
    return out.join('\r\n ');
  };
  return lines.map(fold).join('\r\n') + '\r\n';
}

export default defineConfig({
  base: './',
  plugins: [
    react(),
    {
      name: 'site-url',
      transformIndexHtml: { order: 'pre', handler: html => html.replaceAll('%SITE_URL%', SITE) },
      generateBundle() { this.emitFile({ type: 'asset', fileName: 'event.ics', source: ics(SITE) }); }
    }
  ]
});
