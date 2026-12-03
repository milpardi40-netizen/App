#!/usr/bin/env node
/**
 * Guarantee under test: a learner who reinstalls the open (no-login) app can get their courses back
 * with the e-mail and the six-digit code they wrote down — without exposing anyone else's progress,
 * without deleting the old install's row, and without overwriting what the new install already has.
 */
import assert from 'node:assert/strict';
import path from 'node:path';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = file => readFileSync(path.join(root, file), 'utf8');
let checks = 0;
const check = (condition, message) => { assert.ok(condition, message); checks += 1; };

const sql = read('supabase/migrations/202612030001_device_learner_progress_restore.sql');
const account = read('lib/openLearnerAccount.ts');
const screen = read('app/restore-progress.tsx');
const profile = read('app/profile.tsx');

// 1. Server: proof, throttling, no destructive write, no privilege leak.
check(/extensions\.digest\(clean_code, 'sha256'\)/.test(sql), 'the activation code is stored only as a SHA-256 hash');
check(!/device_code\s+text/.test(sql) && !/p_code\s+text.*RETURNS/.test(sql), 'no plaintext code column exists');
check(/claim_blocked_until/.test(sql) && /interval '15 minutes'/.test(sql) && /claim_failures \+ 1 >= 5/.test(sql),
  'five wrong codes block the profile for fifteen minutes');
check(!/DELETE\s+FROM\s+public\.learning_progress/i.test(sql), 'restoring never deletes a progress row');
check(/ON CONFLICT \(user_id\) DO NOTHING/.test(sql), 'an existing row on the new identity is never overwritten by the copy');
check(/'status', 'merge'/.test(sql) && /'progress', source_row\.progress/.test(sql),
  'when the new identity already has progress the payload is handed over for a union merge');
check(/SECURITY DEFINER/.test(sql) && /SET search_path = ''/.test(sql), 'the functions are definer-safe and search_path pinned');
check(!/DISABLE ROW LEVEL SECURITY|DROP POLICY/i.test(sql) && /REVOKE ALL ON FUNCTION public\.restore_device_learner_progress\(text, text\) FROM PUBLIC, anon/.test(sql)
  && /GRANT EXECUTE ON FUNCTION public\.restore_device_learner_progress\(text, text\) TO authenticated/.test(sql),
  'RLS is untouched and only an authenticated caller may restore');
check(/target\.user_id = caller_id/.test(sql) && /'same-identity'/.test(sql), 'claiming your own row is a no-op');
check(/DROP FUNCTION IF EXISTS public\.register_device_learner\(text, text, text, text\)/.test(sql),
  'the old four-argument registration is dropped so the call is never ambiguous');
check(/COALESCE\(EXCLUDED\.device_code_hash, public\.app_user_profiles\.device_code_hash\)/.test(sql),
  're-registering without a code keeps the hash already proved');
check(/RESTORE_UNAVAILABLE/.test(sql), 'a profile that never stored a code cannot be claimed');
check(!/GRANT EXECUTE[^;]*TO (anon|public)/i.test(sql), 'no anonymous execute grant');

// 2. Client: the code is sent, the answer is merged, nothing is cleared.
check(/p_code: profile\.code/.test(account), 'registration sends the activation code (hashed on the server)');
check(/restore_device_learner_progress/.test(account) && /p_email: cleanEmail/.test(account),
  'the restore call sends the e-mail and code the learner typed');
check(/await mergeRemoteEnglishProgress\(plan\.english\)/.test(account), 'the English row is union-merged, not written over local progress');
check(/await restoreAccountProgress\(plan\.account\)/.test(account), 'every other course is restored through its own union merge');
check(!/AsyncStorage\.clear|multiRemove\(|localStorage\.clear/.test(account + screen), 'restoring cannot wipe device storage');
check(/set_device_learner_code/.test(account), 'a device profile that predates the migration stores its hash once so it can be recovered later');
check(/beginLocalProfile\(cleanName, email\.trim\(\)\.toLowerCase\(\)\)/.test(screen) && /verifyLocalProfile\(created\.code\)/.test(screen),
  'after a restore the install gets a verified profile again, with a fresh code for next time');
check(/router\.replace\('\/languages'/.test(screen), 'a successful restore lands on the language list');
check(/\/restore-progress/.test(profile), 'the screen is reachable from the profile page');

// 3. Runtime contract of the planner (no network, no course bundle).
const cache = path.join(root, 'node_modules', '.cache', 'progress-restore-test');
mkdirSync(cache, { recursive: true });
const entry = path.join(cache, 'entry.ts');
const output = path.join(cache, 'bundle.mjs');
writeFileSync(entry, `export * from '${path.join(root, 'lib/progressRestore.ts')}';`);
const esbuild = await import('esbuild');
const bundle = await esbuild.build({ entryPoints: [entry], bundle: true, write: false, format: 'esm', platform: 'node', target: 'node22', logLevel: 'silent' });
writeFileSync(output, bundle.outputFiles[0].text);
const api = await import(output);

const copied = api.planDeviceRestore({
  status: 'copied',
  full_name: 'Sara',
  progress: { completedLessonIds: ['a'] },
  language_progress: { account_progress_v1: { schema: 1, stores: { ar: '{}' } } },
});
check(copied.outcome === 'copied' && copied.fullName === 'Sara', 'a copied row is recognised and carries the profile name');
check(!!copied.english && !!copied.account, 'both the English row and the other courses are handed to the app');
check(api.planDeviceRestore({ status: 'empty', progress: {} }).english === null, 'an empty English row is not treated as progress');
check(api.planDeviceRestore({ status: 'merge', language_progress: { other: {} } }).account === null, 'a payload without the account key restores no course blindly');
check(api.planDeviceRestore(null).outcome === 'unknown' && api.planDeviceRestore('nope').outcome === 'unknown', 'a malformed answer restores nothing');
check(api.planDeviceRestore({ status: 'drop-everything' }).outcome === 'unknown', 'an unrecognised status is never trusted');
for (const status of ['copied', 'merge', 'empty', 'same-identity']) {
  const message = api.restoreOutcomeMessage(status);
  check(message.text.length > 10 && message.continueToCourse === true, `${status}: the learner gets an honest message and continues to the course`);
}
check(api.restoreOutcomeMessage('unknown').continueToCourse === false, 'an unknown outcome keeps the learner on the screen instead of pretending success');

console.log(`Progress restore checks passed: ${checks} guarantees (hashed code, throttled claims, non-destructive copy or union merge, reachable screen).`);
