#!/usr/bin/env python3
"""Fail the build if any of the six removed payload categories returns."""
import collections
import hashlib
import importlib.util
import json
import os
from pathlib import Path
import subprocess
import sys
import zipfile

ROOT = Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location('payload_audit', ROOT / 'scripts/audit-apk-payload.py')
audit = importlib.util.module_from_spec(spec)
spec.loader.exec_module(audit)
apk = Path(sys.argv[1])
admin = os.getenv('MILO_ADMIN_APP') == 'true' or os.getenv('EXPO_PUBLIC_MILO_ADMIN_APP') == 'true'
scope = set() if admin else set(os.environ['EXPECTED_SCOPE'].split(','))
markers = {'en':'prea1-01-s1','ru':'ru-a1-introducing-yourself','tr':'tr1-009',
           'de':'de-a1-greetings-s1','fr':'fr-a1-greetings-s1','es':'es-a1-greetings-s1','ar':'ar-p1-01-s1'}
old = json.loads((ROOT / 'reports/apk191-payload-audit.json').read_text())['apks'][0]
splash = {g['sha256'] for g in old['duplicatePayloadGroups'] if g['rawEach'] in [735986,498757,265450,155591,72261]}
assert len(splash) == 5
with zipfile.ZipFile(apk) as z:
    b = z.read('assets/index.android.bundle')
    def has(token):
        return token.encode() in b or token.encode('utf-16-le') in b
    assert z.getinfo('assets/index.android.bundle').compress_type == zipfile.ZIP_DEFLATED, 'Bundle must be compressed'
    for lang, marker in markers.items():
        assert has(marker) == (lang in scope), f'Wrong curriculum payload: {lang}'
    assert has('historical-source-225-1') == ('ru' in scope), 'Wrong travel curriculum payload'
    assert has('./admin/_layout.tsx') == admin, 'Wrong management route payload'
    for marker in ['battery_level','remote_commands','./permissions.tsx']:
        assert not has(marker), f'Legacy runtime returned: {marker}'
    digests = collections.Counter()
    fonts = []
    scan_count = 0
    scans = {hashlib.sha256(p.read_bytes()).hexdigest() for p in (ROOT/'assets/russian-travel-source').glob('*.webp')}
    arts = {p.stem.split('-')[1]:hashlib.sha256(p.read_bytes()).hexdigest() for p in (ROOT/'assets/images').glob('language-*-watercolor.jpg')}
    for name in z.namelist():
        value = z.read(name)
        digest = hashlib.sha256(value).hexdigest()
        digests[digest] += 1
        if digest in scans:
            scan_count += 1
        if name.endswith(('.ttf','.otf')):
            font = audit.font_name(value)
            fonts.append(font)
            assert font.get('postscript') not in ['Inter-ExtraBold','Beiruti-Black'], font
    for lang, digest in arts.items():
        assert (digests[digest] > 0) == (lang in scope), f'Wrong language artwork payload: {lang}'
    assert scan_count == (236 if 'ru' in scope else 0), f'Wrong source scan count: {scan_count}'
    for digest in splash:
        assert digests[digest] == 1, f'Splash changed or duplicated: {digest} count={digests[digest]}'
    assert len(fonts) == 8, f'Expected eight used font faces: {len(fonts)}'
# Native merged manifest: source configuration alone does not prove absence.
sdk = Path(os.environ.get('ANDROID_HOME') or os.environ.get('ANDROID_SDK_ROOT') or '/usr/local/lib/android/sdk')


def permission_dump():
    """Read the merged manifest with whichever SDK tool the runner ships.

    The image occasionally drops `aapt` from the newest build-tools, which used
    to crash this gate with an opaque IndexError; try every known reader and
    only fail when none of them is available.
    """
    errors = []
    readers = (
        ('build-tools/*/aapt', ('dump', 'permissions')),
        ('build-tools/*/aapt2', ('dump', 'permissions')),
        ('cmdline-tools/*/bin/apkanalyzer', ('manifest', 'permissions')),
    )
    for pattern, args in readers:
        for tool in sorted(sdk.glob(pattern), reverse=True):
            try:
                return subprocess.check_output([str(tool), *args, str(apk)], text=True, stderr=subprocess.DEVNULL)
            except Exception as exc:  # noqa: BLE001 - try the next reader
                errors.append(f'{tool}: {exc}')
    raise SystemExit('cannot inspect the merged manifest, no aapt/aapt2/apkanalyzer worked: ' + ' | '.join(errors[:3]))


permissions = permission_dump()
for permission in ['ACCESS_COARSE_LOCATION','ACCESS_FINE_LOCATION','ACCESS_BACKGROUND_LOCATION']:
    assert permission not in permissions, f'Location permission returned: {permission}'
print(json.dumps({'apk':apk.name,'bytes':apk.stat().st_size,'scope':sorted(scope),'admin':admin,
                  'compressedBundle':True,'fontFaces':len(fonts),'sourcePages':scan_count,
                  'originalSplashHashesRetainedOnce':5,'sixPayloadCategories':'PASS'}))
