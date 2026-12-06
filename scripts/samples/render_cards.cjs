// Renders the sample banner and per-book closing card as PNGs (Chromium handles Arabic shaping/RTL).
// Usage: node render_cards.cjs spec.json outdir
const { chromium } = require('playwright')
const fs = require('fs')
const [specPath, out] = process.argv.slice(2)
const spec = JSON.parse(fs.readFileSync(specPath, 'utf8'))
const W = spec.width
const font = `'IBM Plex Sans Arabic','Inter','DejaVu Sans',sans-serif`

const bannerHtml = `<body style="margin:0;background:transparent;font-family:${font}">
<div style="display:inline-flex;gap:10px;align-items:center;margin:0;padding:10px 22px;border-radius:999px;background:rgba(11,18,32,.82);color:#fff;font-size:26px;font-weight:700">
<span style="width:12px;height:12px;border-radius:50%;background:#0ea5e9"></span>عينة مجانية · FREE SAMPLE</div></body>`

const card = (b) => `<body style="margin:0;width:${W}px;height:${b.height}px;font-family:${font};color:#fff;
background:radial-gradient(120% 70% at 85% 0%,#6d28d9 0%,rgba(109,40,217,0) 60%),radial-gradient(90% 60% at 0% 100%,#2b6cb8 0%,rgba(43,108,184,0) 65%),#0b1220;
display:flex;align-items:center;justify-content:center;direction:rtl">
<div style="width:${W * 0.84}px;padding:${W * 0.07}px;border-radius:36px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.2);text-align:right;box-sizing:border-box">
<div style="font-size:${W * 0.034}px;color:#7dd3fc;font-weight:600">انتهت العينة المجانية</div>
<div style="margin-top:18px;font-size:${W * 0.07}px;line-height:1.3;font-weight:700">${b.title_ar}</div>
<div dir="ltr" style="margin-top:10px;font-size:${W * 0.033}px;color:rgba(255,255,255,.7);text-align:right">${b.title_en}</div>
<div style="margin-top:${W * 0.06}px;font-size:${W * 0.036}px;color:rgba(255,255,255,.85)">قرأت ${b.k} من ${b.n} صفحة، ويتبقى ${b.n - b.k} صفحة</div>
<div style="margin-top:14px;height:12px;border-radius:99px;background:rgba(255,255,255,.18);overflow:hidden"><div style="width:${Math.max(4, Math.round((b.k / b.n) * 100))}%;height:100%;background:#0ea5e9;margin-right:0"></div></div>
<div style="margin-top:${W * 0.07}px;display:flex;align-items:center;justify-content:space-between;gap:20px">
<div style="font-size:${W * 0.08}px;font-weight:700">${b.price} <span style="font-size:${W * 0.035}px;font-weight:500">ر.س</span></div>
<div style="padding:${W * 0.028}px ${W * 0.05}px;border-radius:999px;background:#ea580c;font-size:${W * 0.038}px;font-weight:700">اطلب الكتاب كاملاً</div></div>
<div style="margin-top:${W * 0.05}px;font-size:${W * 0.03}px;color:rgba(255,255,255,.75);line-height:1.8">عبر واتساب <span dir="ltr">+966 51 001 0991</span><br><span dir="ltr">${spec.site}</span></div>
</div></body>`

;(async () => {
  const br = await chromium.launch()
  const p = await br.newPage({ viewport: { width: W, height: 400 } })
  await p.setContent(bannerHtml)
  await p.locator('div').first().screenshot({ path: `${out}/banner.png`, omitBackground: true })
  for (const b of spec.books) {
    await p.setViewportSize({ width: W, height: b.height })
    await p.setContent(card(b))
    await p.screenshot({ path: `${out}/${b.slug}.card.png` })
  }
  await br.close()
})()
