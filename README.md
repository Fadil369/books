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
- To offer a free sample, add `"preview_url"` (a short sample PDF, not the book) to a book in `src/data/catalog.json`.
