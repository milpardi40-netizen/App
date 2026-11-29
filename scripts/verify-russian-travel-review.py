#!/usr/bin/env python3
"""Validate authored desk-review records; source PDF is not needed.

Checks bookkeeping and fail-closed publication flags, NOT linguistic correctness,
source completeness, pronunciation, medical/legal accuracy, or redistribution rights.
No app/lesson content is generated. Review IDs must not be used as lesson IDs.
"""
import csv
import json
import re
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REPORTS = ROOT / 'reports/russian-travel'
SOURCE_SHA256 = '63460b959f43041a689ec26d53f1c2fac61133cfd60fd09c1725621657eb9d4f'
COLUMNS = ['printed_page', 'source_label_ru', 'proposed_ru', 'meaning_fa', 'decision', 'note_fa']
# Manually recorded row totals; variants/frames can share one record.
# Counts are a regression guard, NOT proof that every source detail was covered.
CHAPTERS = {1: {'pages': {19: 10,
               20: 22,
               21: 18,
               22: 20,
               23: 18,
               24: 22,
               25: 16,
               26: 22,
               27: 29,
               28: 15,
               29: 19,
               30: 11,
               31: 9,
               32: 16},
     'required': {'без': 'correct_translation',
                  'Я понял (а).': 'correct_translation',
                  'легко / тяжело': 'correct_part_of_speech',
                  'Сколько времени?': 'correct_translation'},
     'unresolved': [(29, 'полуостро…')]},
 2: {'pages': {33: 8,
               34: 13,
               35: 12,
               36: 14,
               37: 16,
               38: 15,
               39: 10,
               40: 19,
               41: 20,
               42: 19,
               43: 20,
               44: 19,
               45: 19,
               46: 19,
               47: 19,
               48: 16,
               49: 15,
               50: 20},
     'required': {'Вы можете ли забронировать для меня номер?': 'correct_question',
                  'с видом во двор': 'correct_translation',
                  'Вода течёт из крана.': 'correct_translation',
                  'Я могу записаться получить рандеву на пятницу?': 'correct_construction',
                  'немецкие марки': 'historical'},
     'unresolved': []},
 3: {'pages': {51: 7,
               52: 15,
               53: 23,
               54: 22,
               55: 23,
               56: 25,
               57: 22,
               58: 24,
               59: 17,
               60: 21,
               61: 19,
               62: 20,
               63: 19,
               64: 14,
               65: 15,
               66: 21,
               67: 22,
               68: 9,
               69: 18,
               70: 9},
     'required': {'(растительного) масла': 'correct_translation',
                  '(сливочного) масла': 'correct_translation',
                  'борщ': 'correct_translation',
                  'Наш счёт оплачен?': 'correct_translation',
                  'вишнёвый мусс': 'correct_translation',
                  'кефира': 'correct_translation'},
     'unresolved': []},
 4: {'pages': {71: 3,
               72: 15,
               73: 13,
               74: 14,
               75: 12,
               76: 12,
               77: 12,
               78: 14,
               79: 12,
               80: 13,
               81: 15,
               82: 14,
               83: 14,
               84: 15,
               85: 12,
               86: 15,
               87: 15,
               88: 15,
               89: 12,
               90: 15,
               91: 11,
               92: 11,
               93: 13,
               94: 14,
               95: 10,
               96: 11,
               97: 17,
               98: 10,
               99: 16,
               100: 12,
               101: 12,
               102: 15,
               103: 14,
               104: 11},
     'required': {'Пригородный поезд': 'correct_translation',
                  'Этот стол занят?': 'correct_translation',
                  'ремень безопасности': 'correct_translation',
                  'ПЕШЕХОД': 'correct_translation',
                  'Здесь есть ли бассейн?': 'correct_question',
                  'Рад познакомится.': 'correct_orthography',
                  'яхту': 'correct_translation',
                  'в партере': 'correct_translation'},
     'unresolved': []},
 5: {'pages': {105: 7,
               106: 17,
               107: 15,
               108: 14,
               109: 14,
               110: 12,
               111: 11,
               112: 10,
               113: 15,
               114: 13,
               115: 12,
               116: 11,
               117: 11,
               118: 11,
               119: 11,
               120: 12,
               121: 12,
               122: 14,
               123: 12,
               124: 10,
               125: 9,
               126: 9,
               127: 9,
               128: 12,
               129: 12,
               130: 10,
               131: 11,
               132: 11,
               133: 12,
               134: 12,
               135: 12,
               136: 11,
               137: 6,
               138: 8,
               139: 7,
               140: 4,
               141: 5,
               142: 5},
     'required': {'Мне не нравиться форма, цвет.': 'correct_orthography',
                  'Я могу ли оплатить...?': 'correct_question',
                  'успокаивающее средство': 'correct_translation',
                  'маникюрную пилочку': 'correct_translation',
                  'крем для загара / масло для загара': 'correct_translation',
                  'Это сломалось. Вы можете отремонтировать этого?': 'correct_case',
                  'Я хотел(а) бы фотографировать для паспорта.': 'correct_construction',
                  'Спидометр': 'correct_translation',
                  'штопор': 'correct_translation',
                  'шотландски': 'correct_orthography',
                  'батфорд': 'correct_orthography',
                  'плитку шоколада': 'correct_translation'},
     'unresolved': [],
     'limited_pages': {140: 'نقشهٔ تاریخی: مرور موضوع و برچسب\u200cهای نمونه؛ نه بازبینی '
                            'تک\u200cتک نام\u200cها، خطوط و مرزها.'},
     'checks': [('успокаивающее средство', 'proposed_ru', 'обезболивающее'),
                ('маникюрную пилочку', 'meaning_fa', 'سوهان ناخن'),
                ('крем для загара / масло для загара', 'note_fa', 'معادل خودکار ضدآفتاب نیستند'),
                ('Спидометр', 'proposed_ru', 'дальномер'),
                ('نقشهٔ روسیه و همسایگان',
                 'note_fa',
                 'نه تأیید تمام نام\u200cها/خطوط یا مرزهای کنونی')]},
 6: {'pages': {143: 8,
               144: 13,
               145: 14,
               146: 14,
               147: 11,
               148: 11,
               149: 11,
               150: 16,
               151: 35,
               152: 12},
     'required': {'немецкие марки': 'historical',
                  'Вклад - Получение': 'correct_translation',
                  'Каков курс инфляции?': 'correct_construction',
                  'квитанция': 'correct_translation',
                  'процент': 'correct_translation',
                  'Где я могу обменять чек на деньги?': 'correct_translation',
                  'И, Й — Иван': 'separate_expression',
                  'حروف غایب جدول: Ы, Ъ, Ь': 'complete_frame',
                  'Вы набрали номер неправильно.': 'correct_translation',
                  'Не кладите трубку, пожалуйста.': 'correct_translation'},
     'unresolved': [],
     'checks': [('Каков курс инфляции?', 'proposed_ru', 'уровень инфляции'),
                ('квитанция', 'meaning_fa', 'رسید'),
                ('Где я могу обменять чек на деньги?', 'note_fa', 'نه حوالهٔ پول'),
                ('И, Й — Иван', 'proposed_ru', 'и краткое'),
                ('حروف غایب جدول: Ы, Ъ, Ь', 'note_fa', 'مکمل تألیفی')]},
 7: {'pages': {153: 5,
               154: 14,
               155: 13,
               156: 13,
               157: 16,
               158: 15,
               159: 14,
               160: 11,
               161: 12,
               162: 11,
               163: 13,
               164: 12,
               165: 6,
               166: 6,
               167: 6,
               168: 7},
     'required': {'предплечье': 'correct_translation',
                  'перелом / вывих': 'correct_translation',
                  'астма': 'correct_translation',
                  'кашель / боль в горле': 'correct_translation',
                  'Я принимаю противозачаточные средства.': 'correct_translation',
                  'Вы должны отдыхать ... дней.': 'correct_translation',
                  'Вам надо оперировать.': 'correct_construction',
                  'Принимайте одну чайную ложку этого лекарства.': 'rewrite_for_teaching',
                  'Каждую таблетку запивайте стаканом воды.': 'rewrite_for_teaching',
                  'Там абсцесс (опухоль)?': 'correct_scope'},
     'unresolved': [],
     'checks': [('предплечье', 'meaning_fa', 'ساعد'),
                ('перелом / вывих', 'meaning_fa', 'دررفتگی'),
                ('астма', 'note_fa', 'مترادف نیستند'),
                ('Вам надо оперировать.', 'proposed_ru', 'Вас нужно оперировать'),
                ('Принимайте одну чайную ложку этого лекарства.',
                 'proposed_ru',
                 'дозу в миллилитрах'),
                ('Каждую таблетку запивайте стаканом воды.',
                 'note_fa',
                 'نباید برای همهٔ قرص\u200cها عمومی شود'),
                ('Там абсцесс (опухоль)?', 'note_fa', 'مترادف نیستند')],
     'teaching_boundaries': ['Language review only; no diagnosis, triage, treatment, dosage or '
                             'clinical approval.',
                             'Clinical statements/commands are hypothetical clinician speech, not '
                             'advice from this review.',
                             'Generic spoon, water, interval and duration examples are replaced '
                             'with clarification questions; never generate default prescriptions.',
                             'Health-system entitlement, costs, insurance, emergency numbers and '
                             'real provider availability remain unverified.',
                             'No real medical histories, private images, identifying family '
                             'details or treatment consent are collected by these examples.']},
 8: {'pages': {169: 6,
               170: 9,
               171: 10,
               172: 8,
               173: 10,
               174: 11,
               175: 14,
               176: 9,
               177: 10,
               178: 12,
               179: 11,
               180: 14,
               181: 13,
               182: 14,
               183: 13,
               184: 16,
               185: 7,
               186: 5,
               187: 8,
               188: 8},
     'required': {'первый (1-ый) / второй (2-ой)': 'correct_orthography',
                  'процент': 'correct_translation',
                  'в 80-ых (восьмидесятых) годах': 'correct_orthography',
                  'Мы уезжаем 5-ого мая.': 'correct_orthography',
                  'День Октябрьской революции — 7 ноября': 'historical',
                  'Сколько времени? / Извините, Вы не скажите, который час?': 'correct_construction',
                  'Поворот запрещён': 'correct_translation',
                  'Стоянка запрещена': 'correct_translation',
                  'продажу': 'correct_construction',
                  'Чрезвычайные ситуация': 'correct_construction',
                  'Держите вора!': 'rewrite_for_teaching',
                  'Оставьте меня одного.': 'separate_expression',
                  'Милиция / Вызовите милицию.': 'historical'},
     'unresolved': [],
     'checks': [('первый (1-ый) / второй (2-ой)', 'proposed_ru', '1-й'),
                ('Мы уезжаем 5-ого мая.', 'proposed_ru', 'пятого мая'),
                ('День Октябрьской революции — 7 ноября',
                 'note_fa',
                 'تعطیل رسمی سراسری امروز تعبیر نشود'),
                ('Сколько времени? / Извините, Вы не скажите, который час?',
                 'proposed_ru',
                 'не скажете'),
                ('6 часов 30 минут = половина седьмого', 'meaning_fa', 'شش\u200cونیم'),
                ('Поворот запрещён', 'note_fa', 'разворот'),
                ('Стоянка запрещена', 'note_fa', 'остановка'),
                ('تلفن\u200cهای ۰۱،۰۲،۰۳ و خدمات رایگان ۲۴ساعته برای شهروند/مقیم',
                 'note_fa',
                 'نه شمارهٔ تأییدشدهٔ امروز'),
                ('Держите вора!', 'note_fa', 'به توصیهٔ تعقیب، گرفتن یا درگیری تبدیل نشود'),
                ('Оставьте меня одного.', 'note_fa', 'Не оставляйте меня')],
     'teaching_boundaries': ['Reference-language review only; no current holiday calendar, '
                             'emergency-service, legal, policing or safety approval.',
                             'Source emergency numbers 01/02/03 and access/free-service claims '
                             'remain held; do not ship them as verified contacts.',
                             'Road-sign translations are not a driving-law guide; distinguish '
                             'turning/U-turn and parking/stopping.',
                             'The thief-catching cry is receptive only; active examples report '
                             'loss/theft and request help without pursuit or confrontation.',
                             'Physical greetings require consent; no real passport numbers, '
                             'addresses or personal incident details are collected in exercises.']},
 9: {'pages': {189: 3, 190: 10, 191: 6, 192: 10, 193: 7, 194: 8, 195: 8, 196: 6},
     'required': {'تمام اسم\u200cهای مختوم به -арь، -тель مذکرند': 'correct_scope',
                  'утром / хорошо / долга': 'correct_orthography',
                  'Дательный падеж (Кому? Чему?)': 'clarify_meaning',
                  'Винительный падеж (Кого? Что?)': 'clarify_meaning',
                  'тот / та / то / ти': 'correct_orthography',
                  'несовершенный вид / совершенный вид': 'correct_translation',
                  'Он одет со вкусом. / Она одета со вкусом.': 'clarify_meaning'},
     'checks': [('утром / хорошо / долга', 'proposed_ru', 'долго'),
                ('Дательный падеж (Кому? Чему?)', 'note_fa', 'منبع درست است'),
                ('Винительный падеж (Кого? Что?)', 'note_fa', 'منبع درست است'),
                ('тот / та / то / ти', 'proposed_ru', 'тот / та / то / те'),
                ('несовершенный вид / совершенный вид', 'note_fa', 'فقط «استمرار» نیست'),
                ('я (ты, он) читал / я (ты, она) читала / мы (вы, они) читали',
                 'proposed_ru',
                 'читало'),
                ('я прочитаю / ты прочитаешь / он, она прочитает', 'note_fa', 'حال نیستند'),
                ('Он одет со вкусом. / Она одета со вкусом.', 'note_fa', 'نه دو نقطهٔ ё')],
     'teaching_boundaries': ['Brief grammar reference, not a complete Russian grammar or CEFR '
                             'syllabus.',
                             'Supplement missing neuter pronouns/past forms and teach case/aspect '
                             'in contextual travel phrases before paradigm tables.',
                             'The dative/accusative Persian labels and accented одет in the scan '
                             'are correct; do not invent source errors from OCR or acute accents.'],
     'unresolved': []},
 10: {'pages': {197: 6,
                198: 10,
                199: 9,
                200: 9,
                201: 8,
                202: 9,
                203: 8,
                204: 9,
                205: 10,
                206: 9,
                207: 8,
                208: 8,
                209: 8,
                210: 8,
                211: 8,
                212: 8,
                213: 8,
                214: 8,
                215: 8,
                216: 8,
                217: 8,
                218: 8,
                219: 7,
                220: 9,
                221: 7,
                222: 7,
                223: 8},
      'required': {'берет': 'correct_translation',
                   'брюки / брошюр / буква / булавка / булочник': 'correct_orthography',
                   'одевать / одежда / один, одна, одно, одни / одиннадцать / одобрять': 'correct_construction',
                   'тридцать / тринадцать': 'correct_translation',
                   'циркуль / цифра': 'correct_translation',
                   'чаевые / чайник / чай / частица / часто / часть': 'complete_frame',
                   'это / эффект / юность': 'correct_translation',
                   'наблюдатель / наблюдать / наблюдение / набрать / наверное': 'correct_translation'},
      'checks': [('берет', 'note_fa', 'ساحل берег'),
                 ('вилла / виноград / влажность / вместе / внешний / вниз',
                  'note_fa',
                  'اسم رطوبت است نه صفت'),
                 ('наблюдатель / наблюдать / наблюдение / набрать / наверное',
                  'meaning_fa',
                  'احتمالاً'),
                 ('одевать / одежда / один, одна, одно, одни / одиннадцать / одобрять',
                  'proposed_ru',
                  'надевать одежду'),
                 ('путешественник / путешествие / пятнадцать минут / пятнадцать / пятьдесят / пять',
                  'note_fa',
                  'پنج است نه «پنجم»'),
                 ('спасательный пояс', 'note_fa', 'کمربند صندلی یکی نیست'),
                 ('спасать / спасибо / спина / спичка / спор / спортзал / спорт',
                  'note_fa',
                  'یک کبریت است نه قوطی'),
                 ('тридцать / тринадцать', 'meaning_fa', 'سی / سیزده'),
                 ('убивать / убийца / убирать / угадать / углублять',
                  'note_fa',
                  'نه کوتاه\u200cترکردن'),
                 ('циркуль / цифра', 'proposed_ru', 'компас'),
                 ('чаевые / чайник / чай / частица / часто / часть', 'note_fa', 'خالی است'),
                 ('это / эффект / юность', 'note_fa', 'به معنی «اینجا» نیست')],
      'teaching_boundaries': ['Grouped headword review records, NOT a counted complete lemma '
                              'dataset, unique-word count or ready-to-import dictionary.',
                              'Meanings and parts of speech are contextual; do not auto-expand '
                              'homographs, inflections or abbreviation labels without context.',
                              'Insults, violence, historical technology, clinical and legal terms '
                              'are labelled receptive/supplemental; definitions do not approve '
                              'real services, treatment or conduct.',
                              'Images, full source layout, recordings and publication rights '
                              'remain unapproved; authored examples require later stress/audio and '
                              'answer-key review.'],
      'unresolved': []}}
