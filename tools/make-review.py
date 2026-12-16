# Builds review/index.html: every transcribed verse next to its scanned book page, uncertain ones first,
# so a reader can check the transcription against the print.
#
# Usage:  python tools/make-review.py            (needs PyMuPDF: pip install pymupdf)
# Output: review/index.html + review/pages/pNNN.jpg   — LOCAL USE ONLY: the page images are scans of the
#         copyrighted 1998 edition and must not be published with the app.
import html
import json
import os
import sys

import fitz  # PyMuPDF

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
PDF = os.path.join(ROOT, 'கணக்கதிகாரம்.pdf')
DATA = os.path.join(ROOT, 'app', 'data')
OUT = os.path.join(ROOT, 'review')
PAGES = os.path.join(OUT, 'pages')
OFFSET = 17  # pdf page = printed page + 17


def load(name):
    path = os.path.join(DATA, name)
    if not os.path.exists(path):
        return None
    with open(path, encoding='utf-8') as f:
        return json.load(f)


def collect():
    """Return a list of {file, id, title, verse, confidence, pdf_pages, notes}."""
    items = []

    def add(file, rec, kind):
        verse = rec.get('verse')
        # puzzles store the manuscript passage in two parts (question, then the manuscript's answer)
        # (for a few puzzles the whole passage is the manuscript's solution rule, so the question part is empty)
        if rec.get('verseAnswer'):
            verse = ((verse or '') + '\n' + rec['verseAnswer']).strip()
        src = rec.get('source') or {}
        page = src.get('pdfPage') or (src.get('printedPage') + OFFSET if src.get('printedPage') else None)
        if not verse or not page:
            return
        items.append({'file': file, 'id': rec['id'], 'kind': kind, 'title': rec.get('titleTa', ''),
                      'verse': verse, 'confidence': rec.get('verseConfidence') or 'high',
                      'pdf_pages': [int(page)], 'notes': rec.get('notes') or ''})

    for rec in load('methods.json') or []:
        add('methods.json', rec, 'கணக்கு முறை')
    for rec in (load('land.json') or {}).get('methods', []):
        add('land.json', rec, 'நிலம்')
    for name in sorted(os.listdir(DATA)):
        if name.startswith('puzzles_') and name.endswith('.json'):
            for rec in load(name) or []:
                add(name, rec, 'புதிர்')

    units = load('units.json') or {}

    def pdf_pages(obj):
        """All pdf page numbers recorded anywhere inside obj that lie in the verse section of the book."""
        found = set()

        def walk(o):
            if isinstance(o, dict):
                for k, v in o.items():
                    if k == 'pdf' and isinstance(v, list):
                        found.update(int(x) for x in v if isinstance(x, (int, float)))
                    else:
                        walk(v)
            elif isinstance(o, list):
                for v in o:
                    walk(v)
        walk(obj)
        return sorted(p for p in found if 124 <= p <= 186)  # printed pp. 107-169: பாயிரம் + பொது செய்திகள்

    def unit_verses(owner_id, title, verses, pages):
        pdf = pages if isinstance(pages, list) else pdf_pages(pages)
        for v in verses:
            if isinstance(v, dict) and v.get('text') and pdf:
                items.append({'file': 'units.json', 'id': f"{owner_id} / செய்யுள் {v.get('verse', '?')}", 'kind': 'அளவை',
                              'title': title, 'verse': v['text'], 'confidence': v.get('confidence') or 'high',
                              'pdf_pages': pdf, 'notes': v.get('note') or ''})

    for s in units.get('measures', []):
        unit_verses(s['systemId'], s.get('nameTa', ''), s.get('verses') or [], pdf_pages(s))
        for sub in s.get('smallUnitSystems') or []:
            if sub.get('verse'):
                unit_verses(sub.get('systemId', s['systemId']), s.get('nameTa', ''), [sub['verse']], sub.get('pages'))
    for s in units.get('fractionSystems', []):
        vs = s.get('verses') or ([s['verse']] if s.get('verse') else [])
        unit_verses(s['systemId'], s.get('nameTa', ''), vs, s.get('sourcePages'))

    # quotations on the வரலாறு screen that were read from this book
    def history_quote(file, ident, title, text, src, confidence, notes=''):
        page = (src or {}).get('pdfPage') or ((src or {}).get('printedPage') or 0) + OFFSET
        if text and page > OFFSET:
            items.append({'file': file, 'id': ident, 'kind': 'வரலாறு', 'title': title, 'verse': text,
                          'confidence': confidence or 'high', 'pdf_pages': [int(page)], 'notes': notes or ''})

    for rec in load('history_evidence.json') or []:
        q = rec.get('quote') or {}
        history_quote('history_evidence.json', rec['id'], rec.get('titleTa', ''), q.get('text'), rec.get('source'),
                      rec.get('confidence'), rec.get('notes'))
    author = (load('history_manuscripts.json') or {}).get('author') or {}
    self_ref = author.get('selfReferenceVerse') or {}
    history_quote('history_manuscripts.json', 'author.selfReferenceVerse', author.get('nameTa', ''), self_ref.get('text'),
                  author.get('source'), 'medium')
    # the second verse naming the author is printed on the page after the first
    self_ref2 = author.get('selfReferenceVerse2') or {}
    first_page = (author.get('source') or {}).get('printedPage')
    if first_page:
        history_quote('history_manuscripts.json', 'author.selfReferenceVerse2', author.get('nameTa', ''), self_ref2.get('text'),
                      {'printedPage': first_page + 1}, 'medium')
    return items


