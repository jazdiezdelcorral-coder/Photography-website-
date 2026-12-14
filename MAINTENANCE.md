# Keeping the site healthy

A short list. Tick it off; it takes minutes.

## Every time you change the site
- [ ] Run `python3 tools/check-site.py`. It must say **ALL GOOD** before anything is published.
- [ ] Open the changed pages on a phone and on a computer.

## Every month
- [ ] Click through every collection: all photos load, nothing broken.
- [ ] Back up your full-size original photos in two places (an external drive and cloud storage).
- [ ] Re-read the Privacy page. Is it still true? (New service? New form? Update it and change its version and date.)
- [ ] Check the letter sign-ups in Kit look normal (no sudden flood of strange addresses).

## Every year
- [ ] Renew the domain (once you have one). Check the card on file.
- [ ] Renew `.well-known/security.txt`: change the `Expires` date to a year ahead.
- [ ] Look at the rules again: privacy, tax, and anything that changed where you live.

## On launch day (going public)
- [ ] Real email, Instagram and WhatsApp in `data.js`, and the email in `.well-known/security.txt`.
- [ ] Real photos everywhere: the check should show no "sample photos" warnings.
- [ ] Remove `picsum.photos` from the security line at the top of each page.
- [ ] Make Google able to find you: remove the `noindex` line from every page, the `X-Robots-Tag` line in `_headers`, and delete `robots.txt`.
- [ ] Connect the letter: put your Kit form number in `data.js`.

## Aúpa's letter (email sign-up and sending)

How it works: `worker.js` keeps the readers list in a Cloudflare D1 database (`aupazalba-letter`, created by
itself on the first deploy) and sends emails through Resend (resend.com).

**One-time setup**
1. resend.com: make a free account, add the domain `aupazalba.com` (use "Sign in to Cloudflare" so the DNS
   records are added for you), turn **off** open and click tracking, and create an API key ("Sending access").
2. Cloudflare → Aupa Zalba → Workers & Pages → aupazalba → Settings → Variables and Secrets → add three **Secrets**:
   `RESEND_API_KEY` (the key), `DESK_PASSWORD` (a long password only you know), `DESK_EMAIL` (your own email).
3. The sign-up box on the home page opens by itself once the key and email are there.

**Sending a letter:** open aupazalba.com/desk → password → subject, photo, text → "Send me a test" → check it on
your phone → "Send to everyone" → type SEND.

**Limits:** Resend's free plan sends 100 emails a day. The desk sends up to 90 a day; with more readers, press
"Send to the rest" the next day, or move to a paid plan.

**Never** put the key or password in this repository, a chat or a screenshot. If one leaks: delete it in Resend
(or change the password in Cloudflare) and make a new one.

## Shop: print requests
- The Shop page lets people pick up to 3 photos from the Image Bank. For each one they choose Print (Small A5 ₹1,000, A4 ₹2,000, A3 ₹3,500, or Customisable: framed Small ₹1,900 / A4 ₹3,500 / A3 ₹6,000, or something else) or Digital (personal use, ₹1,000; business use: price by email). Delivery ₹300 in Kolkata; outside Kolkata the buyer pays the courier's charge (confirmed by email). Change it in shop.js (the Total line) and shop.html (the 3 steps). Then name, age, what they like about it, and a box for custom wishes.
- It sends you one email ("Peter, 51, wants 3 photos (customisable)") with small copies of the photos. Press Reply to write back to them.
- Prices: change them in shop.js (SIZES, FRAMES and the delivery line) and worker.js (SHOP_SIZES, SHOP_FRAMES), together. Also the 3 steps in shop.html.
- Nothing is stored and no payment is taken. It uses the same Resend key and DESK_EMAIL as the letter.
- Limits: 5 requests an hour from one connection, 5 a day per email, 40 a day in total.