DECISIONS = {
    'context', 'retain', 'split_context', 'frame', 'correct_translation',
    'expand_variant', 'complete_frame', 'clarify_meaning', 'rewrite_for_teaching',
    'reference', 'resolve_agreement', 'separate_expression', 'clarify_referent',
    'resolve_reference', 'politeness', 'role_receptive', 'correct_tense',
    'link_duplicate', 'resolve_case', 'correct_part_of_speech', 'case_context',
    'negative_concord', 'correct_scope', 'needs_source_check', 'document_context',
    'correct_orthography', 'distinguish_quantity', 'naturalize', 'correct_case',
    'historical', 'correct_question', 'precision', 'distinguish_time',
    'correct_construction', 'role_clarification', 'clarify_sign',
    'correct_rate_frame', 'clarify_time', 'clarify_billing', 'aspect_context',
}


def require(condition, message):
    if not condition:
        raise ValueError(message)


def validate(rows, chapter):
    config = CHAPTERS[chapter]
    for row in rows:
        require(set(row) == set(COLUMNS), 'Missing/extra columns.')
        require(all(isinstance(row[k], str) and row[k].strip() for k in COLUMNS),
                'Missing/empty field.')
        require(row['decision'] in DECISIONS, 'Unknown review decision.')
        require(re.search('[А-Яа-яЁё]', row['source_label_ru'] + row['proposed_ru']),
                'Missing Russian form.')
        require(re.search('[آ-ی]', row['meaning_fa']), 'Missing Persian meaning.')
    pages = [int(row['printed_page']) for row in rows]
    require(Counter(pages) == Counter(config['pages']), 'Page/row totals changed; inspect the source before changing the manifest.')
    require(pages == sorted(pages), 'Page order changed; review IDs would drift.')
    for label, decision in config['required'].items():
        matches = [r for r in rows if r['source_label_ru'] == label]
        require(len(matches) == 1 and matches[0]['decision'] == decision,
                f'Lost required review decision: {label}')
    for label, field, text in config.get('checks', []):
        matches = [r for r in rows if r['source_label_ru'] == label]
        require(len(matches) == 1 and text in matches[0][field],
                f'Lost critical correction/boundary: {label}')
    unresolved = [(int(r['printed_page']), r['source_label_ru'])
                  for r in rows if r['decision'] == 'needs_source_check']
    require(unresolved == config['unresolved'], 'Unresolved source checks changed without evidence.')


