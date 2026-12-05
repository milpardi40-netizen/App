-- ============================================================
-- «اتاق مکالمه» — four-seat conference rooms on top of the shipped chat.
--
-- The room's *content* contract (level proposal, acceptance, lesson cursor,
-- joins and leaves) already travels in the message log as system markers, so
-- two people need nothing new. This migration adds only what a client cannot
-- do under RLS by itself:
--   * let a stranger join an existing room with a six-digit code,
--   * keep an authoritative seat list and host, with a hard four-seat cap,
--   * let a member leave without losing the transcript.
--
-- Leaving marks the seat as left; conversation membership stays, so the person
-- can still read the history they took part in (and rejoin later).
--
-- Every statement is idempotent: re-running it on a project where the SQL
-- editor twin (supabase/SETUP-CONVERSATION-ROOMS-ONCE.sql) was applied is safe.
-- ============================================================

-- Rooms are conversations with more than two seats.
ALTER TABLE conversations DROP CONSTRAINT IF EXISTS conversations_kind_check;
ALTER TABLE conversations ADD CONSTRAINT conversations_kind_check
  CHECK (kind IN ('direct', 'ai', 'group'));

CREATE TABLE IF NOT EXISTS conversation_rooms (
  conversation_id uuid PRIMARY KEY REFERENCES conversations(id) ON DELETE CASCADE,
  max_members integer NOT NULL DEFAULT 4 CHECK (max_members BETWEEN 2 AND 4),
  host_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS conversation_room_seats (
  conversation_id uuid NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  joined_at timestamptz NOT NULL DEFAULT now(),
  left_at timestamptz,
  PRIMARY KEY (conversation_id, user_id)
);

CREATE TABLE IF NOT EXISTS room_invites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text UNIQUE NOT NULL CHECK (code ~ '^[0-9]{6}$'),
  conversation_id uuid NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  creator_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'revoked', 'expired')),
  expires_at timestamptz NOT NULL DEFAULT (now() + interval '24 hours'),
  created_at timestamptz NOT NULL DEFAULT now(),
  uses integer NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_room_seats_conversation ON conversation_room_seats(conversation_id) WHERE left_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_room_invites_code ON room_invites(code, status);

ALTER TABLE conversation_rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversation_room_seats ENABLE ROW LEVEL SECURITY;
ALTER TABLE room_invites ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS rooms_read_members ON conversation_rooms;
CREATE POLICY rooms_read_members ON conversation_rooms FOR SELECT TO authenticated
  USING (is_conversation_member(conversation_id));

DROP POLICY IF EXISTS room_seats_read_members ON conversation_room_seats;
CREATE POLICY room_seats_read_members ON conversation_room_seats FOR SELECT TO authenticated
  USING (is_conversation_member(conversation_id));

DROP POLICY IF EXISTS room_invites_read_members ON room_invites;
CREATE POLICY room_invites_read_members ON room_invites FOR SELECT TO authenticated
  USING (is_conversation_member(conversation_id));

-- Co-members of a room may see each other's display name and level, even when
-- they were never added as a personal contact.
DROP POLICY IF EXISTS profiles_read_room_members ON profiles;
CREATE POLICY profiles_read_room_members ON profiles FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM conversation_members mine
      JOIN conversation_members theirs ON theirs.conversation_id = mine.conversation_id
      WHERE mine.user_id = auth.uid() AND theirs.user_id = profiles.id
    )
  );

-- ---------------------------------------------------------------------------
-- create_room_invite: a member mints a code for the room they are seated in.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION create_room_invite(p_conversation_id uuid)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user uuid := auth.uid();
  v_code text;
  v_host uuid;
BEGIN
  IF v_user IS NULL THEN RAISE EXCEPTION 'ابتدا وارد برنامه شو.'; END IF;
  IF NOT is_conversation_member(p_conversation_id) THEN
    RAISE EXCEPTION 'فقط عضو اتاق می‌تواند دعوت بسازد.';
  END IF;

  INSERT INTO conversation_rooms (conversation_id, host_id)
  VALUES (p_conversation_id, v_user)
  ON CONFLICT (conversation_id) DO NOTHING;

  INSERT INTO conversation_room_seats (conversation_id, user_id)
  VALUES (p_conversation_id, v_user)
  ON CONFLICT (conversation_id, user_id) DO UPDATE SET left_at = NULL;

  SELECT host_id INTO v_host FROM conversation_rooms WHERE conversation_id = p_conversation_id;
  IF v_host IS NULL THEN
    UPDATE conversation_rooms SET host_id = v_user, updated_at = now() WHERE conversation_id = p_conversation_id;
  END IF;

  LOOP
    v_code := lpad((floor(random() * 1000000))::int::text, 6, '0');
    EXIT WHEN NOT EXISTS (SELECT 1 FROM room_invites WHERE code = v_code);
  END LOOP;

  INSERT INTO room_invites (code, conversation_id, creator_id) VALUES (v_code, p_conversation_id, v_user);
  RETURN v_code;
END;
$$;

