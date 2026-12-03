# Photography-website-
My photography website: my photos, my photo walks in Kolkata & Shantiniketan, my portfolio, and a shop.

## How the site is laid out
```
Home              → name (tap it: "Who's this?"), then the collections (main photo, words,
│                   small photos: tap one for full screen), Photo Walks / Portfolio / Shop, "Aúpa's letter"
├── Collections   → the same collections (Trains, Slow Shutter, Streets of Kolkata; Taxis and
│                   Shantiniketan hidden until they have real photos)
│                   └── each opens its own page: main photo + details on the left, photo wall on the right (rest the mouse ~1s to see a photo big, click for full screen with settings,
│                       Story button when a photo has a story), with its own background
├── Portfolio     → my chosen photos (`PORTFOLIO` in data.js, in the order shown)
├── Image Bank    → every photo in one place (extra picks in `IMAGE_BANK` + all collection photos), with a Filter on the side
├── Shop          → coming soon
├── Photo Walks   → "Kolkata, honestly." (to be reworked)
└── Privacy       → what the site keeps (almost nothing)
```

## What to edit
- **`data.js`**: almost everything: your name, tagline, contact details (`SITE`), the letter (`SITE.newsletter`), and the collections and their photos (`ALBUMS`).
  - New collection: copy an collection block, give it a new `id` (lowercase, dashes), `title`, `when` (e.g. "October – November 2025") and `description`. `cover` picks the main photo; `hidden: true` keeps it off the site.
  - Collection background (on its own page): `theme: "taxi" | "train" | "slow-shutter" | "red-earth"` (leave out for black & gold). Train collections also take `board:` text.
  - New photo: put it in `images/` (resized, hidden data removed), then add `{ src: "images/file.jpg", w: …, h: …, ... }`.
  - `story:` adds a Story view; `private: true` keeps a photo off the site.
  - Image Bank: shows every collection photo by itself. Extra photos that are in no collection go in `IMAGE_BANK` (same fields); they show first, under "Picks".
  - Image Bank Filter: the options are in `BANK_FILTERS` (data.js). Each photo has `tags: [...]`, e.g. `tags: ["bw", "architecture"]`; add an id to show the photo under that option.
  - **Rule:** no children's faces without a parent's OK, no private homes, nothing that shows where you live.
- **`styles.css`**: colours (dark and light at the top; collection backgrounds under "ALBUM BACKGROUNDS").

## Previews (keeps the site fast)
Grids and strips show small copies of each photo from `images/t/`; the full-size photo only loads when someone opens it.
After adding or changing any photo, run `python3 tools/make-thumbs.py`. The check below fails if a preview is missing.

## Before every publish
Run `python3 tools/check-site.py`. It fails if a photo still has hidden data (like GPS), a file is missing, or a page loads something from an unknown website. It warns about placeholders still in. See `MAINTENANCE.md` for the monthly and yearly checklist.

## Safety already in place
- Hidden from Google until launch (`noindex` on every page, plus `robots.txt`).
- A security rule on every page: only this site's own scripts, fonts and photos load (plus Kit for the letter).
- No cookies, no tracking; fonts served from this site.
- `.well-known/security.txt` so people can report problems.
- On Cloudflare Pages, `_headers` adds HTTPS-only and the other security headers. Shared links show a preview with a photo (`og:image`).

## Hosting: aupazalba.com on Cloudflare
- Cloudflare publishes this repo's `main` branch (Create app → Import a repository). Every change merged into `main` is live in about a minute.
- `wrangler.jsonc` tells Cloudflare the site is plain files (no build step); `.assetsignore` keeps non-site files (this README, `tools/`, settings) private.
- `_headers` holds the security settings sent with every page (HTTPS-only, security rules, hidden from Google until launch).
- `404.html` is shown for pages that don't exist.

## Launch day
Follow the "On launch day" list in `MAINTENANCE.md`.