def load_review(chapter):
    with (REPORTS / f'chapter-{chapter:02}-units.tsv').open(newline='', encoding='utf-8') as stream:
        reader = csv.DictReader(stream, delimiter='\t')
        require(reader.fieldnames == COLUMNS, 'Unexpected TSV column schema.')
        rows = list(reader)
    validate(rows, chapter)
    return rows


def generate(rows, chapter):
    positions = Counter()
    units = []
    for row in rows:
        p = int(row['printed_page'])
        positions[p] += 1
        units.append({
            'id': f'rt-review-p{p:03}-{positions[p]:02}',
            'printed_page': p, 'pdf_page': p - 3,
            **{k: row[k] for k in COLUMNS if k != 'printed_page'},
            'review_stage': 'source_check_pending' if row['decision'] == 'needs_source_check'
                            else ('limited_scope_desk_review_recorded'
                                  if p in CHAPTERS[chapter].get('limited_pages', {})
                                  else 'visual_text_desk_review_recorded'),
            'stress_and_phonetic_review': 'pending',
            'audio_review': 'not_created',
            'publication_approved': False,
        })
    result = {
        'schema_version': 1,
        'source_sha256': SOURCE_SHA256,
        'chapter': chapter,
        'scope': 'Russian labels, phrases and Persian meaning/usage; not Persian transliteration or the English/French/Spanish columns',
        'status': 'text_desk_review_recorded_not_release_ready',
        'count_definition': 'review records; slash variants/frames may share one record; NOT unique vocabulary or lesson count',
        'unit_count': len(units),
        'printed_pages': [min(positions), max(positions)],
        'pdf_pages': [min(positions) - 3, max(positions) - 3],
        'unresolved_source_units': sum(u['review_stage'] == 'source_check_pending' for u in units),
        'publication_approved_units': 0,
        'units': units,
    }
    if CHAPTERS[chapter].get('teaching_boundaries'):
        result['teaching_boundaries'] = CHAPTERS[chapter]['teaching_boundaries']
    if CHAPTERS[chapter].get('limited_pages'):
        result['limited_scope_pages'] = [
            {'printed_page': p, 'pdf_page': p - 3, 'limitation_fa': note}
            for p, note in CHAPTERS[chapter]['limited_pages'].items()
        ]
    require(len({u['id'] for u in units}) == len(units), 'Duplicate review IDs.')
    return result


