#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Emit lib/arabic/b2Sequenced.generated.ts from the authored Emirati B2 sources.

The generator is the only writer of the generated file, and it refuses to emit
unless every invariant the runtime guards later check already holds here:
eight stable sentence ids, the committed dialogue and check shapes, harakat,
Latin-only reading aids, and vocabulary targets that are literal substrings of
their own sentence.
"""
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from content_a import LESSONS_A  # noqa: E402
from content_b import LESSONS_B  # noqa: E402

ROOT = Path(__file__).resolve().parents[3]
DIALOGUE_PRON = json.loads((Path(__file__).parent / 'dialogue-pron.json').read_text(encoding='utf-8'))
FIXTURE = ROOT / "scripts/fixtures/arabic-b2-before.json"
OUT = ROOT / "lib/arabic/b2Sequenced.generated.ts"

HARAKAT = re.compile(r"[\u064b-\u0652]")
ARABIC = re.compile(r"[\u0600-\u06ff]")
LISTENING_NOTE = (
    "شنیدن: در B2 آهنگ استدلال را بشنو: مکث پیش از «بَسْ»، تکیه روی «مَا» و بالا رفتن آهنگ در «صَحِيحْ إِنْ». "
    "آوانویسی لاتین شکل کامل کلمه را نشان می‌دهد، نه تلفظ روان را؛ الگوی تکیه را از صوت برنامه بگیر."
)


def strip(text: str) -> str:
    return re.sub(r"[\u064b-\u065f\u0670\u0640]", "", text)


def fail(message: str) -> None:
    raise SystemExit("Arabic B2 authoring error: " + message)


PASSAGES = Path(__file__).parent / "skill-passages.json"


def arabic_tokens(text: str) -> str:
    return " ".join(re.findall(r"[\u0621-\u064A]+", strip(text)))


def apply_passages(lessons: list) -> None:
    """Replace the derived skill messages with the authored B1 passages.

    The authored file stays the only writer of task text: every lesson has to be
    covered exactly once, every task keeps three distinct choices with its answer
    among them, and every passage has to recycle at least two of its own targets.
    """
    data = json.loads(PASSAGES.read_text(encoding="utf-8"))
    overrides = {key: value for key, value in data.items() if not key.startswith("_")}
    by_id = {lesson["id"]: lesson for lesson in lessons}
    if set(overrides) != set(by_id):
        fail("skill passages must cover exactly the authored lessons")

    for lesson_id, lesson in by_id.items():
        existing = {task["kind"]: task for task in lesson.get("skills", [])}
        targets = {
            arabic_tokens(word)
            for sentence in lesson["sentences"]
            for word, _meaning, _root in sentence["vocab"]
        }
        targets.discard("")
        tasks = []
        for kind in ("listening", "reading"):
            task = overrides[lesson_id].get(kind)
            if not task:
                fail(f"{lesson_id}: missing {kind} passage")
            for field in ("passage", "promptFa", "explanationFa"):
                if not task.get(field):
                    fail(f"{lesson_id}: {kind} is missing {field}")
            choices = task["choices"]
            if len(choices) != 3 or len(set(choices)) != 3:
                fail(f"{lesson_id}: {kind} needs three distinct choices")
            if task["answer"] not in choices:
                fail(f"{lesson_id}: {kind} answer is not one of the choices")
            # The authored B2 message that already existed stays as the opening of the
            # message: the longer passage must add input, never drop the shorter one.
            previous = (existing.get(kind) or {}).get("passage", "").strip()
            message = task["passage"].strip()
            if previous and previous != message:
                message = previous + " " + message
            passage = f" {arabic_tokens(message)} "
            met = {target for target in targets if f" {target} " in passage}
            if len(met) < 2:
                fail(f"{lesson_id}: {kind} recycles {len(met)} target(s); at least two are required")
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
        lesson["skills"] = tasks

def teaching(lesson: dict) -> str:
    words = []
    seen = set()
    for sentence in lesson["sentences"]:
        for word, meaning, _root in sentence["vocab"]:
            if word in seen:
                continue
            seen.add(word)
            words.append(f"{word} = {meaning}")
    return "\n".join(
        [
            f"هدف: {lesson['goal']}",
            f"بازیابی آغاز: {lesson['review']}",
            f"دستور در کاربرد: {lesson['grammar']}",
            lesson["grammar_detail"],
            "واژگان نمونه: " + "؛ ".join(words[:8]),
            f"صورت‌های لازم پیش از تمرین: {lesson['forms']}",
            f"مرز سطح: {lesson['ceiling']}",
            LISTENING_NOTE,
            f"تولید اختیاری: {lesson['production_hint']}",
        ]
    )


def main() -> None:
    lessons = LESSONS_A + LESSONS_B
    apply_passages(lessons)
    fixture = json.loads(FIXTURE.read_text())
    by_order = {row["order"]: row for row in fixture["lessons"]}
    if len(lessons) != 14:
        fail(f"expected 14 lessons, found {len(lessons)}")

    content, skills, production = {}, {}, {}
    checked = 0

    for lesson in lessons:
        order = lesson["order"]
        before = by_order.get(order)
        if not before or before["id"] != lesson["id"]:
            fail(f"lesson {order} id does not match the committed inventory")
        prefix = "-".join(lesson["id"].split("-")[:3])
        if len(lesson["sentences"]) != 8:
            fail(f"{lesson['id']}: expected 8 sentences")
        if len(lesson["dialogue"]) != before["dialogueLength"]:
            fail(f"{lesson['id']}: dialogue must keep {before['dialogueLength']} turns")
        if [c["skill"] for c in lesson["checks"]] != [c["skill"] for c in before["checks"]]:
            fail(f"{lesson['id']}: check skills must keep the committed order")

        sentences = []
        for index, (sentence, sentence_id) in enumerate(zip(lesson["sentences"], before["sentenceIds"]), 1):
            expected_id = f"{prefix}-s{index}"
            if sentence_id != expected_id:
                fail(f"{lesson['id']}: unexpected stable sentence id {sentence_id}")
            if not HARAKAT.search(sentence["ar"]):
                fail(f"{sentence_id}: Arabic must carry harakat")
            if ARABIC.search(sentence["pron"]):
                fail(f"{sentence_id}: pronunciation must stay Latin-only")
            if not sentence["vocab"]:
                fail(f"{sentence_id}: at least one vocabulary target")
            vocab = []
            for word, meaning, root in sentence["vocab"]:
                if strip(word) not in strip(sentence["ar"]):
                    fail(f"{sentence_id}: target {word} is not inside its sentence")
                item = {"word": word, "meaning": meaning, "core": True}
                if root:
                    item["root"] = root
                vocab.append(item)
            sentences.append(
                {
                    "id": sentence_id,
                    "ar": sentence["ar"],
                    "arPlain": strip(sentence["ar"]),
                    "fa": sentence["fa"],
                    "pronunciation": sentence["pron"],
                    "pattern": sentence["pattern"],
                    "vocabulary": vocab,
                }
            )
        if len({strip(s["ar"]) for s in sentences}) != 8:
            fail(f"{lesson['id']}: eight distinct sentences required")
        if len({s["fa"] for s in sentences}) != 8:
            fail(f"{lesson['id']}: eight distinct meanings required")

        dialogue = []
        for speaker, ar, fa in lesson["dialogue"]:
            pron = DIALOGUE_PRON.get(ar)
            if not pron:
                fail(f"{lesson['id']}: scene turn has no reading aid: {ar[:40]}")
            dialogue.append({"speaker": speaker, "ar": ar, "fa": fa, "pronunciation": pron})
        checks = []
        for check, before_check in zip(lesson["checks"], before["checks"]):
            row = {"id": before_check["id"], "skill": before_check["skill"], "prompt": check["prompt"]}
            if check.get("audio"):
                row["audio"] = check["audio"]
            if check.get("source"):
                row["source"] = check["source"]
            if check.get("options"):
                if len(set(check["options"])) < 3:
                    fail(f"{before_check['id']}: three distinct options required")
                row["options"] = check["options"]
            row["answers"] = check["answers"]
            row["explanation"] = check["explanation"]
            checks.append(row)
            checked += 1

        tasks = []
        for task in lesson["skills"]:
            if task["kind"] not in ("listening", "reading"):
                fail(f"{lesson['id']}: unknown skill kind {task['kind']}")
            if len(task["choices"]) != 3 or len(set(task["choices"])) != 3:
                fail(f"{lesson['id']}: skill tasks need three distinct choices")
            if not 0 <= task["correctIndex"] < 3:
                fail(f"{lesson['id']}: correct index out of range")
            tasks.append({key: task[key] for key in ("kind", "passage", "promptFa", "choices", "correctIndex", "explanationFa")})
        if [t["kind"] for t in tasks] != ["listening", "reading"]:
            fail(f"{lesson['id']}: one listening and one reading task")

        prompt = lesson["production"]
        if not prompt["speaking"] or not prompt["writing"] or len(prompt["checklist"]) < 3:
            fail(f"{lesson['id']}: production prompt incomplete")

        unit_id, unit_title, unit_title_ar = lesson["unit"]
        content[lesson["id"]] = {
            "title": lesson["title"],
            "order": order,
            "section": lesson["section"],
            "unitId": unit_id,
            "unitTitle": unit_title,
            "unitTitleAr": unit_title_ar,
            "subtitle": lesson["subtitle"],
            "goal": lesson["goal"],
            "situation": "هدف: " + lesson["goal"] + " " + lesson["situation"],
            "teachingFa": teaching(lesson),
            "sentences": sentences,
            "dialogue": dialogue,
            "checks": checks,
        }
        skills[lesson["id"]] = tasks
        production[lesson["id"]] = {
            "speaking": prompt["speaking"],
            "writing": prompt["writing"],
            "minWords": prompt["minWords"],
            "checklist": prompt["checklist"],
        }

    header = (
        "// Generated by docs/arabic-b2-design/runtime/generate.py; edit authoring sources.\n"
        "import type {ArabicLesson} from './content';\n"
        "import type {A1SkillTask} from '../languages/a1Skills';\n"
        "import type {ProductionPrompt} from '../productionPrompt';\n"
    )
    content_type = (
        "export const ARABIC_B2_CONTENT: Readonly<Record<string, Pick<ArabicLesson, 'title'|'order'|'section'|"
        "'unitId'|'unitTitle'|'unitTitleAr'|'subtitle'|'goal'|'situation'|'teachingFa'|'sentences'|'dialogue'|'checks'>>> = "
    )
    body = (
        header
        + content_type
        + json.dumps(content, ensure_ascii=False, indent=2)
        + ";\n"
        + "export const ARABIC_B2_SKILLS: Readonly<Record<string, readonly A1SkillTask[]>> = "
        + json.dumps(skills, ensure_ascii=False, indent=2)
        + ";\n"
        + "export const ARABIC_B2_PRODUCTION: Readonly<Record<string, ProductionPrompt>> = "
        + json.dumps(production, ensure_ascii=False, indent=2)
        + ";\n"
    )
    OUT.write_text(body)
    turns = sum(len(lesson["dialogue"]) for lesson in lessons)
    targets = len({strip(v[0]) for lesson in lessons for s in lesson["sentences"] for v in s["vocab"]})
    print(
        f"Generated Emirati B2: {len(lessons)} lessons/{sum(len(l['sentences']) for l in lessons)} rows/"
        f"{turns} scene turns/{checked} authored checks/{sum(len(v) for v in skills.values())} skills/"
        f"{len(production)} production/{targets} targets; wrote {OUT.relative_to(ROOT)}"
    )


if __name__ == "__main__":
    main()
