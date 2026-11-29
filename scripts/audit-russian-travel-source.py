#!/usr/bin/env python3
"""Inventory an externally supplied scanned book; never ship its OCR in the app.

Usage: python scripts/audit-russian-travel-source.py [local-cache-directory]
The PDF, rendered pages and Tesseract rus+fas JSON stay in ignored .cache/.
This inventory is NOT a sentence-level linguistic approval or a completeness
certificate for the printed edition. OCR confidence is an engine score only.
"""
import hashlib
import importlib.util
import json
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / '.cache/book-review'
OUT = ROOT / 'reports/russian-travel'

# Section boundaries cross-checked with the supplied TOC and extracted headings.
# Printed folios were checked in image strips. Printed 139 (PDF 136) was later
# confirmed in the full-page chapter-five scan; 140 (PDF 137) remains inferred.
SECTIONS = [
    ('cover', 'جلد', 1, 1),
    ('contents', 'فهرست', 2, 7),
    ('alphabet', 'الفبا', 8, 9),
    ('basic-phrases', 'عبارت‌های آغازین', 10, 11),
    ('pronunciation', 'تلفظ و مقدمهٔ واژگان تصویری', 12, 15),
    ('chapter-01', 'واژه‌ها و عبارت‌های کاربردی', 16, 29),
    ('chapter-02', 'ورود و اقامت', 30, 47),
    ('chapter-03', 'غذا و رستوران', 48, 67),
    ('chapter-04', 'حمل‌ونقل، گردش و معاشرت', 68, 101),
    ('chapter-05', 'خرید و خدمات', 102, 139),
    ('chapter-06', 'بانک، پست و تلفن', 140, 149),
    ('chapter-07', 'پزشک و سلامت', 150, 165),
    ('chapter-08', 'مرجع عمومی و اضطرار', 166, 185),
    ('chapter-09', 'دستور زبان', 186, 193),
    ('chapter-10', 'واژه‌نامه', 194, 220),
    ('travel-guide', 'راهنمای سفر', 221, 236),
]
VISUAL_CONTENT_PAGES = sorted(set(range(16, 31)) | {
    8, 35, 39, 62, 69, 116, 119, 140, 152, 159, 180, 182,
    186, 187, 220, 221, 232, 236,
})


def printed_page(n):
    if n == 1:
        return None
    if n <= 7:
        return n + 1
    if n <= 220:
        return n + 3
    return n + 4


def load_source():
    pdf = SOURCE / 'RUSSIAN-IN-TRAVEL.pdf'
    if not pdf.is_file():
        raise SystemExit('Missing local source PDF; do not fetch or publish it automatically.')
    digest = hashlib.sha256(pdf.read_bytes()).hexdigest()
    expected = '63460b959f43041a689ec26d53f1c2fac61133cfd60fd09c1725621657eb9d4f'
    if digest != expected:
        raise SystemExit('Source has changed: recheck pagination before generating this inventory.')
    records = []
    for n in range(1, 237):
        data = json.loads((SOURCE / 'ocr-text' / f'{n:03}.json').read_text())
        if data.get('pdf_page') != n or not data.get('text', '').strip():
            raise SystemExit(f'Missing/mismatched OCR for page {n}')
        section = next(s for s in SECTIONS if s[2] <= n <= s[3])
        records.append({
            'pdf_page': n,
            'printed_page': printed_page(n),
            'folio_evidence': 'cover' if n == 1 else (
                'inferred_between_neighbours' if n == 137 else (
                    'visual_full_page' if n == 136 or n >= 186 else 'visual_number_strip')),
            'section': section[0],
            'ocr_extracted': True,
            'ocr_chars': len(data['text']),
            'ocr_engine_confidence': data['confidence'],
            'ocr_low_confidence_flag': data['confidence'] < 65,
            'visual_content_spot_check': n in VISUAL_CONTENT_PAGES,
            'sentence_level_review': 'pending',
            'translation_approved': False,
            'pronunciation_approved': False,
            'ready_for_lessons': False,
            'requires_current_source_check': n >= 221,
        })
    return pdf, digest, records


