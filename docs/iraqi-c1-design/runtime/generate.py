# -*- coding: utf-8 -*-
"""Build the Iraqi C1 level from the authoring sources.

Emits:
  lib/iraqi/c1Part1.ts            lessons 1-7  (IraqiLesson[])
  lib/iraqi/c1Part2.ts            lessons 8-14
  lib/iraqi/c1Skills.generated.ts IRAQI_C1_SKILLS (2 independent tasks per lesson)
  lib/iraqi/c1Production.generated.ts IRAQI_C1_PRODUCTION (one prompt per lesson)

The C1 gate lives in scripts/verify-arabic-c1.cjs: eight sentences per lesson,
13-19 words each (hard ceiling 24), every row glossed in Persian with a Latin
reading aid, two vocabulary targets that are literal substrings of the sentence,
and 56 authored checks split evenly across the four skills.
"""
from __future__ import annotations

import json
import pathlib
import re
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))

from content_a import LESSONS_A  # noqa: E402
from content_b import LESSONS_B  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parents[3]
LEVEL_ID = 5
SKILL_CYCLE = ("listening", "reading", "grammar", "writing")


def fail(message: str) -> None:
    raise SystemExit(f"iraqi-c1: {message}")


def tokens(text: str) -> list[str]:
    cleaned = "".join(ch if not ("\u064B" <= ch <= "\u065F" or ch in "\u0670\u06D6\u06ED") else " " for ch in text)
    return [part for part in cleaned.replace("،", " ").replace("؟", " ").replace(".", " ").split() if part]


def teaching(lesson: dict) -> str:
    return "\n".join([
        f"هدف: {lesson['goal']}",
        f"بازیابی آغاز: {lesson['review']}",
        f"دستور در کاربرد: {lesson['grammar']}",
        lesson["detail"],
        f"واژگان نمونه: {lesson['forms']}",
        f"مرز سطح: {lesson['ceiling']}",
        "شنیدن: آوانویسی لاتین شکل کامل واژه را می‌دهد، نه تلفظ روان را؛ الگوی تکیه را از صوت برنامه بگیر.",
        f"تولید: {lesson['hint']}",
    ])


def sentence_id(lesson: dict, index: int) -> str:
    return f"{lesson['id'].split('-s')[0]}-s{index}"


def build_lesson(lesson: dict, number: int) -> dict:
    sentences = []
    for index, row in enumerate(lesson["sentences"], start=1):
        ar, fa, pron, pattern, vocab = row["ar"], row["fa"], row["pron"], row["pattern"], row["vocab"]
        for word, _meaning, _root in vocab:
            # A target may carry the article or sit behind a preposition (للريع); the
            # bare stem must still occur in the sentence.
            bare = word[2:] if word.startswith("ال") else word
            head = bare.split()[0] if bare.split() else bare
            if word not in ar and bare not in ar and head not in ar:
                fail(f"{lesson['id']}: vocabulary target {word!r} is not inside its sentence")
        if any(0x0600 <= ord(ch) <= 0x06FF or 0x0750 <= ord(ch) <= 0x077F or 0xFB50 <= ord(ch) <= 0xFEFF for ch in pron):
            fail(f"{lesson['id']}: pronunciation must stay Latin-only, got {pron[:40]!r}")
        length = len(tokens(ar))
        if not 12 <= length <= 24:
            fail(f"{lesson['id']} s{index}: {length} words is outside the C1 band 12-24")
        sentences.append({
            "id": sentence_id(lesson, index),
            "ar": ar,
            "fa": fa,
            "pronunciation": pron,
            "pattern": pattern,
            "vocabulary": [{"word": word, "meaning": meaning, "root": root} for word, meaning, root in vocab],
        })

    dialogue = [
        {"speaker": speaker, "ar": ar, "fa": fa, "pronunciation": pron}
        for speaker, ar, fa, pron in lesson["dialogue"]
    ]
    if len(dialogue) < 4:
        fail(f"{lesson['id']}: a C1 lesson needs an authored scene of at least four turns")

    return {
        "id": lesson["id"],
        "levelId": LEVEL_ID,
        "order": lesson["order"],
        "section": "fluency",
        "unitId": lesson["unit"][0],
        "unitTitle": lesson["unit"][1],
        "unitTitleAr": lesson["unit"][2],
        "title": lesson["title"],
        "subtitle": lesson["subtitle"],
        "goal": lesson["goal"],
        "situation": lesson["situation"],
        "teachingFa": teaching(lesson),
        "durationMinutes": 13 if lesson["order"] == 14 else 12,
        "sentences": sentences,
        "dialogue": dialogue,
    }