def selftest(rows, chapter):
    label = next(iter(CHAPTERS[chapter]['required']))
    mutations = [
        rows[:-1],
        [{**r, 'note_fa': ''} if i == 0 else r for i, r in enumerate(rows)],
        [{**r, 'decision': 'retain'} if r['source_label_ru'] == label else r for r in rows],
        [{**r, 'decision': 'approved'} if i == 0 else r for i, r in enumerate(rows)],
        [{**r, 'printed_page': '999'} if i == 0 else r for i, r in enumerate(rows)],
    ]
    for check_label, field, _ in CHAPTERS[chapter].get('checks', []):
        # Keep schema/counts/decisions intact while removing a critical correction.
        replacement = 'замена بدون اصلاح بررسی‌شده'
        mutations.append([{**r, field: replacement} if r['source_label_ru'] == check_label
                          else r for r in rows])
    for mutation in mutations:
        try:
            validate(mutation, chapter)
        except ValueError:
            continue
        raise ValueError('Guardrail self-test failed: invalid review was accepted.')
    return len(mutations)


GUIDE_COLUMNS = ['printed_page', 'source_topic_fa', 'decision', 'review_note_fa',
                 'required_check_fa', 'teaching_use_fa']
GUIDE_PAGES = {225: 3,
 226: 5,
 227: 3,
 228: 4,
 229: 3,
 230: 4,
 231: 5,
 232: 4,
 233: 3,
 234: 4,
 235: 3,
 236: 2,
 237: 3,
 238: 4,
 239: 3,
 240: 2}