def attach_desk_reviews(records, digest):
    # Read validated manual TSVs, not possibly stale generated JSON.
    spec = importlib.util.spec_from_file_location('travel_review', ROOT / 'scripts/verify-russian-travel-review.py')
    review = importlib.util.module_from_spec(spec)
    previous_bytecode_setting = sys.dont_write_bytecode
    try:
        sys.dont_write_bytecode = True
        spec.loader.exec_module(review)
    finally:
        sys.dont_write_bytecode = previous_bytecode_setting
    if review.SOURCE_SHA256 != digest:
        raise ValueError('Desk review refers to a different source.')
    evidence = {}
    for chapter in review.CHAPTERS:
        rows = review.load_review(chapter)
        counts = Counter(int(row['printed_page']) - 3 for row in rows)
        unresolved = Counter(int(row['printed_page']) - 3 for row in rows
                             if row['decision'] == 'needs_source_check')
        for page, count in counts.items():
            if page in evidence:
                raise ValueError('Overlapping desk review pages.')
            evidence[page] = {
                'stage': 'first_pass_recorded_not_final',
                'record_count': count,
                'unresolved_source_records': unresolved[page],
                'artifact': f'reports/russian-travel/chapter-{chapter:02}-units.tsv',
            }
            limitation = review.CHAPTERS[chapter].get('limited_pages', {}).get(page + 3)
            if limitation:
                evidence[page]['stage'] = 'limited_scope_first_pass_not_final'
                evidence[page]['limitation_fa'] = limitation
    guide_rows = review.load_guide()
    for page, count in Counter(int(row['printed_page']) - 4 for row in guide_rows).items():
        if page in evidence:
            raise ValueError('Guide overlaps chapter evidence.')
        evidence[page] = {
            'stage': 'visual_claim_first_pass_recorded_not_final',
            'record_count': count,
            'unresolved_source_records': 0,
            'artifact': 'reports/russian-travel/travel-guide-units.tsv',
            'scope': 'grouped Persian topics/claims, not verified current travel advice',
        }
    preliminary = review.load_preliminary()
    for page, count in Counter(int(r['pdf_page']) for r in preliminary).items():
        evidence[page] = {
            'stage': 'preliminary_scoped_first_pass_not_final',
            'record_count': count,
            'scope': 'Separate metadata/index/alphabet/phonetic/phrase/illustration observations, not body vocabulary count',
            'artifact': 'reports/russian-travel/preliminary-units.tsv',
        }
    holds = review.load_holds()
    held_pages = {int(row['printed_page']) - (4 if row['chapter'] == 'travel-guide' else 3)
                  for row in holds}
    for record in records:
        page = record['pdf_page']
        record['text_desk_review'] = evidence.get(page, {'stage': 'pending', 'record_count': 0})
        record['requires_current_source_check'] |= page in held_pages
    return sum(p >= 16 for p in evidence), sum(e['record_count'] for p, e in evidence.items() if p >= 16)