def build_checks(all_lessons: list[dict]) -> None:
    """Four authored checks per lesson: one per skill, distractors from other lessons."""
    for position, lesson in enumerate(all_lessons):
        sentences = lesson["sentences"]
        other = all_lessons[(position + 3) % len(all_lessons)]["sentences"]
        other2 = all_lessons[(position + 7) % len(all_lessons)]["sentences"]
        checks = []

        listening = sentences[0]
        fa_options = [listening["fa"], other[1]["fa"], other2[2]["fa"]]
        checks.append({
            "id": f"{lesson['id']}-c-listening",
            "skill": "listening",
            "prompt": "جمله را بشنو؛ کدام معنی درست است؟",
            "audio": listening["ar"],
            "options": fa_options,
            "answers": [listening["fa"]],
            "explanation": f"«{listening['ar']}» یعنی: {listening['fa']}",
        })

        reading = sentences[1]
        checks.append({
            "id": f"{lesson['id']}-c-reading",
            "skill": "reading",
            "prompt": "این جمله را بخوان؛ معنای دقیق آن کدام است؟",
            "source": reading["ar"],
            "options": [other2[3]["fa"], reading["fa"], other[4]["fa"]],
            "answers": [reading["fa"]],
            "explanation": f"واژهٔ کلیدی جمله «{reading['vocabulary'][0]['word']}» است: {reading['vocabulary'][0]['meaning']}",
        })

        grammar = sentences[2]
        checks.append({
            "id": f"{lesson['id']}-c-grammar",
            "skill": "grammar",
            "prompt": f"در جملهٔ «{grammar['ar']}» کدام ساختار به کار رفته است؟",
            "options": [other[5]["pattern"], grammar["pattern"], other2[6]["pattern"]],
            "answers": [grammar["pattern"]],
            "explanation": f"ساختار این جمله: {grammar['pattern']}",
        })

        writing = sentences[3]
        checks.append({
            "id": f"{lesson['id']}-c-writing",
            "skill": "writing",
            "prompt": f"کدام جمله برای موقعیت «{lesson['title']}» مناسب‌تر است؟",
            "options": [writing["ar"], other[7]["ar"], other2[0]["ar"]],
            "answers": [writing["ar"]],
            "explanation": "جملهٔ درست از همان سطح و همان موضوع درس است؛ دو گزینهٔ دیگر از درس‌های دیگر آمده‌اند.",
        })

        for check in checks:
            if len(set(check["options"])) != 3:
                fail(f"{lesson['id']}: check options must be distinct")
            if check["answers"][0] not in check["options"]:
                fail(f"{lesson['id']}: the answer must be one of the options")
        lesson["checks"] = checks


def build_skills(lesson: dict) -> list[dict]:
    first, second, third = lesson["sentences"][3], lesson["sentences"][4], lesson["sentences"][5]
    return [
        {
            "kind": "listening",
            "passage": first["ar"],
            "promptFa": "پیام اصلی این جمله چیست؟",
            "choices": [first["fa"], second["fa"], third["fa"]],
            "correctIndex": 0,
            "explanationFa": f"«{first['vocab'][0][0]}» یعنی {first['vocab'][0][1]}.",
        },
        {
            "kind": "reading",
            "passage": f"{second['ar']} {third['ar']}",
            "promptFa": "کدام معنا با این دو جمله می‌خواند؟",
            "choices": [second["fa"], first["fa"], third["fa"]],
            "correctIndex": 0,
            "explanationFa": f"جملهٔ اول را با «{second['pattern']}» بخوان؛ کلید معنا همان است.",
        },
    ]


PASSAGES = pathlib.Path(__file__).parent / "skill-passages.json"


def arabic_tokens(text: str) -> str:
    bare = "".join(ch for ch in text if not ("\u064B" <= ch <= "\u065F" or ch in "\u0670\u0640"))
    return " ".join(re.findall(r"[\u0621-\u064A]+", bare))


