# Swastik Plywood & Veneers — website

A luxury single-page site for Swastik Plywood & Veneers (SPVL), Ghatkopar West, Mumbai.

## Run it

Open `index.html` in any browser. No build step, no dependencies, no server needed.

To deploy: upload the three files (`index.html`, `styles.css`, `script.js`) to any static
host — Netlify, Vercel, Cloudflare Pages, GitHub Pages or normal cPanel hosting.

## What's in it

| File | Purpose |
|---|---|
| `index.html` | Structure, all copy, contact details, schema.org markup for Google |
| `styles.css` | The entire design system — palette, type, layout, motion |
| `script.js` | The procedural surface engine + scroll reveals + mobile nav |

## Every visual is generated, not photographed

There are **no image files**. The wood you see — grain, growth rings, pore lines,
cathedral figure, burl eyes, plywood ply edges, laid flooring planks and the damask
wallpaper — is drawn by `script.js` as SVG at page load.

That means: nothing to upload, nothing that can 404, sharp on any screen, and the whole
site weighs a few kilobytes.

Species live in the `SPECIES` object in `script.js`. To add one, add a
`{ dark, mid, light }` colour triple and reference it from `LIBRARY`.

## Swapping in real photography

The generated panels are designed to be replaced one-for-one when you have
photographs you like. Each slot is marked with a `data-veneer` attribute:

| Slot | Where |
|---|---|
| `hero` | Full-screen background behind the headline |
| `legacy` | Portrait panel in the "House of Swastik" section |
| `visit` | Portrait panel beside the address |
| `c1`–`c5` | The five collection cards |

To use a photo instead, drop an `<img>` into that element and delete its key from the
`PANELS` object in `script.js`:

```html
<div class="hero__veneer"><img src="images/showroom.jpg" alt=""
     style="width:100%;height:100%;object-fit:cover"></div>
```

The Veneer Library swatches are generated from the `LIBRARY` array in `script.js`.

## Palette

| Token | Value | Use |
|---|---|---|
| `--ink` | `#0B0907` | Page ground — espresso, not black |
| `--panel` | `#16120E` | Raised surfaces, cards |
| `--bone` | `#F2EBE0` | Primary text |
| `--brass` | `#C9A227` | Accent, rules, eyebrows |
| `--brass-lt` | `#EBD9A1` | Italic highlights |
| `--sindoor` | `#9E3323` | Reserved deep-red accent |
| `--foil` | gradient | The brass-foil sweep on buttons, numerals and `.gold` text |

All seven are CSS custom properties at the top of `styles.css`. Change them there and the
whole site re-tones — nothing is hard-coded further down.

## Before this goes live — please confirm

1. **Showroom hours.** Currently shown as Mon–Sat, 10:00 am – 8:00 pm, Sunday closed.
   This is an assumption, marked with a `TODO` comment in `index.html`. Correct it.
2. **The logo.** The pinwheel monogram is an original mark drawn for this site, not your
   existing logo — see the note in the handover. Replace the `<svg class="brand__mark">`
   blocks (three of them, plus the favicon `<link>`) with your real artwork if you have it.
3. **Brand names.** No manufacturer is named anywhere, deliberately — add the brands you
   are an authorised dealer for once confirmed.
4. **Reviews.** The three quotes are paraphrased themes from public Justdial reviews
   (4.0 across 185 ratings). Swap in signed testimonials if you have permission.
