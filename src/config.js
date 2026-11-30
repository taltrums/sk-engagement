export const EVENT = {
  start: Date.parse('2026-12-12T12:00:00+05:30'),
  hours: 3,
  venue: 'Tivoli Lotus Court',
  area: 'Sector 117, Noida',
  map: 'https://maps.app.goo.gl/NCJLB6j4PZ4fvA547',
  gcal: 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=Sheifali%20%26%20Karan%27s%20Engagement&dates=20261212T063000Z/20261212T093000Z&ctz=Asia/Kolkata&location=Tivoli%20Lotus%20Court%2C%20Sector%20117%2C%20Noida&details=Join%20us%20to%20celebrate%20the%20engagement%20of%20Sheifali%20and%20Karan.%0AMap%3A%20https%3A%2F%2Fmaps.app.goo.gl%2FNCJLB6j4PZ4fvA547'
};

/* Where RSVPs go: wa = WhatsApp number with country code, email = inbox that receives a copy (via FormSubmit) */
export const RSVP = { wa: '919643033976', email: 'sheifali.d23@gmail.com', cc: '' };

/* The music: the tune from Gal Mitthi Mitthi (pickup, then 12 bars that loop). Set to null to use the synthesised shehnai. */
export const TUNE = { file: 'music/gal-mitthi-mitthi-tune.wav', loopStart: 0.943, loopEnd: 23.1132 };

/* What the two figures say */
export const LINES = {
  K: ["You're invited!", 'See you on the 12th!', 'Aana zaroor!'],
  S: ['Aana zaroor!', "Don't forget to RSVP!", "You're invited!"]
};
export const YAY = ['Yay!', 'Wheee!', 'Hehe!', 'Thank you!', 'Woohoo!'];

export const QUESTS = [
  { id: 'open', t: 'Open the envelope', go: '#top', s: () => 'Tap the wax seal' },
  { id: 'rsvp', t: 'Send your RSVP', go: '#rsvp', s: () => 'Tell them if you can come' },
  { id: 'dance', t: 'Make them both dance', go: '#top', s: st => `${st.danced.length} of 2 tapped` },
  { id: 'meet', t: 'Bring them together', go: '#top', s: () => 'Drag one of them to the other' },
  { id: 'diyas', t: 'Light the five diyas', go: '#diyas', s: st => `${st.lit.filter(Boolean).length} of 5 lit` },
  { id: 'scratch', t: 'Scratch to reveal the venue', go: '#where', s: () => 'The gold strip under the time' },
  { id: 'rangoli', t: 'Draw a rangoli for them', go: '#rangoli', s: () => 'Swirl your finger on the floor' },
  { id: 'pass', t: 'Make your guest pass', go: '#pass', s: () => 'Save it for your status' }
];

export const img = name => `${import.meta.env.BASE_URL}img/${name}`;

/* Inside claude.ai the page runs sandboxed; on its own site it can open WhatsApp, send email, download and share */
export const sandboxed = typeof window !== 'undefined' && !!(window.claude && window.claude.use);
