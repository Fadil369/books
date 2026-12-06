# BrainSAIT Books | مكتبة برين سايت

Arabic-first (RTL) bookstore for the Saudi market. Static React + Vite + Tailwind site, hosted on GitHub Pages.

## Run
```bash
npm install
npm run dev      # local
npm run build    # outputs dist/
```

## Edit content
- `src/data/catalog.json`: the books (built from the Google Drive folder). Add `"price_sar": 49` to a book to show a price.
- `src/config.ts`: WhatsApp number (`9665XXXXXXXX`) and email for the order button.

## Deploy
The site is served from the `gh-pages` branch (Settings > Pages > Deploy from a branch > `gh-pages` / root).
After editing content, run `bash scripts/deploy.sh` to rebuild and republish.
