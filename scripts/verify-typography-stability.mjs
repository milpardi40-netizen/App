#!/usr/bin/env node
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = file => readFileSync(path.join(root, file), 'utf8');
const walk = directory => readdirSync(path.join(root, directory)).flatMap(name => {
  const relative = path.join(directory, name);
  const full = path.join(root, relative);
  return statSync(full).isDirectory() ? walk(relative) : relative.endsWith('.tsx') ? [relative] : [];
});
let checks = 0;
const check = (value, message) => { assert.ok(value, message); checks += 1; };

const entry = read('index.js');
const layout = read('app/_layout.tsx');
const theme = read('lib/theme.ts');
const pkg = JSON.parse(read('package.json'));
check(pkg.dependencies['@expo-google-fonts/inter'], 'bundled Inter dependency is declared');
check(pkg.dependencies['@expo-google-fonts/beiruti'], 'bundled open-source Beiruti dependency is declared');
check(/Inter_400Regular/.test(layout) && /Inter_600SemiBold/.test(layout) && /Inter_700Bold/.test(layout), 'used Inter regular, semibold and bold faces remain bundled');
check(/Beiruti_500Medium/.test(layout) && /Beiruti_700Bold/.test(layout), 'used Persian medium and bold outlines remain bundled');
check(!/Inter_800ExtraBold|Beiruti_900Black/.test(layout), 'unreferenced font weights cannot return to the bundle');
check(/fontFamily:\s*'Beiruti'/.test(theme) && /numberFontFamily:\s*'Beiruti'/.test(theme), 'Persian copy and Persian digits use Beiruti');
check(/I18nManager\.allowRTL\(false\)/.test(entry) && /I18nManager\.forceRTL\(false\)/.test(entry)
  && !/I18nManager\.(?:allowRTL|forceRTL)\(true\)/.test(entry + layout),
  'entry point and root layout cannot alternate native direction between launches');
check(/latinFontFamily:[^\n]*Times New Roman[^\n]*serif/.test(theme), 'shared non-Persian typography prefers system Times with a serif fallback');
check(/allowFontScaling:\s*false/.test(layout) && /maxFontSizeMultiplier:\s*1/.test(layout), 'OEM/user font scaling cannot destabilize layouts');
check(/includeFontPadding:\s*false/.test(layout) && /textBreakStrategy:\s*'simple'/.test(layout), 'Android OEM font padding and line-breaking differences are neutralized');

createRequire(import.meta.url)('./verify-localized-text.cjs');

const missing = [];
for (const file of [...walk('app'), ...walk('components')]) {
  const lines = read(file).split('\n');
  lines.forEach((line, index) => {
    if (!line.includes("writingDirection: 'ltr'") && !line.includes("writingDirection:'ltr'")) return;
    const nearby = lines.slice(Math.max(0, index - 14), index + 1).join('\n');
    if (!line.includes('fontFamily') && !nearby.includes('fontFamily: Typography.latinFontFamily') && !nearby.includes('fontFamily: Typography.numberFontFamily') && !nearby.includes('...latinFont')) {
      missing.push(`${file}:${index + 1}`);
    }
  });
}
check(missing.length === 0, `every explicit LTR style has an explicit font (${missing.join(', ')})`);

// The route files are thin switches now; the chat screen itself lives in the chat feature, and the
// retired Emma coach is a redirect.
const human = read('features/chat/screens/HumanConversation.tsx');
const keyboardAttachment = read('components/KeyboardAttachedView.native.tsx');
const personalSync = read('app/personal-sync.tsx');
const appConfig = read('app.json');
const androidSmoke = read('.github/scripts/android-emulator-smoke-test.sh');
check(/"softwareKeyboardLayoutMode":\s*"resize"/.test(appConfig), 'Android manifest is generated with native keyboard resize');
check(/companionenglish:\/\/\/conversations\/emma/.test(androidSmoke)
  && /mInputShown=true/.test(androidSmoke)
  && /Composer is clipped/.test(androidSmoke),
  'Android release smoke test opens the real keyboard and rejects a clipped composer');
check(/messages:\s*\{\s*flex:\s*1,\s*minHeight:\s*0/.test(human), 'the message list yields all resized height to the composer');
check(/<KeyboardAttachedView[\s\S]*?<View style=\{styles\.answerCard\}>/.test(human), 'the complete answer card and its mode/input controls ride on the keyboard attachment');
check(/answerCard:\s*\{[^}]*flexShrink:\s*0/.test(human), 'the chat answer card retains its full visible height during resize');
check(/KeyboardStickyView/.test(keyboardAttachment) && /offset=\{\{ closed: 0, opened: openedOffset \}\}/.test(keyboardAttachment)
  && /Platform\.OS === 'ios' \? insets\.bottom : 0/.test(keyboardAttachment),
  'the attachment rides the single native keyboard inset (iOS offset by home-indicator inset, Android handled by KeyboardProvider)');
check((human.match(/containsRtlScript/g) || []).length >= 4
  && /rtlText:\s*\{\s*fontFamily:\s*Typography\.fontFamily/.test(human)
  && /ltrText:\s*\{\s*fontFamily:\s*Typography\.latinFontFamily/.test(human),
  'mixed human chat selects the shared font per script');
check((personalSync.match(/fontFamily:\s*Typography\.fontFamily/g) || []).length >= 18
  && (personalSync.match(/fontFamily:\s*Typography\.latinFontFamily/g) || []).length >= 3,
  'personal sync Persian UI and Latin account fields both use shared fonts');
check(!/Platform\.OS === 'android' \? 'height'/.test(human), 'Android native adjustResize is not double-applied');
check(/EmmaDisabled/.test(read('app/conversations/emma.tsx')) && /<Redirect href=/.test(read('app/conversations/emma.tsx')), 'the retired Emma coach route redirects instead of rendering a broken composer');
check(/automaticallyAdjustKeyboardInsets=\{Platform\.OS === 'ios'\}/.test(human), 'iOS scroll insets track the keyboard');
console.log(`${checks} typography and keyboard-stability checks passed.`);
