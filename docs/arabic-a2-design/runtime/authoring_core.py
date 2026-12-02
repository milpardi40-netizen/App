"""Shared collector for the Emirati A2 authoring; stable IDs and scene lengths come from the frozen inventory."""
import json
from pathlib import Path

FIXTURE = json.loads((Path(__file__).parents[3] / 'scripts/fixtures/arabic-a2-before.json').read_text())
LESSONS = []


def add(number, module, goal, grammar, caution, production, rows, scene, listen, read, contrast):
    old = next(l for l in FIXTURE['lessons'] if l['order'] == number)
    bank = [r.split(' | ') for r in rows.strip().splitlines()]
    turns = [r.split(' | ') for r in scene.strip().splitlines()]
    assert len(bank) == 8 and all(len(r) == 5 for r in bank), number
    assert len(turns) == old['dialogueLength'] and all(len(r) == 2 for r in turns), number
    LESSONS.append(dict(id=old['id'], number=number, module=module, title=old['title'],
                        unitId=old['unitId'], unitTitle=old['unitTitle'], unitTitleAr=old['unitTitleAr'],
                        sentenceIds=old['sentenceIds'], checks=old['checks'],
                        outcomeFa=goal, grammarFa=grammar, cautionFa=caution,
                        productionFa=production, rows=bank, scene=turns,
                        listening=listen, reading=read, contrast=contrast))