-- ---------------------------------------------------------------------------
-- join_room_by_code: seat the caller, never past the room's cap.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION join_room_by_code(p_code text, p_display_name text DEFAULT 'زبان‌آموز')
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user uuid := auth.uid();
  v_invite room_invites%ROWTYPE;
  v_room conversation_rooms%ROWTYPE;
  v_seats integer;
  v_member uuid;
BEGIN
  IF v_user IS NULL THEN RAISE EXCEPTION 'ابتدا وارد برنامه شو.'; END IF;

  SELECT * INTO v_invite FROM room_invites
  WHERE code = p_code AND status = 'pending' AND expires_at > now()
  FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'کد دعوت معتبر نیست یا منقضی شده است.'; END IF;

  INSERT INTO conversation_rooms (conversation_id, host_id)
  VALUES (v_invite.conversation_id, v_invite.creator_id)
  ON CONFLICT (conversation_id) DO NOTHING;
  SELECT * INTO v_room FROM conversation_rooms WHERE conversation_id = v_invite.conversation_id;

  IF EXISTS (
    SELECT 1 FROM conversation_room_seats
    WHERE conversation_id = v_invite.conversation_id AND user_id = v_user AND left_at IS NULL
  ) THEN
    RETURN v_invite.conversation_id;
  END IF;

  SELECT count(*) INTO v_seats FROM conversation_room_seats
  WHERE conversation_id = v_invite.conversation_id AND left_at IS NULL;
  IF v_seats >= v_room.max_members THEN
    UPDATE room_invites SET status = 'expired' WHERE id = v_invite.id;
    RAISE EXCEPTION 'اتاق پر است؛ فعلاً % نفر جا دارد.', v_room.max_members;
  END IF;

  INSERT INTO profiles (id, display_name) VALUES (v_user, p_display_name)
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO conversation_members (conversation_id, user_id)
  VALUES (v_invite.conversation_id, v_user)
  ON CONFLICT DO NOTHING;

  INSERT INTO conversation_room_seats (conversation_id, user_id)
  VALUES (v_invite.conversation_id, v_user)
  ON CONFLICT (conversation_id, user_id) DO UPDATE SET left_at = NULL, joined_at = now();

  UPDATE conversations SET kind = 'group', updated_at = now()
  WHERE id = v_invite.conversation_id AND kind = 'direct';

  -- Everyone in the room becomes a contact of everyone else, so the room shows
  -- up in each learner's conversation list without another invite dance.
  FOR v_member IN
    SELECT user_id FROM conversation_members
    WHERE conversation_id = v_invite.conversation_id AND user_id <> v_user
  LOOP
    INSERT INTO learning_contacts (user_id, contact_id, conversation_id)
    VALUES (v_user, v_member, v_invite.conversation_id) ON CONFLICT DO NOTHING;
    INSERT INTO learning_contacts (user_id, contact_id, conversation_id)
    VALUES (v_member, v_user, v_invite.conversation_id) ON CONFLICT DO NOTHING;
  END LOOP;

  IF v_room.host_id IS NULL THEN
    UPDATE conversation_rooms SET host_id = v_user, updated_at = now()
    WHERE conversation_id = v_invite.conversation_id;
  END IF;

  UPDATE room_invites SET uses = uses + 1 WHERE id = v_invite.id;
  RETURN v_invite.conversation_id;
END;
$$;

-- ---------------------------------------------------------------------------
-- leave_conversation_room: free the seat, keep the history, hand over the host.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION leave_conversation_room(p_conversation_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user uuid := auth.uid();
  v_room conversation_rooms%ROWTYPE;
  v_next uuid;
  v_left integer;
BEGIN
  IF v_user IS NULL THEN RAISE EXCEPTION 'ابتدا وارد برنامه شو.'; END IF;
  IF NOT is_conversation_member(p_conversation_id) THEN
    RAISE EXCEPTION 'عضو این اتاق نیستی.';
  END IF;

  UPDATE conversation_room_seats SET left_at = now()
  WHERE conversation_id = p_conversation_id AND user_id = v_user AND left_at IS NULL;

  SELECT * INTO v_room FROM conversation_rooms WHERE conversation_id = p_conversation_id;
  IF FOUND AND v_room.host_id = v_user THEN
    SELECT user_id INTO v_next FROM conversation_room_seats
    WHERE conversation_id = p_conversation_id AND left_at IS NULL
    ORDER BY joined_at ASC LIMIT 1;
    UPDATE conversation_rooms SET host_id = v_next, updated_at = now()
    WHERE conversation_id = p_conversation_id;
  ELSE
    v_next := v_room.host_id;
  END IF;

  SELECT count(*) INTO v_left FROM conversation_room_seats
  WHERE conversation_id = p_conversation_id AND left_at IS NULL;

  RETURN jsonb_build_object('host_id', v_next, 'seated', v_left);
END;
$$;

REVOKE ALL ON FUNCTION create_room_invite(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION join_room_by_code(text, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION leave_conversation_room(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION create_room_invite(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION join_room_by_code(text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION leave_conversation_room(uuid) TO authenticated;

GRANT SELECT ON conversation_rooms, conversation_room_seats, room_invites TO authenticated;