def main():
    pdf, digest, records = load_source()
    desk_pages, desk_records = attach_desk_reviews(records, digest)
    OUT.mkdir(parents=True, exist_ok=True)
    summary = {
        'status': 'structural_inventory_complete_linguistic_review_incomplete',
        'source': {'name': pdf.name, 'sha256': digest, 'bytes': pdf.stat().st_size,
                   'pdf_pages': 236, 'raw_source_committed': False},
        'method': 'Tesseract.js 6, tessdata_fast rus+fas; full-page raster at 1.7x; folio strips visually inspected',
        'counts': {
            'ocr_pages': len(records),
            'ocr_chars': sum(r['ocr_chars'] for r in records),
            'ocr_low_confidence_pages': sum(r['ocr_low_confidence_flag'] for r in records),
            'visual_content_spot_check_pages': len(VISUAL_CONTENT_PAGES),
            'text_desk_review_first_pass_pages': desk_pages,
            'text_desk_review_records': desk_records,
            'chapter_language_review_records': sum(r['text_desk_review']['record_count']
                                                   for r in records if 16 <= r['pdf_page'] <= 220),
            'guide_claim_review_records': sum(r['text_desk_review']['record_count']
                                              for r in records if r['pdf_page'] >= 221),
            'preliminary_observation_records': sum(r['text_desk_review']['record_count'] for r in records if r['pdf_page'] <= 15),
            'preliminary_pages_without_recorded_review': sum(
                r['text_desk_review']['stage'] == 'pending' for r in records if r['pdf_page'] <= 15),
            'limited_scope_pages_included': sum('limitation_fa' in r['text_desk_review'] for r in records),
            'sentence_level_review_complete_pages': 0,
            'lesson_ready_pages': 0,
        },
        'absent_printed_folios': [9, 10, 224],
        'missing_folio_note': 'Not present between neighbouring folios. May be omitted or blank; do not invent their contents. Preliminary imprint pages are also not established.',
        'sections': [{'id': a, 'title_fa': b, 'pdf_start': c, 'pdf_end': d,
                      'printed_start': printed_page(c), 'printed_end': printed_page(d)}
                     for a, b, c, d in SECTIONS],
        'pages': records,
    }
    (OUT / 'source-inventory.json').write_text(
        json.dumps(summary, ensure_ascii=False, indent=2) + '\n')
    lines = [
        '# دفتر پیگیری صفحه‌های «روسی در سفر»', '',
        'این دفتر، پوشش پردازش و وضعیت بررسی را نشان می‌دهد؛ تأیید صحت متن نیست.',
        'ستون «بازبینی متنی نخست» تعداد رکوردهای روسی و معنی/کاربرد فارسیِ فصل‌ها و، جداگانه در راهنمای سفر، موضوع/ادعای فارسیِ ثبت‌شده در TSV را نشان می‌دهد؛ این تأیید نهایی زبان، آوانویسی، صوت یا اطلاعات روز نیست.',
        '۱۵ صفحهٔ آغازین در TSV جدا با ۴۶ مشاهدهٔ نوع‌دارِ جلد/فهرست/الفبا/عبارت/آوا/تصویر ثبت شده‌اند؛ این رکوردها با ۲۶۱۴ رکورد بدنه جمع واژگانی نمی‌شوند. همهٔ ۲۳۶ صفحهٔ موجود سابقهٔ نخستِ دامنه‌دار دارند، نه تأیید نهایی.',
        'ستون «نمونهٔ تصویر» سابقهٔ تطبیق نمونه‌ای است و با بازبینی متنی نخست همپوشانی دارد؛ این دو شمارش را جمع نکنید.',
        'امتیاز OCR احتمال صحت ترجمه نیست. صفحات کم‌امتیاز معمولاً شامل تصویر، نقشه یا چند زبان‌اند.', '',
        '| صفحه PDF | صفحه چاپی | بخش | OCR | نمونهٔ تصویر | بازبینی متنی نخست | تأیید نهایی زبانی |',
        '| ---: | ---: | --- | ---: | --- | --- | --- |',
    ]
    names = {s[0]: s[1] for s in SECTIONS}
    for r in records:
        label = str(r['printed_page']) if r['printed_page'] else 'جلد'
        if r['folio_evidence'] == 'inferred_between_neighbours':
            label += ' (استنباطی)'
        desk = r['text_desk_review']
        desk_label = f"{desk['record_count']} رکورد" if desk['record_count'] else 'در انتظار'
        if r['pdf_page'] <= 15:
            desk_label += ' مشاهدهٔ آغازین (جدا از بدنه)'
        if desk.get('limitation_fa'):
            desk_label += '؛ فقط موضوع و برچسب‌های نمونه، نه همهٔ نام‌ها/مرزها'
        if desk.get('unresolved_source_records'):
            desk_label += '؛ ابهام منبع باز'
        lines.append(f"| {r['pdf_page']} | {label} | {names[r['section']]} | {r['ocr_engine_confidence']} | {'نمونه‌ای' if r['visual_content_spot_check'] else '—'} | {desk_label} | در انتظار |")
    (OUT / 'PAGE-LEDGER.fa.md').write_text('\n'.join(lines) + '\n')
    # Coverage is not verification: fail rather than silently skipping a page.
    assert [r['pdf_page'] for r in records] == list(range(1, 237))
    assert len({r['pdf_page'] for r in records}) == 236
    assert all(sum(c <= r['pdf_page'] <= d for _, _, c, d in SECTIONS) == 1 for r in records)
    assert sum(d - c + 1 for _, _, c, d in SECTIONS) == 236
    assert all(not r['ready_for_lessons'] for r in records)
    print(json.dumps(summary['counts'], ensure_ascii=False))
    print('PASS: 236 distinct source pages, no gaps/overlapping sections, no false lesson approvals.')


if __name__ == '__main__':
    main()