GUIDE_DECISIONS = {'historical_unverified', 'reject_current_use', 'cultural_context',
                   'geographic_context', 'contact_hold', 'obsolete_service',
                   'availability_hold', 'language_context'}
GUIDE_CHECKS = [('زبان رسمی، ادعای مذهب رسمی، جمعیت و شمار مسلمانان',
  'review_note_fa',
  'دین رایج با دین رسمی فرق دارد'),
 ('نشانی و تلفن هفت مرکز وابسته به ایران', 'decision', 'contact_hold'),
 ('قبلهٔ مسکو دقیقاً جنوب است و استفاده از قطب\u200cنما',
  'review_note_fa',
  'نباید راهنمای عملی شود'),
 ('پیشنهاد همراه\u200cبردن سبزی خشک، سرخ\u200cشده یا فریزری', 'required_check_fa', 'قرنطینه'),
 ('چهار روش دریافت پول: چک سفر، کارت، وسترن\u200cیونیون، انتقال تلگرافی/SWIFT',
  'review_note_fa',
  'عضویت SWIFT به\u200cتنهایی تضمین انتقال نیست'),
 ('دو فرودگاه بین\u200cالمللی شرمتیوو۱/۲ و انتقال با اتوبوس/تاکسی',
  'review_note_fa',
  'ترمینال/فرودگاه'),
 ('ثبت ورود/اقامت: مهر ویزا، پلیس و مهلت سه روز', 'required_check_fa', 'بدون ساخت مهلت جایگزین'),
 ('ساعت بازدید کرملین ۱۰ تا ۴:۳۰ و بازدید آرامگاه لنین یکشنبه\u200cها',
  'decision',
  'reject_current_use')]


