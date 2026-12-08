#!/usr/bin/env python3
"""Cut free samples from full-book PDFs, and make the store images from the sampled pages only.

Usage: make_samples.py sources.json
  sources.json: {"<book slug>": "/path/full.pdf"}
            or  {"<book slug>": {"pdf": "/path/full.pdf", "pages": "1,12-20"}}
  Keep it OUTSIDE the repo; full books are never committed.

Rule: at most 10 book pages (5 for books of 40 pages or fewer) and never more than 30% of the book;
files under 3 pages get no sample. "pages" picks which ones (default: the first ones).
Output: public/samples, public/covers, public/peek, public/og and the catalogue.
Needs pypdf, Pillow, pdftoppm and the Node package playwright. PW_CHANNEL=chrome uses an installed Chrome."""
import glob, json, os, subprocess, sys, tempfile
from pypdf import PdfReader
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
CATALOG = f'{ROOT}/src/data/catalog.json'
PUBLIC = f'{ROOT}/public'
W = 800
SITE = 'fadil369.github.io/books'
INK = (11, 18, 32)


def parse_pages(spec, n, cap, slug):
    pages = []
    for part in spec.split(','):
        a, _, b = part.strip().partition('-')
        pages.extend(range(int(a), int(b or a) + 1))
    if pages != sorted(set(pages)) or not pages or pages[0] < 1 or pages[-1] > n:
        sys.exit(f'{slug}: page list {spec!r} must be increasing and within 1-{n}')
    if len(pages) > cap:
        sys.exit(f'{slug}: page list {spec!r} has {len(pages)} pages, the limit for this book is {cap}')
    return pages


def resized(im, width):
    return im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)