def apply_skill_overrides(authored: list) -> dict:
    """Authored C1 skill messages, validated against their own lesson."""
    data = json.loads(PASSAGES.read_text(encoding="utf-8"))
    overrides = {key: value for key, value in data.items() if not key.startswith("_")}
    if set(overrides) != {lesson["id"] for lesson in authored}:
        fail("skill passages must cover exactly the authored lessons")
    skills = {}
    for lesson in authored:
        keywords = set()
        for sentence in lesson["sentences"]:
            for word, _meaning, _root in sentence["vocab"]:
                keywords.update(token for token in arabic_tokens(word).split() if len(token) >= 3)
        previous = {item["kind"]: item["passage"] for item in build_skills(lesson)}
        tasks = []
        for kind in ("listening", "reading"):
            task = overrides[lesson["id"]].get(kind)
            if not task:
                fail(f"{lesson['id']}: missing {kind} passage")
            for field in ("passage", "promptFa", "explanationFa"):
                if not task.get(field):
                    fail(f"{lesson['id']}: {kind} is missing {field}")
            choices = task["choices"]
            if len(choices) != 3 or len(set(choices)) != 3:
                fail(f"{lesson['id']}: {kind} needs three distinct choices")
            if task["answer"] not in choices:
                fail(f"{lesson['id']}: {kind} answer is not one of the choices")
            passage = f" {arabic_tokens(task['passage'])} "
            met = {keyword for keyword in keywords if f" {keyword} " in passage}
            if len(met) < 2:
                fail(f"{lesson['id']}: {kind} recycles {len(met)} keyword(s); at least two are required")
            # The message that already existed stays as the opening: the authored layer
            # must add input, never drop what the learner could already read.
            message = task["passage"]
            if previous.get(kind) and previous[kind] != message:
                message = previous[kind] + " " + message
            tasks.append(
                {
                    "kind": kind,
                    "passage": message,
                    "promptFa": task["promptFa"],
                    "choices": list(choices),
                    "correctIndex": choices.index(task["answer"]),
                    "explanationFa": task["explanationFa"],
                }
            )
        skills[lesson["id"]] = tasks
    return skills


def build_production(lesson: dict) -> dict:
    return {
        "speaking": f"دربارهٔ «{lesson['title']}» یک دقیقه صحبت کن: {lesson['goal']}",
        "writing": f"{lesson['hint']} (دست‌کم ۸۰ واژه، با استدلال و یک دیدگاه مخالف.)",
        "checklist": [
            "ادعا، دلیل و نتیجه روشن است",
            "دست‌کم دو ساختار C1 همین درس به کار رفته",
            "یک دیدگاه مخالف آورده و پاسخ داده‌ام",
            "واژگان دقیق و کم‌تکرار، بدون تکرار واژهٔ پرکاربرد",
        ],
        "minWords": 80,
    }


def emit(path: pathlib.Path, header: str, payload: str) -> None:
    path.write_text(header + payload, encoding="utf-8")


def main() -> None:
    authored = LESSONS_A + LESSONS_B
    lessons = [build_lesson(lesson, number) for number, lesson in enumerate(authored, start=1)]
    if len(lessons) != 14:
        fail(f"expected 14 lessons, got {len(lessons)}")
    build_checks(lessons)
    for lesson in lessons:
        if len(lesson["sentences"]) != 8:
            fail(f"{lesson['id']}: expected eight sentences")

    head = "// Generated by docs/iraqi-c1-design/runtime/generate.py; edit the authoring sources.\n"
    emit(ROOT / "lib/iraqi/c1Part1.ts", head + "import type {IraqiLesson} from './content';\n\n",
         "export const IRAQI_C1_PART1: IraqiLesson[] = " + json.dumps(lessons[:7], ensure_ascii=False, indent=2) + ";\n")
    emit(ROOT / "lib/iraqi/c1Part2.ts", head + "import type {IraqiLesson} from './content';\n\n",
         "export const IRAQI_C1_PART2: IraqiLesson[] = " + json.dumps(lessons[7:], ensure_ascii=False, indent=2) + ";\n")

    skills = apply_skill_overrides(authored)
    emit(ROOT / "lib/iraqi/c1Skills.generated.ts",
         head + "import type {A1SkillTask} from '../languages/a1Skills';\n\n",
         "export const IRAQI_C1_SKILLS: Readonly<Record<string, readonly A1SkillTask[]>> = "
         + json.dumps(skills, ensure_ascii=False, indent=2) + ";\n")

    production = {built["id"]: build_production(source) for source, built in zip(authored, lessons)}
    emit(ROOT / "lib/iraqi/c1Production.generated.ts",
         head + "import type {ProductionPrompt} from '../productionPrompt';\n\n",
         "export const IRAQI_C1_PRODUCTION: Readonly<Record<string, ProductionPrompt>> = "
         + json.dumps(production, ensure_ascii=False, indent=2) + ";\n")

    lengths = [len(tokens(s["ar"])) for lesson in lessons for s in lesson["sentences"]]
    avg = sum(lengths) / len(lengths)
    if avg < 14:
        fail(f"average sentence length {avg:.2f} is below the C1 floor of 14 words")
    print(
        f"iraqi-c1: {len(lessons)} lessons, {len(lengths)} sentences, "
        f"avg {avg:.2f} words (min {min(lengths)}, max {max(lengths)}), "
        f"{sum(len(v) for v in skills.values())} skill tasks, {len(production)} production prompts"
    )


if __name__ == "__main__":
    main()
