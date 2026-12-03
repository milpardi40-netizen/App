#!/usr/bin/env python3
"""Flavour header check for a built APK.

Kept as a script (instead of an inline heredoc) so the workflow can wrap it,
print an annotation with the real reason on failure, and so the same check can
be run by hand:

    APK_NAME=MiloLang.apk EXPECTED_PACKAGE=com.devicecontrol.milofive \
    EXPECTED_SCOPE=en,fr,tr,es,de,ar,iq python3 scripts/verify-apk-flavour.py MiloLang.apk
"""
import os
import sys
import zipfile

apk = sys.argv[1] if len(sys.argv) > 1 else os.environ.get('APK_NAME', '')
expected_pkg = os.environ.get('EXPECTED_PACKAGE', '')
expected_scope = os.environ.get('EXPECTED_SCOPE', '')

if not apk or not os.path.exists(apk):
    sys.exit(f'APK not found: {apk!r}')

with zipfile.ZipFile(apk) as archive:
    names = set(archive.namelist())
    if 'AndroidManifest.xml' not in names or not any(n.endswith('classes.dex') for n in names):
        sys.exit(f'{apk}: structure validation failed')
    if 'assets/index.android.bundle' not in names:
        sys.exit(f'{apk}: JS bundle missing')
    bundle = archive.read('assets/index.android.bundle')

text = bundle.decode('utf-8', 'ignore')
if expected_scope and expected_scope not in text:
    sys.exit(f'{apk}: inlined language scope {expected_scope!r} not found in the bundle')

others = [s for s in ('en,ru', 'en,de,fr,tr,es,ar,iq', 'en,fr,tr,es,de,ar,iq', 'en,tr') if s != expected_scope and s in text]
print(f'{apk}: expected_package={expected_pkg} scope={expected_scope} foreign_scopes={others}')
print(f'{apk}: standalone OK ({len(bundle)} bytes of JS)')
