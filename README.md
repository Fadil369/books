# BrainSAIT Books | مكتبة برين سايت

Arabic-first (RTL) bookstore for the Saudi market. Static React + Vite + Tailwind site, hosted on GitHub Pages.

## Run
```bash
npm install
npm run dev      # local
npm run build    # outputs dist/
```

## Edit content
- `src/data/catalog.json`: the books (built from the Google Drive folder). Each book has a `price_sar` (SAR). Edit it per book. Checkout collects name and phone, then opens WhatsApp with the full order (no online payment).
- `src/config.ts`: WhatsApp number (`9665XXXXXXXX`) and email for the order button.

## Deploy
The site is served from the `gh-pages` branch (Settings > Pages > Deploy from a branch > `gh-pages` / root).
After editing content, run `bash scripts/deploy.sh` to rebuild and republish.

## Stripe payment links
Add one Stripe Payment Link per book to `src/data/payment-links.json` as `{ "<book slug>": "https://buy.stripe.com/..." }`.
Books with a link get a "Buy now" button; only `buy.stripe.com` / `checkout.stripe.com` URLs are accepted. Then run `bash scripts/deploy.sh`.

## Protecting the paid files
This is a static public site: it must never contain links to full books. Books are delivered manually (or via Stripe) after payment.
- Keep the Drive files **restricted** (not "Anyone with the link").
- Free samples are cut by `scripts/samples/make_samples.py sources.json` (see the top of that file). It also makes the covers,
  look-inside pages and link-preview images, from sampled pages only. Keep `sources.json` and the full books outside this repo.

## Sharing
Every book has its own address, `https://fadil369.github.io/books/book/<slug>/`, with its own preview image.
The build writes those pages. `npm run check` verifies samples (10 book pages at most), images and share pages; deploy runs it.