def validate_guide(rows):
    for row in rows:
        require(set(row) == set(GUIDE_COLUMNS), 'Unexpected guide schema.')
        require(all(isinstance(row[k], str) and row[k].strip() for k in GUIDE_COLUMNS),
                'Empty guide field.')
        require(row['decision'] in GUIDE_DECISIONS, 'Unapproved guide decision.')
        require(all(re.search('[آ-ی]', row[k]) for k in
                    ['source_topic_fa', 'review_note_fa', 'required_check_fa', 'teaching_use_fa']),
                'Missing Persian guide review.')
    pages = [int(r['printed_page']) for r in rows]
    require(Counter(pages) == Counter(GUIDE_PAGES), 'Guide page/record coverage changed.')
    require(pages == sorted(pages), 'Guide order changed.')
    for topic, field, text in GUIDE_CHECKS:
        matches = [r for r in rows if r['source_topic_fa'] == topic]
        require(len(matches) == 1 and text in matches[0][field],
                f'Lost guide hold/boundary: {topic}')


def load_guide():
    with (REPORTS / 'travel-guide-units.tsv').open(newline='', encoding='utf-8') as stream:
        reader = csv.DictReader(stream, delimiter='\t')
        require(reader.fieldnames == GUIDE_COLUMNS, 'Unexpected guide TSV columns.')
        rows = list(reader)
    validate_guide(rows)
    return rows


def generate_guide(rows):
    positions = Counter()
    units = []
    for row in rows:
        p = int(row['printed_page'])
        positions[p] += 1
        units.append({
            'id': f'rt-guide-p{p:03}-{positions[p]:02}',
            'printed_page': p, 'pdf_page': p - 4,
            **{k: row[k] for k in GUIDE_COLUMNS if k != 'printed_page'},
            'review_stage': 'visual_claim_desk_review_recorded',
            'current_source_verification': 'pending',
            'practical_use_approved': False,
            'audio_review': 'not_created', 'publication_approved': False,
        })
    return {
        'schema_version': 1, 'source_sha256': SOURCE_SHA256,
        'section_id': 'travel-guide', 'chapter': None,
        'scope': 'Persian travel-guide topics/claims; authored review summaries, not Russian source phrases or verified current travel advice',
        'status': 'claim_desk_review_recorded_not_release_ready',
        'count_definition': 'grouped topic/claim review records; NOT unique claims, vocabulary or lessons',
        'unit_count': len(units), 'printed_pages': [225, 240], 'pdf_pages': [221, 236],
        'unresolved_source_units': 0, 'publication_approved_units': 0,
        'practical_use_approved_units': 0, 'units': units,
        'teaching_boundaries': [
            'No current official, consular, financial, legal, immigration, food-safety, climate or transport sources were independently verified in this review.',
            'Do not ship historical phone numbers, prices, exchange rates, deadlines, routes, opening hours or religious-direction claims as current facts.',
            'Administrative borders and political/religious demographics are dated claims; no endorsement of disputed sovereignty is inferred.',
            'Use independently authored contextual travel-language examples; no original images, source audio or verbatim full guide republication without rights.',
        ],
    }


def validate_guide_result(result):
    require(result['chapter'] is None and result['section_id'] == 'travel-guide',
            'Travel guide must not be invented chapter eleven.')
    require(result['unit_count'] == len(result['units']) == sum(GUIDE_PAGES.values()),
            'Wrong guide unit count.')
    require(Counter(u['printed_page'] for u in result['units']) == Counter(GUIDE_PAGES),
            'Wrong guide output page coverage.')
    require(result['practical_use_approved_units'] == result['publication_approved_units'] == 0,
            'Guide approval without independent evidence.')
    require(len({u['id'] for u in result['units']}) == len(result['units']), 'Duplicate guide IDs.')
    for unit in result['units']:
        require(unit['pdf_page'] == unit['printed_page'] - 4, 'Wrong post-224 pagination offset.')
        require(unit['publication_approved'] is False and unit['practical_use_approved'] is False,
                'Guide cannot be auto-approved.')
        require(unit['current_source_verification'] == 'pending', 'Missing guide verification hold.')


