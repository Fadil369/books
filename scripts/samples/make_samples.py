#!/usr/bin/env python3
"""Cut free samples from full-book PDFs.
Usage: make_samples.py sources.json
  sources.json: {"<book slug>": "/path/to/full.pdf", ...}   (kept OUTSIDE the repo; full books are never committed)
Output: public/samples/<slug>.pdf (rasterised pages + banner + closing card) and preview_url in the catalog.
Rule: books over 40 pages get 10 sample pages, shorter ones 5, never more than ~30% of the book; files under 3 pages get no sample."""
import json, subprocess, sys, tempfile, os, glob
from pypdf import PdfReader
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
CATALOG = f'{ROOT}/src/data/catalog.json'
OUT = f'{ROOT}/public/samples'
W = 800
SITE = 'fadil369.github.io/books'

sources = json.load(open(sys.argv[1]))
catalog = json.load(open(CATALOG))
by_slug = {b['slug']: b for b in catalog}
os.makedirs(OUT, exist_ok=True)
tmp = tempfile.mkdtemp()

plan = []
for slug, pdf in sources.items():
    n = len(PdfReader(pdf).pages)
    if n < 3:
        by_slug[slug].pop('preview_url', None)
        try: os.remove(f'{OUT}/{slug}.pdf')
        except FileNotFoundError: pass
        continue
    k = max(1, min(10 if n > 40 else 5, int(n * 0.3)))
    r = PdfReader(pdf).pages[0].mediabox
    height = round(W * float(r.height) / float(r.width))
    b = by_slug[slug]
    plan.append(dict(slug=slug, pdf=pdf, n=n, k=k, height=height, title_ar=b['title_ar'], title_en=b['title_en'], price=b.get('price_sar', '')))

json.dump(dict(width=W, site=SITE, books=plan), open(f'{tmp}/spec.json', 'w'))
subprocess.run(['node', os.path.join(os.path.dirname(__file__), 'render_cards.cjs'), f'{tmp}/spec.json', tmp], check=True)
banner = Image.open(f'{tmp}/banner.png').convert('RGBA')

for p in plan:
    prefix = f"{tmp}/{p['slug']}"
    subprocess.run(['pdftoppm', '-jpeg', '-jpegopt', 'quality=70', '-scale-to-x', str(W), '-scale-to-y', '-1', '-f', '1', '-l', str(p['k']), p['pdf'], prefix], check=True)
    pages = []
    for f in sorted(glob.glob(prefix + '-*.jpg')):
        im = Image.open(f).convert('RGBA')
        im.alpha_composite(banner, (22, 22))
        pages.append(im.convert('RGB'))
    pages.append(Image.open(f"{prefix}.card.png").convert('RGB'))
    dest = f"{OUT}/{p['slug']}.pdf"
    pages[0].save(dest, save_all=True, append_images=pages[1:], quality=70, optimize=True, resolution=110)
    by_slug[p['slug']]['preview_url'] = f"./samples/{p['slug']}.pdf"
    print(f"{p['slug'][:40]:40} {p['k']:>2}/{p['n']:<4} {os.path.getsize(dest)/1e6:.2f} MB")

json.dump(catalog, open(CATALOG, 'w'), ensure_ascii=False, indent=2)
open(CATALOG, 'a').write('\n')
