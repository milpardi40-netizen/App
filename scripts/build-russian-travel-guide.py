#!/usr/bin/env python3
"""Source-first historical reading edition with separately labelled review notes.
Never turn quoted old claims into current advice or fabricate Russian translations.
"""
import csv,json,re,hashlib
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
file=ROOT/'reports/russian-travel/travel-guide-units.tsv'
pages={}
source=ROOT/'lib/russianTravel/book/historicalSource.fa.txt'
page=None
spans={227:'اگرچه صنایع',228:'از دیگر وسایل',230:'تا چند سال',231:'از جمله بازارچه',232:'شما قبل',233:'اما اگر',237:'بزرگ‌ترین کلیسای'}
for line in source.read_text().splitlines():
    if not line or line.startswith('#'):continue
    if line.startswith('§'):
        page=int(line[1:]);pages[page]=[];continue
    assert page is not None
    anchor=f'historical-source-{page}-{len(pages[page])+1}'
    note='نقل تاریخی از متن فارسی کتاب؛ نه راهنمای تأییدشدهٔ امروز. آمار، نرخ، نام/نشانی، تلفن، ساعت، ادعای حقوقی و داوری فرهنگی، عیناً به زمان و دیدگاه منبع تعلق دارند و روزآمد نشده‌اند. برای سفر امروز از این اطلاعات استفاده نکنید؛ اصل صفحه در دسترس است.'
    if line.startswith(spans.get(page,'UNUSED')):note+=f' این جمله از صفحهٔ {page} آغاز و در صفحهٔ {page+1} کامل می‌شود.'
    if page==225 and 'مذهب رسمی' in line:note+=' ادعای «مذهب رسمی» متن نادرست/گمراه‌کننده است؛ دین رایج با دین رسمی یکی نیست.'
    if page in [232,233,234,235,236]:note+=' رویهٔ بانکی، مسیر/کرایه، آب‌وهوا، نرخ اقامت و مهلت ثبت ورودِ این متن برای برنامه‌ریزی یا اقدام امروز قابل اتکا نیست.'
    pages[page].append({'anchor':anchor,'sourceRu':'','fa':'متن تاریخی کتاب: «'+line+'»','practice':'read','note':note})
source_count=sum(map(len,pages.values()))
for i,row in enumerate(csv.DictReader(file.open(),delimiter='\t'),1):
    p=int(row['printed_page']);topic=row['source_topic_fa']
    # Only the existing reviewed historical commentary, NOT proposed new missions.
    segments=[s.strip(' .؛') for s in re.split(r'[؛]|(?<=[.!؟])\s+',row['review_note_fa']) if s.strip(' .؛')]
    for j,part in enumerate(segments,1):
        pages.setdefault(p,[]).append({'anchor':f'guide-{i}-{j}','sourceRu':'','fa':part+'.','practice':'read','note':f'راهنمای تاریخی · {topic}\nیادداشت ویراستاری دربارهٔ متن تاریخی است، نه راهنمای تأییدشدهٔ امروز. اصل صفحه از دکمهٔ بالای درس در دسترس است.'})
titles={225:'کشور، تقسیمات و جمعیت',226:'اقتصاد و ساختار سیاسی',227:'فرهنگ، صنعت و نرخ‌های تاریخی',228:'صنعت و معرفی مسکو',229:'حمل‌ونقل و تماس‌های تاریخی',230:'مراکز مذهبی و جهت‌ها',231:'غذا و خرید',232:'مراکز خرید و خدمات ارزی',233:'بانک‌ها و ورود از فرودگاه',234:'حمل‌ونقل شهری',235:'هوا و اقامت',236:'اقامت و فهرست تاریخی هتل‌ها',237:'هتل‌ها و دیدنی‌ها',238:'کرملین و میدان سرخ',239:'باغ‌وحش، تئاتر و موزه‌ها',240:'موزهٔ پلی‌تکنیک؛ پایان کتاب'}
out=[{'printedPage':p,'title':'راهنمای تاریخی: '+titles[p],'rows':rs} for p,rs in sorted(pages.items())]
assert [p['printedPage'] for p in out]==list(range(225,241))
(ROOT/'lib/russianTravel/book/historicalGuide.ts').write_text("// Historical source readings followed by separately labelled editorial notes. Not current advice.\nimport type {BookPage} from './types';\nexport const BOOK_HISTORICAL_GUIDE:readonly BookPage[]="+json.dumps(out,ensure_ascii=False,indent=1)+';\n')
print('Historical companion:',len(out),'pages,',sum(len(p['rows']) for p in out),'single-claim reading items; not current travel advice')

audit={'sourceSha256':hashlib.sha256(source.read_bytes()).hexdigest(),'sourcePath':str(source.relative_to(ROOT)),'pages':len(out),'sourceReadingItems':source_count,'editorialCommentaryItems':sum(len(p['rows']) for p in out)-source_count,'method':'All sixteen local source images visually consulted; source-fa statements, tables, lists and contacts retained in order, spelling/spacing normalized, cross-page sentence joins disclosed. Editorial warnings separate. Not a diplomatic transcription or current travel advice.','crossPageSentenceJoins':list(spans),'physicalDeviceVerified':False}
(ROOT/'reports/russian-travel/historical-materialization.json').write_text(json.dumps(audit,ensure_ascii=False,indent=2)+'\n')
print(audit)
