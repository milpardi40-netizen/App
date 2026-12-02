"""Shared collector for the Arabic A1 authoring: stable IDs come from the frozen inventory."""
import json
from pathlib import Path

LESSONS = []


def add(number, module, pre, deps, goal, grammar, caution, production, rows, scene, listen, read, contrast):
    before = json.loads((Path(__file__).parents[3] / 'scripts/fixtures/arabic-a1-before.json').read_text())
    old = next(l for l in before['core'] if l['id'].startswith(f'ar-a1-{number:02d}-'))
    bank = [r.split(' | ') for r in rows.strip().splitlines()]
    turns = [r.split(' | ') for r in scene.strip().splitlines()]
    assert len(bank) == 8 and all(len(r) == 5 for r in bank), number
    assert len(turns) == len(old['dialogue']) and all(len(r) == 2 for r in turns), number
    LESSONS.append(dict(id=old['id'], number=number, module=module, preA1Numbers=pre,
                        prerequisiteNumbers=deps, outcomeFa=goal, grammarFa=grammar,
                        cautionFa=caution, productionFa=production, rows=bank,
                        scene=turns, listening=listen, reading=read, contrast=contrast))
