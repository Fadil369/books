// Renders the sample banner and per-book closing card as PNGs (Chromium handles Arabic shaping/RTL).
// Usage: node render_cards.cjs spec.json outdir   (PW_CHANNEL=chrome uses an installed Chrome)
const { chromium } = require('playwright')
const fs = require('fs')
const [specPath, out] = process.argv.slice(2)
const spec = JSON.parse(fs.readFileSync(specPath, 'utf8'))
const W = spec.width
const font = `'IBM Plex Sans Arabic','Inter','DejaVu Sans',sans-serif`
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const TEXT = {
  ar: { dir: 'rtl', ended: 'انتهت العينة المجانية', read: (k, n) => `قرأت ${k} من ${n} صفحة، ويتبقى ${n - k} صفحة`, cur: 'ر.س', order: 'اطلب الكتاب كاملاً', via: 'عبر واتساب' },
  en: { dir: 'ltr', ended: 'End of the free sample', read: (k, n) => `You have read ${k} of ${n} pages. ${n - k} to go.`, cur: 'SAR', order: 'Order the full book', via: 'WhatsApp' },
}

const bannerHtml = `<body style="margin:0;background:transparent;font-family:${font}">
<div style="display:inline-flex;gap:10px;align-items:center;margin:0;padding:10px 22px;border-radius:999px;background:rgba(11,18,32,.82);color:#fff;font-size:26px;font-weight:700">
<span style="width:12px;height:12px;border-radius:50%;background:#0ea5e9"></span>عينة مجانية · FREE SAMPLE</div></body>`

function card(b) {
  const en = b.language === 'en'
  const t = TEXT[en ? 'en' : 'ar']
  const [title, other] = en ? [b.title_en, b.title_ar] : [b.title_ar, b.title_en]
  // Slide-deck pages are wide and short: two columns and smaller type.
  const wide = b.height < W * 0.9
  const u = wide ? W * 0.68 : W
  const head = `<div>
<div style="font-size:${u * 0.034}px;color:#7dd3fc;font-weight:600">${t.ended}</div>
<div style="margin-top:${u * 0.022}px;font-size:${u * (title.length > 45 ? 0.052 : 0.07)}px;line-height:1.3;font-weight:700">${esc(title)}</div>
<div dir="auto" style="margin-top:10px;font-size:${u * 0.033}px;color:rgba(255,255,255,.7)">${esc(other)}</div>
<div style="margin-top:${u * 0.05}px;font-size:${u * 0.036}px;color:rgba(255,255,255,.85)">${t.read(b.k, b.n)}</div>
<div style="margin-top:14px;height:12px;border-radius:99px;background:rgba(255,255,255,.18);overflow:hidden"><div style="width:${Math.max(4, Math.round((b.k / b.n) * 100))}%;height:100%;background:#0ea5e9"></div></div></div>`
  const buy = `<div style="${wide ? 'text-align:center' : `margin-top:${W * 0.07}px`}">
<div style="display:flex;align-items:center;justify-content:space-between;gap:20px;${wide ? 'flex-direction:column' : ''}">
<div style="font-size:${u * 0.08}px;font-weight:700">${b.price} <span style="font-size:${u * 0.035}px;font-weight:500">${t.cur}</span></div>
<div style="padding:${u * 0.028}px ${u * 0.05}px;border-radius:999px;background:#ea580c;font-size:${u * 0.038}px;font-weight:700;white-space:nowrap">${t.order}</div></div>
<div style="margin-top:${u * 0.05}px;font-size:${u * 0.03}px;color:rgba(255,255,255,.75);line-height:1.8">${t.via} <span dir="ltr">+966 51 001 0991</span><br><span dir="ltr">${spec.site}</span></div></div>`
  return `<body style="margin:0;width:${W}px;height:${b.height}px;overflow:hidden;font-family:${font};color:#fff;
background:radial-gradient(120% 70% at 85% 0%,#6d28d9 0%,rgba(109,40,217,0) 60%),radial-gradient(90% 60% at 0% 100%,#2b6cb8 0%,rgba(43,108,184,0) 65%),#0b1220;
display:flex;align-items:center;justify-content:center">
<div dir="${t.dir}" style="width:${W * (wide ? 0.92 : 0.84)}px;padding:${u * (wide ? 0.06 : 0.07)}px;border-radius:36px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.2);text-align:start;box-sizing:border-box;
${wide ? 'display:grid;grid-template-columns:1.5fr 1fr;gap:36px;align-items:center' : ''}">${head}${buy}</div></body>`
}

;(async () => {
  const br = await chromium.launch(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {})
  const p = await br.newPage({ viewport: { width: W, height: 400 } })
  await p.setContent(bannerHtml)
  await p.locator('div').first().screenshot({ path: `${out}/banner.png`, omitBackground: true })
  const box = () => p.locator('body > div').boundingBox()
  for (const b of spec.books) {
    await p.setViewportSize({ width: W, height: b.height })
    await p.setContent(card(b))
    const first = await box()
    if (first.height > b.height * 0.96) await p.locator('body > div').evaluate((el, z) => { el.style.zoom = z }, (b.height * 0.94) / first.height)
    const fit = await box()
    if (fit.y < 0 || fit.y + fit.height > b.height) throw new Error(`closing card does not fit (${Math.round(fit.height)}px on a ${b.height}px page): ${b.slug}`)
    await p.screenshot({ path: `${out}/${b.slug}.card.png` })
  }
  await br.close()
})()