def render(pages):
    os.makedirs(PAGES, exist_ok=True)
    doc = fitz.open(PDF)
    made = 0
    for p in sorted(pages):
        out = os.path.join(PAGES, f'p{p:03d}.jpg')
        if os.path.exists(out) or not (1 <= p <= doc.page_count):
            continue
        pix = doc[p - 1].get_pixmap(matrix=fitz.Matrix(1.7, 1.7), colorspace=fitz.csGRAY)
        pix.save(out, jpg_quality=72)
        made += 1
    return made


CSS = """
body{font-family:"Noto Sans Tamil","Nirmala UI",Latha,sans-serif;margin:0;background:#f6f1e7;color:#2b1d12;line-height:1.6}
header{position:sticky;top:0;background:#9c2f1c;color:#fff;padding:10px 16px;z-index:2;display:flex;gap:12px;align-items:center;flex-wrap:wrap}
header h1{font-size:1.1rem;margin:0;flex:1}
header label{font-size:.9rem}
.item{display:grid;grid-template-columns:minmax(280px,1fr) minmax(320px,1.2fr);gap:16px;padding:16px;border-bottom:2px solid #e3d6bf}
@media(max-width:800px){.item{grid-template-columns:1fr}}
.meta{font-size:.85rem;color:#6d5b49}
.badge{display:inline-block;border-radius:99px;padding:0 9px;font-size:.78rem;font-weight:700;color:#fff;background:#2f7d4a}
.badge.medium{background:#b97a0a}.badge.low{background:#b3261e}
textarea{width:100%;min-height:170px;font:inherit;font-size:1.05rem;line-height:1.9;padding:10px;border:1.5px solid #d9c9ad;border-radius:8px;background:#fffdf8;box-sizing:border-box}
button{font:inherit;padding:5px 12px;border-radius:8px;border:1.5px solid #9c2f1c;background:#fff;color:#9c2f1c;cursor:pointer;margin:6px 6px 0 0}
img{max-width:100%;border:1px solid #d9c9ad;background:#fff}
.notes{font-size:.82rem;color:#6d5b49;margin-top:6px}
body.only-uncertain .item.high{display:none}
.done{opacity:.45}
"""

JS = """
const key = 'kk-review-done';
const done = JSON.parse(localStorage.getItem(key) || '{}');
document.querySelectorAll('.item').forEach((el) => {
  const id = el.dataset.id, ta = el.querySelector('textarea'), orig = ta.value;
  if (done[id]) el.classList.add('done');
  el.querySelector('.copy').onclick = async () => {
    await navigator.clipboard.writeText(JSON.stringify(ta.value));
    el.querySelector('.msg').textContent = ta.value === orig ? 'மாற்றமில்லை — நகலெடுக்கப்பட்டது' : 'திருத்திய வடிவம் நகலெடுக்கப்பட்டது; தரவுக் கோப்பில் "verse" மதிப்பாக ஒட்டுக';
  };
  el.querySelector('.ok').onclick = () => { done[id] = !done[id]; localStorage.setItem(key, JSON.stringify(done)); el.classList.toggle('done', !!done[id]); count(); };
});
function count() {
  const all = document.querySelectorAll('.item').length, d = document.querySelectorAll('.item.done').length;
  document.getElementById('count').textContent = d + ' / ' + all + ' சரிபார்த்தவை';
}
document.getElementById('unc').onchange = (e) => document.body.classList.toggle('only-uncertain', e.target.checked);
count();
"""


def build(items):
    order = {'low': 0, 'medium': 1, 'high': 2}
    items.sort(key=lambda it: (order.get(it['confidence'], 2), it['pdf_pages'][0], it['id']))
    parts = []
    for it in items:
        e = html.escape
        imgs = ''.join(
            f'<p class="meta">PDF பக். {p} · அச்சுப் பக். {p - OFFSET}</p><img loading="lazy" src="pages/p{p:03d}.jpg" alt="பக்கம் {p - OFFSET}">'
            for p in it['pdf_pages'])
        parts.append(f"""
<section class="item {e(it['confidence'])}" data-id="{e(it['file'] + ':' + it['id'])}">
  <div>
    <span class="badge {e(it['confidence'])}">{e(it['confidence'])}</span>
    <strong>{e(it['title'])}</strong>
    <p class="meta">{e(it['kind'])} · app/data/{e(it['file'])} · id: <code>{e(it['id'])}</code></p>
    <textarea spellcheck="false">{e(it['verse'])}</textarea>
    <button class="copy">திருத்தத்தை நகலெடு (JSON)</button><button class="ok">சரிபார்த்தேன் ✓</button>
    <span class="msg meta"></span>
    {f'<p class="notes">{e(it["notes"])}</p>' if it['notes'] else ''}
  </div>
  <div>{imgs}</div>
</section>""")
    counts = {c: sum(1 for it in items if it['confidence'] == c) for c in ('low', 'medium', 'high')}
    page = f"""<!DOCTYPE html>
<html lang="ta"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>செய்யுள் சரிபார்ப்பு — கணக்கதிகாரம்</title><style>{CSS}</style></head>
<body><header><h1>செய்யுள் சரிபார்ப்பு ({len(items)} செய்யுள்கள்: உறுதியற்றவை {counts['low'] + counts['medium']})</h1>
<label><input type="checkbox" id="unc"> உறுதியற்றவை மட்டும்</label><span id="count"></span></header>
{''.join(parts)}
<script>{JS}</script></body></html>"""
    with open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8', newline='\n') as f:
        f.write(page)
    return counts


if __name__ == '__main__':
    if not os.path.exists(PDF):
        sys.exit('PDF not found: ' + PDF)
    os.makedirs(OUT, exist_ok=True)
    found = collect()
    new = render({p for it in found for p in it['pdf_pages']})
    c = build(found)
    print(f'{len(found)} verses (low {c["low"]}, medium {c["medium"]}, high {c["high"]}); rendered {new} new page images')