def selftest_guide(rows):
    mutations = [rows[:-1],
                 [{**r, 'required_check_fa': ''} if i == 0 else r for i, r in enumerate(rows)],
                 [{**r, 'decision': 'approved'} if i == 0 else r for i, r in enumerate(rows)],
                 [{**r, 'printed_page': '224'} if i == 0 else r for i, r in enumerate(rows)]]
    for topic, field, _ in GUIDE_CHECKS:
        mutations.append([{**r, field: 'حذف بررسی'} if r['source_topic_fa'] == topic else r
                          for r in rows])
    for mutation in mutations:
        try:
            validate_guide(mutation)
        except ValueError:
            continue
        raise ValueError('Guide negative input test accepted an invalid mutation.')
    # Protect the different PDF/printed mapping and the non-approval contract too.
    for field, value in [('pdf_page', 222), ('publication_approved', True),
                         ('practical_use_approved', True), ('current_source_verification', 'verified')]:
        result = generate_guide(rows)
        result['units'][0][field] = value
        try:
            validate_guide_result(result)
        except ValueError:
            continue
        raise ValueError('Guide negative output test accepted an invalid mutation.')
    result_mutations = []
    truncated = generate_guide(rows)
    truncated['units'].pop()
    result_mutations.append(truncated)
    wrong_chapter = generate_guide(rows)
    wrong_chapter['chapter'] = 11
    result_mutations.append(wrong_chapter)
    approved = generate_guide(rows)
    approved['practical_use_approved_units'] = 1
    result_mutations.append(approved)
    for result in result_mutations:
        try:
            validate_guide_result(result)
        except ValueError:
            continue
        raise ValueError('Guide result contract mutation accepted.')
    return len(mutations) + 4 + len(result_mutations)


def load_holds():
    columns = ['id', 'chapter', 'printed_page', 'claim_fa', 'status', 'required_check_fa']
    with (REPORTS / 'practical-claims-hold.tsv').open(newline='', encoding='utf-8') as stream:
        reader = csv.DictReader(stream, delimiter='\t')
        require(reader.fieldnames == columns, 'Unexpected claim-hold schema.')
        rows = list(reader)
    require(len(rows) == 55 and len({r['id'] for r in rows}) == 55, 'Claim-hold coverage changed.')
    for row in rows:
        require(set(row) == set(columns) and all(row[k] for k in columns), 'Invalid claim hold.')
        require(row['status'] == 'unverified_do_not_publish', 'Current-source claim approved without evidence.')
        pages = GUIDE_PAGES if row['chapter'] == 'travel-guide' else CHAPTERS[int(row['chapter'])]['pages']
        require(int(row['printed_page']) in pages, 'Hold outside reviewed pages.')
    return rows


PRELIMINARY_COLUMNS = ['pdf_page', 'printed_page', 'source_label', 'decision', 'note_fa']


def validate_preliminary(rows):
    require(len(rows) == 46, 'Preliminary review record count changed.')
    require({int(r['pdf_page']) for r in rows} == set(range(1, 16)), 'Preliminary page coverage.')
    allowed = {'metadata', 'index', 'clarify', 'retain', 'frame', 'politeness', 'context', 'scope', 'reference'}
    for row in rows:
        require(set(row) == set(PRELIMINARY_COLUMNS), 'Preliminary schema.')
        require(all(isinstance(v, str) and v == v.strip() for v in row.values()), 'Preliminary whitespace.')
        page = int(row['pdf_page'])
        expected = '' if page == 1 else str(page + (1 if page <= 7 else 3))
        require(row['printed_page'] == expected, 'Preliminary folio mismatch.')
        require(all(row[k] for k in ['source_label', 'decision', 'note_fa']), 'Preliminary empty evidence.')
        require(row['decision'] in allowed, 'Preliminary decision/approval.')
    require(any('۳۳' in r['note_fa'] for r in rows if r['pdf_page'] == '8'), 'Missing alphabet check.')
    require(any('اضافی' in r['note_fa'] for r in rows if r['pdf_page'] == '14'), 'Missing case correction.')


def load_preliminary():
    with (REPORTS / 'preliminary-units.tsv').open(encoding='utf-8', newline='') as stream:
        reader = csv.DictReader(stream, delimiter='\t')
        require(reader.fieldnames == PRELIMINARY_COLUMNS, 'Preliminary headers.')
        rows = list(reader)
    validate_preliminary(rows)
    return rows


def selftest_preliminary(rows):
    mutations = [rows[:-1],
        [{**r, 'printed_page': '9'} if i == 0 else r for i, r in enumerate(rows)],
        [{**r, 'decision': 'approved'} if i == 0 else r for i, r in enumerate(rows)],
        [{**r, 'note_fa': ''} if i == 0 else r for i, r in enumerate(rows)],
        [{**r, 'source_label': ' trailing '} if i == 0 else r for i, r in enumerate(rows)],
        [{**r, 'pdf_page': '16'} if i == 0 else r for i, r in enumerate(rows)],
        [{**r, 'extra': 'bad'} if i == 0 else r for i, r in enumerate(rows)]]
    for mutation in mutations:
        try:
            validate_preliminary(mutation)
        except ValueError:
            continue
        raise ValueError('Invalid preliminary mutation accepted.')
    return len(mutations)


