const assert = require('node:assert/strict');
const fs = require('node:fs');

/**
 * Contract for the conference-room migration and its SQL-editor twin.
 *
 * The room's decisions live in the message log, so the migration only has to add
 * what RLS cannot do from a client: seat a stranger by code, cap the seats, and
 * hand the host over on leave. These checks pin that, plus idempotency and the
 * twin staying in sync.
 */

const migrationPath = 'supabase/migrations/202612050001_conversation_rooms.sql';
const twinPath = 'supabase/SETUP-CONVERSATION-ROOMS-ONCE.sql';
const migration = fs.readFileSync(migrationPath, 'utf8');
const twin = fs.readFileSync(twinPath, 'utf8');

let checks = 0;
const ok = (condition, label) => { assert.ok(condition, label); checks += 1; };

// --- schema -----------------------------------------------------------------
ok(/CHECK \(kind IN \('direct', 'ai', 'group'\)\)/.test(migration), 'group conversations are allowed');
ok(/DROP CONSTRAINT IF EXISTS conversations_kind_check/.test(migration), 'the old two-kind constraint is replaced, not duplicated');
ok(/CREATE TABLE IF NOT EXISTS conversation_rooms/.test(migration), 'the room table is idempotent');
ok(/CREATE TABLE IF NOT EXISTS conversation_room_seats/.test(migration), 'the seat table is idempotent');
ok(/CREATE TABLE IF NOT EXISTS room_invites/.test(migration), 'the invite table is idempotent');
ok(/max_members integer NOT NULL DEFAULT 4 CHECK \(max_members BETWEEN 2 AND 4\)/.test(migration), 'the seat cap is enforced in the database');
ok(/PRIMARY KEY \(conversation_id, user_id\)/.test(migration), 'one seat per learner per room');
ok(/code text UNIQUE NOT NULL CHECK \(code ~ '\^\[0-9\]\{6\}\$'\)/.test(migration), 'room codes are six digits');

// --- RLS --------------------------------------------------------------------
for (const table of ['conversation_rooms', 'conversation_room_seats', 'room_invites']) {
  ok(new RegExp(`ALTER TABLE ${table} ENABLE ROW LEVEL SECURITY`).test(migration), `${table} has RLS enabled`);
  ok(new RegExp(`CREATE POLICY \\w+ ON ${table} FOR SELECT TO authenticated`).test(migration), `${table} is readable by members only`);
}
ok(/is_conversation_member\(conversation_id\)/.test(migration), 'the shipped membership helper is reused');
ok(/CREATE POLICY profiles_read_room_members ON profiles/.test(migration), 'co-members can see each other display name');

// --- RPCs -------------------------------------------------------------------
for (const fn of ['create_room_invite', 'join_room_by_code', 'leave_conversation_room']) {
  ok(new RegExp(`CREATE OR REPLACE FUNCTION ${fn}\\(`).test(migration), `${fn} exists`);
  ok(new RegExp(`REVOKE ALL ON FUNCTION ${fn}\\([^)]*\\) FROM PUBLIC`).test(migration), `${fn} is not public`);
  ok(new RegExp(`GRANT EXECUTE ON FUNCTION ${fn}\\([^)]*\\) TO authenticated`).test(migration), `${fn} is granted to signed-in learners`);
  const body = migration.slice(migration.indexOf(`CREATE OR REPLACE FUNCTION ${fn}(`));
  ok(/SECURITY DEFINER/.test(body.slice(0, 400)), `${fn} runs as definer so a stranger can be seated`);
  ok(/SET search_path = public/.test(body.slice(0, 400)), `${fn} pins its search path`);
  ok(/auth\.uid\(\)/.test(body.slice(0, 900)), `${fn} only acts for the caller`);
}
const joinBody = migration.slice(migration.indexOf('CREATE OR REPLACE FUNCTION join_room_by_code('), migration.indexOf('CREATE OR REPLACE FUNCTION leave_conversation_room('));
ok(/IF v_seats >= v_room\.max_members THEN/.test(joinBody), 'joining a full room is refused');
ok(/RAISE EXCEPTION 'اتاق پر است/.test(joinBody), 'the full-room message is in Persian');
ok(/left_at = NULL/.test(joinBody), 'a returning learner reclaims their seat');
ok(/INSERT INTO conversation_members/.test(joinBody), 'the joiner becomes a conversation member');
ok(/INSERT INTO learning_contacts/.test(joinBody), 'the room appears in everyone conversation list');
const leaveBody = migration.slice(migration.indexOf('CREATE OR REPLACE FUNCTION leave_conversation_room('));
ok(/SET left_at = now\(\)/.test(leaveBody), 'leaving frees the seat');
ok(/ORDER BY joined_at ASC LIMIT 1/.test(leaveBody), 'the host hands over to the longest-present member');
ok(!/DELETE FROM messages/.test(leaveBody), 'leaving never deletes the transcript');
ok(!/DELETE FROM conversation_members/.test(leaveBody), 'the leaver keeps read access to their own history');

// --- idempotency ------------------------------------------------------------
ok(!/CREATE TABLE (?!IF NOT EXISTS)/.test(migration), 'no non-idempotent CREATE TABLE');
ok(!/CREATE INDEX (?!IF NOT EXISTS)/.test(migration), 'no non-idempotent CREATE INDEX');
ok((migration.match(/DROP POLICY IF EXISTS/g) || []).length === (migration.match(/CREATE POLICY/g) || []).length, 'every policy is dropped before it is created');

// --- the twin ---------------------------------------------------------------
const bodyOf = sql => sql.slice(sql.indexOf('-- Rooms are conversations'));
assert.equal(bodyOf(twin), bodyOf(migration), 'the SQL-editor twin is byte-identical to the migration body');
checks += 1;
ok(twin.includes('SQL Editor'), 'the twin explains where to run it');
ok(twin.includes('idempotent'), 'the twin says re-running is safe');

// --- client agreement -------------------------------------------------------
const client = fs.readFileSync('lib/conversations.ts', 'utf8');
ok(/export async function createRoomInvite/.test(client), 'the client can mint a room code');
ok(/export async function joinRoomByCode/.test(client), 'the client can join by code');
ok(/export async function leaveConversationRoom/.test(client), 'the client can leave');
ok(/export function isMissingRoomSchema/.test(client), 'a project without the migration is detected');
ok(/ROOM_SETUP_MESSAGE/.test(client), 'the missing migration is explained in Persian, not as a raw error');
const service = fs.readFileSync('lib/conversationRoomService.ts', 'utf8');
ok(/isMissingRoomSchema\(error\)/.test(service), 'leaving still works when the migration is missing');
const room = fs.readFileSync('lib/conversationRoom.ts', 'utf8');
ok(/export const ROOM_MAX_MEMBERS = 4/.test(room), 'the client cap matches the database cap');
ok(/Math\.min\(ROOM_MAX_MEMBERS/.test(room), 'a client marker cannot raise the cap');

console.log(`PASS conversation rooms SQL: ${checks} checks — group kind, four-seat cap, member-only RLS, three guarded RPCs, host handover, kept transcript, idempotency and an identical SQL-editor twin.`);
