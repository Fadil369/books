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
Push to `main`. The workflow in `.github/workflows/deploy.yml` builds and publishes to GitHub Pages.
In the repository: Settings > Pages > Source: **GitHub Actions**.
