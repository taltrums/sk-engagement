# Sheifali & Karan's engagement invite

An animated, tap-to-open invitation for Saturday, 12 December 2026, 12 noon at Tivoli Lotus Court, Sector 117, Noida.
Built with React, Vite and Motion, and deployed on Netlify.

## What guests can do

- Open the wax-sealed envelope (a temple bell rings and the shehnai starts)
- Tap Karan and Sheifali to make them dance, or drag one onto the other
- Ring the temple bells and swing the marigold toran
- Light the five diyas
- Scratch the gold foil to reveal the venue
- RSVP: opens WhatsApp to +91 96430 33976 with the reply filled in, and emails a copy to sheifali.d23@gmail.com
- Draw a rangoli that repeats sixteen ways
- Make a guest pass image to share on their status (all 8 checklist items earn a Super Guest stamp)
- Add the event to Google, Apple or Outlook calendars

Auspicious symbols: Ganesha with ॥ श्री गणेशाय नमः ॥, ॥ शुभ सगाई ॥, a mangal kalash with swastik, diyas, temple bells, mango-leaf and marigold toran, lotus and Om.

All music is synthesised in the browser: a shehnai duo (lead and sur) in Raag Brindavani Sarang, the noon raag, with tanpura and dholak in keharwa (`src/lib/sound.js`). It starts when the envelope is opened.

## Editing

- Event details, RSVP number and email, speech bubbles and the checklist: `src/config.js`
- Photos: `public/img/karan.webp`, `public/img/sheifali.webp`; link preview image: `public/img/og-v2.jpg`
- Music: `src/lib/sound.js` (the score is near the top) and `src/lib/player.js`
- Symbols: `src/lib/symbols.jsx`

## Run and build

```sh
npm install
npm run dev      # local preview
npm run build    # outputs dist/
```

`netlify.toml` tells Netlify to run `npm run build` and publish `dist`. The site address in the link preview and calendar file comes from Netlify's `URL` variable (or `SITE_URL`).

## RSVP email

Emails go through FormSubmit. The first RSVP sent from a new site address triggers an "Activate Form" email to sheifali.d23@gmail.com; click it once and every later RSVP arrives as an email.
