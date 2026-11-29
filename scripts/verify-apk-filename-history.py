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

# Retention fallback uses only a successful official workflow, preserving all
# binary signature/manifest/replacement gates. Exercise it without a network/SDK.
import hashlib
import io
import json
import os
import tempfile
from types import SimpleNamespace
from unittest.mock import patch
import zipfile

repo = 'milpardi40-netizen/App'
trusted = {'conclusion': 'success', 'path': '.github/workflows/apk-requested.yml',
           'head_repository': {'full_name': repo}, 'event': 'workflow_dispatch'}
assert module.trusted_artifact_run(trusted, repo)
for change in [{'conclusion': 'failure'}, {'path': 'unrelated.yml'}, {'head_repository': None},
               {'head_repository': {'full_name': 'fork/App'}}, {'event': 'pull_request'}]:
    assert not module.trusted_artifact_run({**trusted, **change}, repo)
name = 'login.2update.apk'
apk_bytes = b'fixture APK bytes; no install asserted'
def make_zip(checksum):
    stream = io.BytesIO()
    with zipfile.ZipFile(stream, 'w') as archive:
        archive.writestr(name, apk_bytes)
        archive.writestr(name + '.sha256', checksum + '  ' + name + '\n')
    return stream.getvalue()
zip_bytes = make_zip(hashlib.sha256(apk_bytes).hexdigest())
artifacts = [
    {'id': 103, 'name': name, 'workflow_run': {'id': 43}, 'digest': 'sha256:' + hashlib.sha256(zip_bytes).hexdigest()},
    {'id': 102, 'name': name, 'workflow_run': {'id': 42}, 'digest': 'sha256:' + hashlib.sha256(zip_bytes).hexdigest()},
    {'id': 101, 'name': name, 'workflow_run': {'id': 41}, 'digest': 'sha256:' + hashlib.sha256(zip_bytes).hexdigest()},
]
def fake_output(*args, **kwargs):
    if '--paginate' in args:
        return '\n'.join(json.dumps(a) for a in artifacts)
    if '/runs/' in str(args[-1]):
        return json.dumps({**trusted, 'conclusion': 'failure' if str(args[-1]).endswith('/43') else 'success'})
    if 'badging' in args:
        return "package: name='com.devicecontrol.milolang2' versionCode='137' versionName='1.0.137'"
    raise AssertionError(args)
def fake_download(args, stdout, **kwargs):
    stdout.write(zip_bytes)
    return SimpleNamespace(returncode=0)
previous_cwd = Path.cwd()
try:
    with tempfile.TemporaryDirectory() as temporary, patch.dict(os.environ, {'GITHUB_RUN_ID': '99', 'ANDROID_HOME': '/fake-sdk'}), patch.object(module, 'output', fake_output), patch.object(module.subprocess, 'run', fake_download):
        os.chdir(temporary)
        selected = module.artifact_baselines(repo, 'login.MiloLang.3.apk', 1)
        assert len(selected) == 1 and selected[0][1] == 137
        assert '102' in selected[0][2] and selected[0][0].read_bytes() == apk_bytes
        artifacts[1]['digest'] = 'sha256:' + '0' * 64
        try:
            module.artifact_baselines(repo, 'login.MiloLang.3.apk', 1)
            raise AssertionError('Bad archive digest accepted')
        except SystemExit:
            pass
        zip_bytes = make_zip('0' * 64)
        artifacts[1]['digest'] = 'sha256:' + hashlib.sha256(zip_bytes).hexdigest()
        try:
            module.artifact_baselines(repo, 'login.MiloLang.3.apk', 1)
            raise AssertionError('Bad APK checksum accepted')
        except SystemExit:
            pass
finally:
    os.chdir(previous_cwd)
print('PASS: pruned-release fallback provenance, failed/fork/unrelated runs rejected, ZIP digest and inner APK checksum gates.')
