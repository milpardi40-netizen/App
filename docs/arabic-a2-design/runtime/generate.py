"""Deterministic offline Emirati A2 compiler; stable IDs, units and check skills come from the frozen inventory."""
import json, re
from pathlib import Path
from authoring import LESSONS
from supplement import GLOSS, NOTES
from extra import EXTRA
from passages import EXTENDED

HERE = Path(__file__).parent
ROOT = HERE.parents[2]
B = json.loads((ROOT / 'scripts/fixtures/arabic-a2-before.json').read_text())
SENTENCE_PATTERNS = json.loads((HERE / 'sentence-patterns.json').read_text(encoding='utf-8'))
strip = lambda s: re.sub('[\u064b-\u065f\u0670ـ]', '', s)
words = lambda s: re.findall('[ء-ي]+', strip(s))
ids = {l['number']: l['id'] for l in LESSONS}
titles = {l['number']: l['title'] for l in LESSONS}

CONTENT = {}
SKILLS = {}
PRODUCTION = {}
CHANGED = {}
INTRO = {}
PLANS = []
taught = {w for s in B['taughtBefore']['preA1'] for w in words(s)}
taught.update(w for s in B['taughtBefore']['a1'] for w in words(s))

for index, p in enumerate(LESSONS):
    assert len(p['rows']) == 8
    # Audit item 7: the two skill messages are the only place a level can grow text without
    # touching the eight authored rows, so each lesson carries a longer authored version.
    if p['id'] in EXTENDED:
        p = {**p, **EXTENDED[p['id']]}
    old = next(l for l in B['lessons'] if l['id'] == p['id'])
    assert len(old['sentenceIds']) == 8
    rows = []
    for (ar, fa, pron, word, meaning), sid in zip(p['rows'], p['sentenceIds']):
        assert word in ar and re.search('[\u064b-\u0652]', ar), (p['id'], ar, word)
        assert not re.search('[ء-ي]', pron), (p['id'], pron)
        rows.append(dict(id=sid, ar=ar, arPlain=strip(ar), fa=fa, pronunciation=pron,
                         pattern=SENTENCE_PATTERNS[sid],
                         vocabulary=[dict(word=word, meaning=meaning, core=True)]))
        taught.update(words(ar))
    assert len({strip(s['ar']) for s in rows}) == 8, p['id']
    assert len({s['fa'] for s in rows}) == 8, p['id']

    intro = {}

    def base(w):
        if len(w) > 2 and w.startswith('و'):
            rest = w[1:]
            if rest in taught or rest in GLOSS:
                return rest
        return w

    for text in [*[t[0] for t in p['scene']], p['listening'][0], p['reading'][0]]:
        for w in map(base, words(text)):
            if w not in taught:
                if w not in GLOSS:
                    raise ValueError((p['id'], 'missing introduction', w, text))
                intro[w] = GLOSS[w]
                taught.add(w)
    INTRO[p['id']] = intro

    skills = []
    for i, (kind, task) in enumerate((('listening', p['listening']), ('reading', p['reading']))):
        passage, prompt, answer, wrong = task
        choices = [answer, *wrong]
        assert len(set(choices)) == 3, (p['id'], kind, choices)
        n = (index + i) % 3
        choices = choices[n:] + choices[:n]
        skills.append(dict(kind=kind, passage=passage, promptFa=prompt, choices=choices,
                           correctIndex=choices.index(answer), explanationFa='پاسخ از همین پیام: ' + answer))

    q, correct, wrong, why = p['contrast']
    options = [correct, *wrong]
    n = index % 3
    options = options[n:] + options[:n]
    assert len(set(options)) == 3, (p['id'], options)
    meaning_choices = [rows[0]['fa'], rows[1]['fa'], rows[2]['fa']]
    assert len(set(meaning_choices)) == 3, p['id']
    by_skill = {
        'listening': dict(prompt='نمونه را بشنو و معنی آن را انتخاب کن.', audio=rows[0]['ar'],
                          options=meaning_choices, answers=[meaning_choices[0]], explanation=rows[0]['fa']),
        'grammar': dict(prompt=q, options=options, answers=[correct], explanation=why),
        'writing': dict(prompt='عبارت همین درس را برای «' + rows[-1]['fa'] + '» بنویس.',
                        answers=[rows[-1]['ar']], explanation=rows[-1]['ar'] + ' — ' + rows[-1]['fa']),
    }
    sk = skills[1]
    by_skill['reading'] = dict(prompt=sk['promptFa'], source=sk['passage'], options=sk['choices'],
                               answers=[sk['choices'][sk['correctIndex']]], explanation=sk['explanationFa'])
    checks = [dict(id=c['id'], skill=c['skill'], **(EXTRA.get(c['id']) or by_skill[c['skill']])) for c in p['checks']]
    assert len(checks) == len(p['checks'])

    teaching = '\n'.join(filter(None, [
        'هدف: ' + p['outcomeFa'],
        'بازیابی آغاز: ' + (titles[p['number'] - 1] if p['number'] > 1 else 'عادت‌ها و جملهٔ اسمی A1'),
        'دستور در کاربرد: ' + p['grammarFa'],
        NOTES.get(p['number'], ''),
        'واژگان نمونه: ' + '؛ '.join(r[3] + ' = ' + r[4] for r in p['rows'][:5]),
        'صورت‌های لازم پیش از تمرین: ' + '؛ '.join(w + ' = ' + m for w, m in intro.items()) if intro else '',
        'مرز سطح: ' + p['cautionFa'],
        'شنیدن: کشش مصوت، حذف مصوت کوتاه و ادغام گفتاری اماراتی را از صوت عربی برنامه بشنو؛ '
        'آوانویسی لاتین شکل کامل کلمه را نشان می‌دهد، نه تلفظ روان را. تکیه و آهنگ پرسش را با گوش بسنج، نه با حرف‌به‌حرف.',
        'تولید اختیاری: ' + p['productionFa'],
    ]))

    CONTENT[p['id']] = dict(
        title=p['title'], order=index + 1, section='foundation' if index < 7 else 'survival',
        unitId=p['unitId'], unitTitle=p['unitTitle'], unitTitleAr=p['unitTitleAr'],
        subtitle=p['outcomeFa'], goal=p['outcomeFa'], situation='هدف: ' + p['outcomeFa'],
        teachingFa=teaching, sentences=rows,
        dialogue=[dict(speaker='partner' if i % 2 == 0 else 'learner', ar=ar, fa=fa, pronunciation=pron) for i, (ar, fa, pron) in enumerate(p['scene'])],
        checks=checks,
    )
    SKILLS[p['id']] = skills
    PRODUCTION[p['id']] = dict(
        speaking=p['productionFa'], writing=p['productionFa'],
        minWords=6 if index < 7 else 9,
        checklist=['پیام خواسته‌شده را با واژه‌ها و الگوی همین درس رسانده‌ام',
                   'زمان جمله (گذشته/حال/آینده) و پیوندهای علت و ترتیب را روشن نگه داشته‌ام',
                   'صورت‌های گفتاری اماراتی را با فصیح قاطی نکرده‌ام؛ واژه‌های لازم از همین درس آمده‌اند'],
    )
    CHANGED[p['id']] = [s['id'] for s in rows]
    PLANS.append(dict(id=p['id'], index=index + 1, title=p['title'], module=p['module'],
                      prerequisiteIds=[ids[n] for n in range(1, p['number'])][-2:],
                      outcomeFa=p['outcomeFa'], grammarFa=p['grammarFa'], cautionFa=p['cautionFa'],
                      productionFa=p['productionFa'], scene=CONTENT[p['id']]['dialogue'], skills=skills))