def trim_band(im):
    """Drop blank pale strips around a dark cover image (some books' first page does not fill the sheet)."""
    grey = im.convert('L')
    w, h = im.size
    if w >= h:  # slide pages keep their own borders
        return im
    if sorted(grey.getpixel(p) for p in ((w // 8, h // 8), (w // 2, h // 2), (w // 8, h * 7 // 8)))[1] > 100:
        return im
    pale = lambda box: grey.crop(box).getextrema()[0] >= 200
    l, t, r, b = 0, 0, w, h
    while b - t > h * 0.8 and pale((l, b - 1, r, b)): b -= 1
    while b - t > h * 0.8 and pale((l, t, r, t + 1)): t += 1
    while r - l > w * 0.8 and pale((r - 1, t, r, b)): r -= 1
    while r - l > w * 0.8 and pale((l, t, l + 1, b)): l += 1
    return im.crop((l, t, r, b))


def ink(im):
    """How much of a page carries something: share of pixels that differ from its paper colour."""
    grey = im.convert('L').resize((200, max(1, round(im.height * 200 / im.width))))
    hist = grey.histogram()
    paper = hist.index(max(hist))
    return sum(n for v, n in enumerate(hist) if abs(v - paper) > 40) / sum(hist)


def peek_pages(pages):
    """Up to three pages after the cover, in order, passing over nearly blank ones when there are others."""
    rest = pages[1:]
    want = min(3, len(rest))
    if not rest:
        return []
    typical = sorted(map(ink, rest))[len(rest) // 2]
    full = [i for i, im in enumerate(rest) if ink(im) >= typical * 0.6]
    chosen = sorted((full + [i for i in range(len(rest)) if i not in full])[:want])
    return [rest[i] for i in chosen]


def drop_images(slug):
    for f in [f'{PUBLIC}/covers/{slug}.jpg', *glob.glob(f'{PUBLIC}/peek/{slug}-[0-9].jpg')]:
        if os.path.exists(f):
            os.remove(f)


def main():
    sources = json.load(open(sys.argv[1]))
    catalog = json.load(open(CATALOG))
    by_slug = {b['slug']: b for b in catalog}
    for d in ('samples', 'covers', 'peek', 'og'):
        os.makedirs(f'{PUBLIC}/{d}', exist_ok=True)
    tmp = tempfile.mkdtemp()

    plan = []
    for slug, spec in sources.items():
        spec = {'pdf': spec} if isinstance(spec, str) else spec
        b = by_slug[slug]
        n = len(PdfReader(spec['pdf']).pages)
        if n < 3:
            drop_images(slug)
            for key in ('preview_url', 'cover_url', 'cover_shape', 'peek'):
                b.pop(key, None)
            if os.path.exists(f'{PUBLIC}/samples/{slug}.pdf'):
                os.remove(f'{PUBLIC}/samples/{slug}.pdf')
            print(f'{slug[:44]:44} no sample ({n} pages)')
            continue
        cap = max(1, min(10 if n > 40 else 5, int(n * 0.3)))
        pages = parse_pages(spec['pages'], n, cap, slug) if spec.get('pages') else list(range(1, cap + 1))
        rasters = []
        for p in pages:
            out = f'{tmp}/{slug}-{p:05d}'
            subprocess.run(['pdftoppm', '-jpeg', '-jpegopt', 'quality=82', '-scale-to-x', str(W), '-scale-to-y', '-1',
                            '-f', str(p), '-l', str(p), '-singlefile', spec['pdf'], out], check=True, stderr=subprocess.DEVNULL)
            rasters.append(Image.open(out + '.jpg').convert('RGB'))
        plan.append(dict(slug=slug, n=n, k=len(pages), pages=pages, rasters=rasters, height=rasters[0].height,
                         language=b.get('language', 'ar'), title_ar=b['title_ar'], title_en=b['title_en'], price=b.get('price_sar', '')))

    if plan:
        books = [{k: v for k, v in p.items() if k != 'rasters'} for p in plan]
        json.dump(dict(width=W, site=SITE, books=books), open(f'{tmp}/spec.json', 'w'))
        subprocess.run(['node', f'{HERE}/render_cards.cjs', f'{tmp}/spec.json', tmp], check=True)
        banner = Image.open(f'{tmp}/banner.png').convert('RGBA')
    band = banner.height + 20 if plan else 0

    for p in plan:
        slug = p['slug']
        # The badge gets its own band above the page, so it never covers the book's content.
        sheets = []
        for im in p['rasters']:
            sheet = Image.new('RGB', (W, im.height + band), INK)
            sheet.paste(banner, ((W - banner.width) // 2, 10), banner)
            sheet.paste(im, (0, band))
            sheets.append(sheet)
        card = Image.open(f'{tmp}/{slug}.card.png').convert('RGB')
        closing = Image.new('RGB', (W, p['height'] + band), INK)
        closing.paste(card, (0, band // 2))
        sheets.append(closing)
        dest = f'{PUBLIC}/samples/{slug}.pdf'
        sheets[0].save(dest, save_all=True, append_images=sheets[1:], quality=70, optimize=True, resolution=110)

        drop_images(slug)
        first = trim_band(p['rasters'][0])
        shape = 'landscape' if first.width > first.height else 'portrait'
        resized(first, 640 if shape == 'landscape' else 480).save(f'{PUBLIC}/covers/{slug}.jpg', quality=78, optimize=True)
        peek = []
        for i, im in enumerate(peek_pages(p['rasters']), 1):
            resized(im, 480 if im.width > im.height else 360).save(f'{PUBLIC}/peek/{slug}-{i}.jpg', quality=70, optimize=True)
            peek.append(f'./peek/{slug}-{i}.jpg')
        by_slug[slug].update(preview_url=f'./samples/{slug}.pdf', cover_url=f'./covers/{slug}.jpg', cover_shape=shape, peek=peek)
        print(f"{slug[:44]:44} {p['k']:>2}/{p['n']:<4} {os.path.getsize(dest) / 1e6:.2f} MB")

    with open(CATALOG, 'w') as f:
        json.dump(catalog, f, ensure_ascii=False, indent=2)
        f.write('\n')
    subprocess.run(['node', f'{HERE}/make_og.cjs'], check=True)


if __name__ == '__main__':
    main()
