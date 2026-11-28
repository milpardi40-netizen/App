#!/usr/bin/env python3
"""Offline rename/legacy-baseline regression. Does not claim a real APK install."""
import ast
import importlib.util
from pathlib import Path
import subprocess

path = Path('.github/scripts/verify-apk-upgrades.py')
spec = importlib.util.spec_from_file_location('apk_upgrades', path)
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)
expected = {
    'MiloLang.apk': 'com.devicecontrol.milofive',
    'login.MiloLang.apk': 'com.devicecontrol.milomultilang',
    'MiloLang.3.apk': 'com.devicecontrol.companion',
    'login.MiloLang.3.apk': 'com.devicecontrol.milolang2',
    'english.apk': 'com.devicecontrol.miloenglish',
    'AdminApp.apk': 'com.devicecontrol.miloadmin',
}
assert module.PACKAGES == expected
baseline = ast.parse(subprocess.check_output(['git', 'show', 'HEAD:.github/scripts/verify-apk-upgrades.py'], text=True))
old_packages = next(ast.literal_eval(n.value) for n in baseline.body if isinstance(n, ast.Assign) and any(isinstance(t, ast.Name) and t.id == 'PACKAGES' for t in n.targets))
# On both sides of the rename (including after commit), packages stay identical.
assert set(old_packages.values()) == set(expected.values())
for name, pkg in expected.items():
    legacy = module.LEGACY_ASSETS.get(name, name)
    assert old_packages.get(legacy, old_packages.get(name)) == pkg
    def asset(filename):
        return {'name': filename, 'size': 1, 'digest': 'fixture-only'}
    legacy_asset, renamed_asset = asset(legacy), asset(name)
    assert module.published_baselines([], name, 2) == []
    assert module.published_baselines([(80, {legacy: legacy_asset})], name, 1) == [(80, legacy_asset)]
    history = [(80, {legacy: legacy_asset}), (82, {name: renamed_asset}), (81, {legacy: legacy_asset})]
    assert module.published_baselines(history, name, 2) == [(82, renamed_asset), (81, legacy_asset)]
    assert module.published_baselines(history, name, 1) == [(82, renamed_asset)]
    assert module.published_baselines([(82, {legacy: legacy_asset, name: renamed_asset})], name, 2) == [(82, renamed_asset)]
assert module.published_baselines([(90, {'unrelated.apk': asset('unrelated.apk')})], 'MiloLang.apk', 2) == []
print('PASS: six unchanged package identities; old/new/mixed/absent baseline selection and same-release deduplication.')
