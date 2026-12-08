#!/usr/bin/env node
// Guards the public store: data consistency, sample limits, share pages. Run `npm run build && npm run check`.
import { readFileSync, existsSync, readdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const json = (p) => JSON.parse(readFileSync(join(root, p), 'utf8'))
const [catalog, categories, site] = ['catalog', 'categories', 'site'].map((n) => json(`src/data/${n}.json`))
const fails = []
const check = (ok, msg) => { if (!ok) fails.push(msg) }
const pub = (p) => join(root, 'public', p)

const slugs = catalog.map((b) => b.slug)
check(new Set(slugs).size === slugs.length, 'duplicate slugs')
for (const s of slugs) check(/^[a-z0-9-]+$/.test(s), `unsafe slug: ${s}`)
check(!slugs.includes('all-men-passed-through-here-cover'), 'cover-only listing is still in the catalogue')
for (const c of categories) check(c.count === catalog.filter((b) => b.category === c.id).length, `category count wrong: ${c.id}`)
for (const s of [...site.featured.ar, ...site.featured.en]) check(slugs.includes(s), `featured book missing: ${s}`)

// A sample is at most 10 book pages plus the closing card.
const pdfPages = (p) => (readFileSync(p).toString('latin1').match(/\/Type\s*\/Page(?![a-zA-Z])/g) ?? []).length
const samples = new Set()
for (const b of catalog) {
  check(existsSync(pub(`og/${b.slug}.jpg`)), `no share image: ${b.slug}`)
  if (!b.preview_url) { check(!b.cover_url && !b.peek, `images without a sample: ${b.slug}`); continue }
  const file = pub(b.preview_url)
  samples.add(file)
  if (!existsSync(file)) { fails.push(`missing sample: ${b.slug}`); continue }
  const n = pdfPages(file)
  check(n >= 2 && n <= 11, `sample has ${n} pages: ${b.slug}`)
  check(b.cover_url && existsSync(pub(b.cover_url)), `missing cover: ${b.slug}`)
  check(['portrait', 'landscape'].includes(b.cover_shape), `missing cover shape: ${b.slug}`)
  // Look-inside shows the pages after the cover, up to three; a one-page sample has none.
  check(b.peek?.length === Math.min(3, n - 2) && b.peek.every((p) => existsSync(pub(p))), `wrong look-inside pages: ${b.slug}`)
}
// Anything else that looks like a document in public/ would be published: refuse it.
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]))
for (const f of walk(pub(''))) check(!/\.(pdf|docx?|epub|zip)$/i.test(f) || samples.has(f), `unlisted document in public/: ${f.slice(root.length + 1)}`)

// The English site must not show Arabic tags or raw series keys.
const names = json('src/data/names.json')
for (const b of catalog) {
  for (const t of b.tags) check(!/[\u0600-\u06FF]/.test(t) || !!names.tags[t], `tag without English: ${t}`)
  check(!b.series || (!!names.series[b.series]?.ar && !!names.series[b.series]?.en), `series without names: ${b.series}`)
}

const dist = join(root, 'dist')
if (!existsSync(dist)) fails.push('dist/ missing: run npm run build first')
else for (const b of catalog) {
  const page = join(dist, 'book', b.slug, 'index.html')
  if (!existsSync(page)) { fails.push(`no share page: ${b.slug}`); continue }
  const html = readFileSync(page, 'utf8')
  const og = (k) => html.match(new RegExp(`<meta property="og:${k}" content="([^"]*)"`))?.[1]
  check(!!og('title') && !!og('description'), `share page lacks title or description: ${b.slug}`)
  check(og('image') === `${site.url}og/${b.slug}.jpg` && existsSync(join(dist, 'og', `${b.slug}.jpg`)), `share image wrong: ${b.slug}`)
  check(og('url') === `${site.url}book/${b.slug}/`, `share address wrong: ${b.slug}`)
  check(html.includes('location.replace(') && html.includes(`#/book/${b.slug}`), `share page does not open the book: ${b.slug}`)
}

if (fails.length) { console.error(`FAIL (${fails.length})\n` + fails.slice(0, 12).join('\n')); process.exit(1) }
console.log(`OK: ${catalog.length} books, ${samples.size} samples, share pages and images present`)