def main():
    # Validate all inputs before replacing any generated output.
    results = []
    tests = 0
    for chapter in CHAPTERS:
        rows = load_review(chapter)
        tests += selftest(rows, chapter)
        results.append(generate(rows, chapter))
    guide_rows = load_guide()
    tests += selftest_guide(guide_rows)
    guide = generate_guide(guide_rows)
    validate_guide_result(guide)
    results.append(guide)
    preliminary = load_preliminary()
    preliminary_tests = selftest_preliminary(preliminary)
    holds = load_holds()
    ids = [u['id'] for result in results for u in result['units']]
    require(len(ids) == len(set(ids)), 'Overlapping review IDs across chapters.')
    page_numbers = [p for cfg in CHAPTERS.values() for p in cfg['pages']] + list(GUIDE_PAGES)
    pdf_page_numbers = sorted({u['pdf_page'] for r in results for u in r['units']})
    remaining = sorted(set(range(1, 237)) - set(pdf_page_numbers))
    require(len(page_numbers) == len(set(page_numbers)), 'Overlapping chapter pages.')
    progress = {
        'source_sha256': SOURCE_SHA256,
        'status': 'all_available_pages_have_recorded_first_pass_with_limitations',
        'desk_review_scope': results[0]['scope'],
        'travel_guide_review_scope': guide['scope'],
        'record_count_definition': 'Grouped language records in chapters; grouped Persian topic/claim records in guide. Not unique vocabulary, sentences, facts or lessons.',
        'main_body_first_pass_recorded': True,
        'full_source_first_pass_complete': False,
        'full_source_first_pass_note': 'Not exhaustive: source fragment and historical map remain limited; absent printed folios not invented. All 236 available PDF pages have scoped first-pass evidence.',
        'all_available_pdf_pages_have_recorded_review': True,
        'preliminary_pdf_pages_reviewed_separately': list(range(1, 16)),
        'preliminary_records': len(preliminary),
        'chapters_with_text_desk_review': list(CHAPTERS),
        'sections_with_text_desk_review': [*[f'chapter-{c:02}' for c in CHAPTERS], 'travel-guide'],
        'travel_guide_review_records': guide['unit_count'],
        'pdf_pages_with_text_desk_review': pdf_page_numbers,
        'text_desk_review_pages': len(page_numbers),
        'limited_scope_pages_included': [p for cfg in CHAPTERS.values()
                                        for p in cfg.get('limited_pages', {})],
        'limited_scope_page_numbering': 'printed; included in totals, not complete label-by-label review',
        'review_records': len(ids),
        'unresolved_source_units': sum(r['unresolved_source_units'] for r in results),
        'unverified_practical_claims': len(holds),
        'publication_approved_units': 0,
        'pronunciation_approved_units': 0,
        'next_pdf_page_for_text_review': None,
        'next_printed_page_for_text_review': None,
        'remaining_pdf_pages_without_recorded_review': sorted(set(remaining) - set(range(1, 16))),
        'next_review_task': 'External final gates: unresolved source fragment, exhaustive historical-map labels, expert stress/pronunciation/audio, redistribution rights, and independent current practical-fact sources; excluded material does not block authored supplement',
        'negative_tests_rejected': tests + preliminary_tests,
        'body_negative_tests_rejected': tests,
        'preliminary_negative_tests_rejected': preliminary_tests,
        'app_implementation_started': True,
        'app_scope': 'Independent authored topical supplement, not a licensed digital reproduction or word-for-word book transfer',
    }
    (REPORTS / 'preliminary-review.json').write_text(json.dumps({
        'source_sha256': SOURCE_SHA256, 'scope': 'Metadata, contents, alphabet, phrase frames, phonetic rules and illustration labels; not 46 uniform vocabulary records',
        'pdf_pages': list(range(1, 16)), 'record_count': len(preliminary),
        'publication_approved': False, 'pronunciation_approved': False,
        'missing_printed_folios_not_reviewable': [9, 10], 'records': preliminary,
    }, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    for result in results:
        prefix = 'travel-guide' if result['chapter'] is None else f"chapter-{result['chapter']:02}"
        path = REPORTS / f"{prefix}-review.json"
        path.write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    (REPORTS / 'REVIEW-PROGRESS.json').write_text(json.dumps(progress, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(f"PASS: {len(CHAPTERS)} chapters + travel guide; {len(page_numbers)} desk-reviewed pages; {len(ids)} records; {tests} invalid mutations rejected.")
    print(f"Preliminaries: 15 pages; {len(preliminary)} separately typed observations; {preliminary_tests} additional invalid mutations rejected.")
    print(f"Source checks: {progress['unresolved_source_units']}; held practical claims: {len(holds)}; publication-approved units: 0.")


if __name__ == '__main__':
    main()
