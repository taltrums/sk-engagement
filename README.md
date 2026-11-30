# Sheifali & Karan's Engagement

An interactive invitation for Sheifali and Karan's engagement.

**Live site:** https://taltrums.github.io/sk-engagement/

- Saturday, 12 December 2026, 12 noon
- Tivoli Lotus Court, Sector 117, Noida

## What guests can do

- Open a wax-sealed envelope (with music and falling petals)
- RSVP with their name, yes or no, headcount and a note; it opens WhatsApp with a ready-made message to the couple
- Watch Karan and Sheifali wiggle and call out to them under a marigold toran, and tap them to make them dance
- Scratch a gold strip to reveal the venue
- Watch a flip-clock countdown and add the event to Google, Apple or Outlook calendar
- Make a personal guest pass to save or share to their status
- Tick off a five-step checklist that unlocks a gold Super Guest stamp

## Editing

- **RSVP:** the `RSVP` settings near the top of the script in `index.html` (`wa` is the WhatsApp number that receives RSVPs).
- **Speech bubbles:** the `LINES` list in the script in `index.html`.
- **Figures:** `img/karan.webp` and `img/sheifali.webp` (cut-out stickers).
- **Preview image:** `img/og-v2.jpg` is what WhatsApp shows when the link is shared.
- **Calendar:** `event.ics`, plus the Google Calendar link in `index.html`.

It is a single static page with no build step. `.nojekyll` tells GitHub Pages to serve the files as they are.
