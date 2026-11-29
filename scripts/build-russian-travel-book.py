#!/usr/bin/env python3
"""Materialize SOURCE labels, not proposed mission/example sentences.
Every non-bijective grouping and every changed teaching form needs an explicit
editorial decision. Reviewed TSVs remain audit inputs, never runtime content.
"""
import csv, hashlib, json, re
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
BASE=ROOT/'lib/russianTravel/book'
def clean(s):
    s=re.sub(r'\\u([0-9a-fA-F]{4})',lambda m:chr(int(m[1],16)),s)
    return re.sub(r'\s+',' ',s).strip()
def expand(s):
    s=s.strip()
    # Inflected speaker alternatives are zipped, not a Cartesian product.
    if re.search(r'\([^()]*\)',s):
        alts=[s,s]
        for k in range(2):
            def sub(m):
                word,option=m[1],m[2].strip().lstrip('-')
                if option in ['а','ла','те']:return word+(option if k else '')
                if option=='ая':return (word[:-2]+'ая') if k else word
                if option in ['должна','голодна','одна','больна','родилась','замужем','иранка','согласна','неё','её','ней','тебя','ей','она','супругой','супругом','студент','внутренний']:return option if k else word
                raise ValueError('Unresolved parenthetical '+m[0])
            alts[k]=re.sub(r'([А-Яа-яЁё]+)\s*\(([^()]*)\)',sub,alts[k])
        if any('(' in a or ')' in a for a in alts):raise ValueError('Nested/optional parentheses '+s)
        return list(dict.fromkeys(alts))
    return [s]
def main():
    edits=json.loads((BASE/'editorialDecisions.json').read_text())
    pages={};issues=[];audit=[];inputs=[]
    for chapter in range(3,11):
        file=ROOT/f'reports/russian-travel/chapter-{chapter:02d}-units.tsv'
        inputs.append({'path':str(file.relative_to(ROOT)),'sha256':hashlib.sha256(file.read_bytes()).hexdigest()})
        for ordinal,raw in enumerate(csv.DictReader(file.open(),delimiter='\t'),1):
            key=f'c{chapter}-{ordinal}';src=clean(raw['source_label_ru']);meaning=clean(raw['meaning_fa']);edit=edits.get(key,{})
            page=int(raw['printed_page']);original_note=clean(raw['note_fa'])
            # Only linguistic information belongs in a teaching note, not audit scheduling,
            # publication permissions, invented mission suggestions or future-work prose.
            note=edit.get('note','؛ '.join(x.strip(' ؛.') for x in re.split('[؛;]',original_note) if not any(w in x for w in ['تصویر','مجوز','اپ','بعداً','جدا آموزش','تألیفی','بازنشر','ورود','انتقال','مأموریت','منبع جدید','کپی','قالب به جمله','در هسته','درس مستقل','برش','کنترل','بازبینی','بازخوانی','مکمل','بعد از منبع','مأمور','ثبت شد','اصلاح حدسی','تأیید نهایی'])))
            if not re.search('[А-Яа-яЁё]',src) or re.search('[\u0600-\u06ff]',src) or edit.get('read'):
                row={'anchor':key,'sourceRu':src,'fa':edit.get('fa',meaning),'practice':'read'}
                if note:row['note']=note
                if edit.get('correction'):row['correction']=edit['correction']
                pages.setdefault(page,[]).append(row);audit.append({'id':key,'page':page,'source':src,'decision':'read','editorialOverride':bool(edit)});continue
            try:
                if 'items' in edit:
                    items=edit['items']
                else:
                    if edit.get('useProposed'):raise ValueError('Proposed audit examples are not source content')
                    text=edit.get('ru',src)
                    parts=[p.strip() for p in text.split('/')]
                    fas=edit.get('meanings') or ([edit.get('fa',meaning)] if len(parts)==1 else [p.strip() for p in meaning.split('/')])
                    if len(parts)!=len(fas):raise ValueError(f'{len(parts)} Russian / {len(fas)} Persian parts')
                    items=[]
                    for part,fa in zip(parts,fas):
                        if not part:raise ValueError('Empty Russian item')
                        for expanded in expand(part):
                            simple=re.fullmatch(r'[А-Яа-яЁё]+(?:,\s*[А-Яа-яЁё]+)+',expanded)
                            for form in expanded.split(',') if simple else [expanded]:items.append([form.strip(),fa])
                row={'anchor':key,'sourceRu':src,'fa':edit.get('fa',meaning)}
                normalized=[]
                for ru,fa in items:
                    ru=clean(ru);fa=clean(fa)
                    if not ru or not fa:raise ValueError('Empty item/translation')
                    if '/' in ru or '(' in ru or ')' in ru:raise ValueError('Unresolved speech notation '+ru)
                    normalized.append([ru,fa])
                if len(normalized)!=1 or normalized[0]!=[src,row['fa']]:row['variants']=normalized
                if edit.get('listen'):row['practice']='listen'
                if note:row['note']=note
                if edit.get('correction'):row['correction']=edit['correction']
                pages.setdefault(page,[]).append(row)
                audit.append({'id':key,'page':page,'source':src,'decision':'corrected' if edit.get('correction') else 'source-split' if row.get('variants') else 'retained','items':len(normalized),'editorialOverride':bool(edit)})
            except ValueError as e:issues.append({'id':key,'page':page,'source':src,'meaning':meaning,'reason':str(e)})
    (ROOT/'.cache/book-review').mkdir(parents=True,exist_ok=True)
    (ROOT/'.cache/book-review/materialization-issues.json').write_text(json.dumps(issues,ensure_ascii=False,indent=2)+'\n')
    if issues:
        print(json.dumps(issues,ensure_ascii=False,indent=2));raise SystemExit(f'{len(issues)} unresolved units; no teaching output written')
    titles=edits.get('_titles',{})
    out=[{'printedPage':page,'title':titles.get(str(page),('واژه‌نامهٔ روسی–فارسی' if page>=197 else clean(next((r['fa'] for r in rows if r['fa']),''))[:65])),'rows':rows} for page,rows in sorted(pages.items())]
    (BASE/'remainingChapters.ts').write_text("// Materialized source-first content; regenerate with scripts/build-russian-travel-book.py.\nimport type {BookPage} from './types';\nexport const BOOK_REMAINING_CHAPTERS:readonly BookPage[]="+json.dumps(out,ensure_ascii=False,indent=1)+';\n')
    (ROOT/'reports/russian-travel/book-materialization.json').write_text(json.dumps({'method':'source-first; explicit editorial mappings; proposed audit examples excluded','inputs':inputs,'pages':len(out),'rows':len(audit),'items':sum(x.get('items',1) for x in audit),'unresolved':issues,'units':audit},ensure_ascii=False,indent=2)+'\n')
    print(f'Materialized {len(out)} source pages, {len(audit)} rows')
if __name__=='__main__':main()
