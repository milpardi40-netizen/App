#!/usr/bin/env python3
"""Edited historical-reference companion. Never turn old claims into current advice.
The original figures, tables and contacts remain on each linked source image;
these short reading items explain the scope/limitations, not a verbatim edition.
"""
import csv,json,re,hashlib
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
file=ROOT/'reports/russian-travel/travel-guide-units.tsv'
pages={}
for i,row in enumerate(csv.DictReader(file.open(),delimiter='\t'),1):
    p=int(row['printed_page']);topic=row['source_topic_fa']
    # Only the existing reviewed historical commentary, NOT proposed new missions.
    segments=[s.strip(' .؛') for s in re.split(r'[؛]|(?<=[.!؟])\s+',row['review_note_fa']) if s.strip(' .؛')]
    for j,part in enumerate(segments,1):
        pages.setdefault(p,[]).append({'anchor':f'guide-{i}-{j}','sourceRu':'','fa':part+'.','practice':'read','note':f'راهنمای تاریخی · {topic}\nاین توضیح ویرایش آموزشیِ محدودیتِ متن است، نه رونویسی تمام آمار/نشانی‌ها و نه راهنمای تأییدشدهٔ امروز. اصل صفحه از دکمهٔ بالای درس در دسترس است.'})
titles={225:'کشور، تقسیمات و جمعیت',226:'اقتصاد و ساختار سیاسی',227:'فرهنگ، صنعت و نرخ‌های تاریخی',228:'صنعت و معرفی مسکو',229:'حمل‌ونقل و تماس‌های تاریخی',230:'مراکز مذهبی و جهت‌ها',231:'غذا و خرید',232:'مراکز خرید و خدمات ارزی',233:'بانک‌ها و ورود از فرودگاه',234:'حمل‌ونقل شهری',235:'هوا و اقامت',236:'اقامت و فهرست تاریخی هتل‌ها',237:'هتل‌ها و دیدنی‌ها',238:'کرملین و میدان سرخ',239:'باغ‌وحش، تئاتر و موزه‌ها',240:'موزهٔ پلی‌تکنیک؛ پایان کتاب'}
out=[{'printedPage':p,'title':'راهنمای تاریخی: '+titles[p],'rows':rs} for p,rs in sorted(pages.items())]
assert [p['printedPage'] for p in out]==list(range(225,241))
(ROOT/'lib/russianTravel/book/historicalGuide.ts').write_text("// Edited historical companion; linked original facsimiles retain full source details.\nimport type {BookPage} from './types';\nexport const BOOK_HISTORICAL_GUIDE:readonly BookPage[]="+json.dumps(out,ensure_ascii=False,indent=1)+';\n')
print('Historical companion:',len(out),'pages,',sum(len(p['rows']) for p in out),'single-claim reading items; not current travel advice')