assert len(CONTENT) == 14 and sum(len(v['dialogue']) for v in CONTENT.values()) == 63
assert sum(len(v['checks']) for v in CONTENT.values()) == 45
emit = lambda name, value, typ: 'export const ' + name + ': ' + typ + ' = ' + json.dumps(value, ensure_ascii=False, indent=2) + ';\n'
header = ("// Generated by docs/arabic-a2-design/runtime/generate.py; edit authoring sources.\n"
          "import type {ArabicLesson} from './content';\n"
          "import type {A1SkillTask} from '../languages/a1Skills';\n"
          "import type {ProductionPrompt} from '../productionPrompt';\n")
(ROOT / 'lib/arabic/a2Sequenced.generated.ts').write_text(
    header
    + emit('ARABIC_A2_CONTENT', CONTENT,
           "Readonly<Record<string, Pick<ArabicLesson, 'title'|'order'|'section'|'unitId'|'unitTitle'|'unitTitleAr'|'subtitle'|'goal'|'situation'|'teachingFa'|'sentences'|'dialogue'|'checks'>>>")
    + emit('ARABIC_A2_SKILLS', SKILLS, 'Readonly<Record<string, readonly A1SkillTask[]>>')
    + emit('ARABIC_A2_PRODUCTION', PRODUCTION, 'Readonly<Record<string, ProductionPrompt>>'))
(ROOT / 'lib/arabic/a2ChangedSlots.generated.json').write_text(json.dumps(CHANGED, ensure_ascii=False, indent=2) + '\n')
(HERE / 'introduced-forms.json').write_text(json.dumps(INTRO, ensure_ascii=False, indent=2) + '\n')
(HERE.parent / 'design.json').write_text(json.dumps(dict(
    language='ar',
    level='A2',
    variety='Emirati (Gulf) Arabic, Abu Dhabi/Dubai spoken register; ar-AE is the reference, not a certification claim',
    authorization='User approved A2 design and full implementation together',
    lessons=PLANS), ensure_ascii=False, indent=2) + '\n')
print('Generated Emirati A2: 14 lessons/112 stable rows/63 exact scene turns/'+str(sum(len(v['checks']) for v in CONTENT.values()))+' authored checks/28 skills/14 production;'
      ' changed:', sum(map(len, CHANGED.values())))
