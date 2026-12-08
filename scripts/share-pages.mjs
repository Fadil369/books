#!/usr/bin/env node
// After `vite build`: one small page per book carrying its link preview, then forwarding to the book in the store.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const json = (p) => JSON.parse(readFileSync(join(root, p), 'utf8'))
const catalog = json('src/data/catalog.json')
const site = json('src/data/site.json')
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

for (const b of catalog) {
  if (!/^[a-z0-9-]+$/.test(b.slug)) throw new Error(`unsafe slug: ${b.slug}`)
  const en = b.language === 'en'
  const title = esc(en ? b.title_en : b.title_ar)
  const sample = b.preview_url ? (en ? 'Free sample. ' : 'عينة مجانية. ') : ''
  const text = esc(sample + (en ? b.summary_en : b.summary_ar))
  const url = `${site.url}book/${b.slug}/`
  const target = `../../${en ? '?lang=en' : ''}#/book/${b.slug}`
  mkdirSync(join(root, 'dist', 'book', b.slug), { recursive: true })
  writeFileSync(join(root, 'dist', 'book', b.slug, 'index.html'), `<!doctype html>
<html lang="${en ? 'en' : 'ar'}" dir="${en ? 'ltr' : 'rtl'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} | ${en ? 'BrainSAIT Books' : 'مكتبة برين سايت'}</title>
<meta name="description" content="${text}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="book">
<meta property="og:site_name" content="BrainSAIT Books">
<meta property="og:locale" content="${en ? 'en_US' : 'ar_SA'}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${text}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${site.url}og/${b.slug}.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<script>location.replace('${target}')</script>
<noscript><meta http-equiv="refresh" content="0; url=${target}"></noscript>
</head>
<body><p><a href="${target}">${title}</a></p></body>
</html>
`)
}

const urls = [site.url, ...catalog.map((b) => `${site.url}book/${b.slug}/`)]
writeFileSync(join(root, 'dist', 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `<url><loc>${u}</loc></url>`).join('\n')}
</urlset>
`)
console.log(`share pages: ${catalog.length}`)
