// Draws the 1200x630 link-preview images (one per book, plus one for the store) from public data only.
// Usage: node make_og.cjs   (Chromium handles Arabic shaping and right-to-left)
const { chromium } = require('playwright')
const fs = require('fs')
const path = require('path')

const root = path.resolve(__dirname, '../..')
const catalog = JSON.parse(fs.readFileSync(`${root}/src/data/catalog.json`, 'utf8'))
const site = JSON.parse(fs.readFileSync(`${root}/src/data/site.json`, 'utf8'))
const out = `${root}/public/og`
const accent = { business: '#2b6cb8', develop: '#0ea5e9', gov: '#64748b', healthcare: '#0ea5e9', novel: '#ea580c' }
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const img = (b) => {
  const f = `${root}/public/covers/${b.slug}.jpg`
  return b.cover_url && fs.existsSync(f) ? `data:image/jpeg;base64,${fs.readFileSync(f).toString('base64')}` : null
}
const shell = (color, body) => `<!doctype html><html><head>
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@500;700&family=Inter:wght@500;700&display=swap" rel="stylesheet">
</head><body style="margin:0;width:1200px;height:630px;overflow:hidden;color:#fff;font-family:'IBM Plex Sans Arabic','Inter',sans-serif;
background:radial-gradient(90% 90% at 100% 0%,${color} 0%,transparent 65%),#0b1220">${body}</body></html>`

function bookCard(b) {
  const ar = b.language !== 'en'
  const art = img(b)
  const title = ar ? b.title_ar : b.title_en
  const other = ar ? b.title_en : b.title_ar
  const size = title.length > 60 ? 42 : title.length > 36 ? 50 : 60
  const chip = b.preview_url ? `<span style="display:inline-block;padding:10px 24px;border-radius:99px;background:#ea580c;font-size:26px;font-weight:700">${ar ? 'عينة مجانية' : 'Free sample'}</span>` : ''
  const text = `<div dir="${ar ? 'rtl' : 'ltr'}" style="flex:1;min-width:0">
<div style="font-size:${size}px;line-height:1.3;font-weight:700">${esc(title)}</div>
<div dir="auto" style="margin-top:18px;font-size:26px;line-height:1.5;color:rgba(255,255,255,.65)">${esc(other)}</div>
<div style="margin-top:34px">${chip}</div>
<div style="margin-top:34px;font-size:24px;color:rgba(255,255,255,.75)">${ar ? 'مكتبة برين سايت' : 'BrainSAIT Books'}</div></div>`
  const frame = 'border-radius:16px;box-shadow:0 30px 70px rgba(0,0,0,.55)'
  const picture = !art ? '' : b.cover_shape === 'portrait'
    ? `<img src="${art}" style="height:540px;max-width:420px;object-fit:contain;${frame}">`
    : `<img src="${art}" style="width:600px;${frame}">`
  return shell(accent[b.category], `<div dir="${ar ? 'rtl' : 'ltr'}" style="display:flex;align-items:center;gap:56px;height:630px;padding:0 60px">${text}${picture}</div>`)
}

function storeCard() {
  const covers = site.featured.ar.map((s) => catalog.find((b) => b.slug === s)).filter((b) => b && img(b))
  const pictures = covers.map((b) => `<img src="${img(b)}" style="height:330px;border-radius:12px;box-shadow:0 24px 50px rgba(0,0,0,.55)">`).join('')
  return shell('#6d28d9', `<div dir="rtl" style="text-align:center;padding-top:46px">
<div style="font-size:60px;font-weight:700">مكتبة برين سايت</div>
<div style="margin-top:8px;font-size:28px;color:rgba(255,255,255,.75)">${catalog.length} كتاباً · عينات مجانية قبل الشراء</div>
<div style="display:flex;justify-content:center;gap:30px;margin-top:40px">${pictures}</div></div>`)
}

;(async () => {
  fs.mkdirSync(out, { recursive: true })
  const br = await chromium.launch(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {})
  const page = await br.newPage({ viewport: { width: 1200, height: 630 } })
  const shot = async (html, file) => {
    await page.setContent(html, { waitUntil: 'networkidle' })
    await page.evaluate(() => document.fonts.ready)
    await page.screenshot({ path: file, type: 'jpeg', quality: 82 })
  }
  for (const b of catalog) await shot(bookCard(b), `${out}/${b.slug}.jpg`)
  await shot(storeCard(), `${out}/site.jpg`)
  const keep = new Set([...catalog.map((b) => `${b.slug}.jpg`), 'site.jpg'])
  for (const f of fs.readdirSync(out)) if (!keep.has(f)) fs.rmSync(`${out}/${f}`)
  await br.close()
  console.log(`share images: ${keep.size}`)
})()
