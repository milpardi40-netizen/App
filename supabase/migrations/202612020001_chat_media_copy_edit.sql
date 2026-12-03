-- ============================================================
-- Chat attachments, copy and edit for user ⇄ manager threads
-- Run once in the Supabase SQL Editor (idempotent, safe to re-run).
--
-- Adds:
--   1) photo / video / file / sticker message kinds
--   2) media metadata + an edit timestamp on messages
--   3) the private `chat-media` bucket with participant-only policies
-- ============================================================

-- ---------------------------------------------------------------- 1. kinds
ALTER TABLE public.messages DROP CONSTRAINT IF EXISTS messages_message_type_check;
ALTER TABLE public.messages
  ADD CONSTRAINT messages_message_type_check
  CHECK (message_type IN ('text', 'voice', 'system', 'image', 'video', 'file', 'sticker'));

-- ------------------------------------------------------- 2. extra columns
ALTER TABLE public.messages ADD COLUMN IF NOT EXISTS media_name text;
ALTER TABLE public.messages ADD COLUMN IF NOT EXISTS media_mime text;
ALTER TABLE public.messages ADD COLUMN IF NOT EXISTS media_size bigint;
ALTER TABLE public.messages ADD COLUMN IF NOT EXISTS edited_at timestamptz;

-- A text/sticker message needs a body; media messages always carry a path.
ALTER TABLE public.messages DROP CONSTRAINT IF EXISTS messages_body_or_media_check;
ALTER TABLE public.messages
  ADD CONSTRAINT messages_body_or_media_check
  CHECK (media_path IS NOT NULL OR body IS NOT NULL);

-- Editing keeps the sender's own row (RLS `messages_update_sender` from
-- SETUP-CONVERSATIONS.sql governs it); nothing else may be rewritten.
GRANT SELECT, INSERT, UPDATE ON public.messages TO authenticated;

-- --------------------------------------------------- 3. private media bucket
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'chat-media',
  'chat-media',
  false,
  26214400,
  ARRAY[
    'image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/heic',
    'video/mp4', 'video/quicktime', 'video/webm',
    'application/pdf', 'application/zip', 'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'text/plain', 'text/csv', 'application/octet-stream'
  ]
)
ON CONFLICT (id) DO UPDATE SET
  public = false,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Path layout: <conversation_id>/<sender_id>/<timestamp>-<random>.<ext>
-- Only participants of that conversation may read, and only the sender may
-- write into their own folder.
DROP POLICY IF EXISTS chat_media_read_participants ON storage.objects;
CREATE POLICY chat_media_read_participants ON storage.objects FOR SELECT TO authenticated
USING (
  bucket_id = 'chat-media'
  AND is_conversation_member(((storage.foldername(name))[1])::uuid)
);

DROP POLICY IF EXISTS chat_media_insert_participants ON storage.objects;
CREATE POLICY chat_media_insert_participants ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'chat-media'
  AND is_conversation_member(((storage.foldername(name))[1])::uuid)
  AND (storage.foldername(name))[2] = auth.uid()::text
);

DROP POLICY IF EXISTS chat_media_delete_owner ON storage.objects;
CREATE POLICY chat_media_delete_owner ON storage.objects FOR DELETE TO authenticated
USING (
  bucket_id = 'chat-media'
  AND (storage.foldername(name))[2] = auth.uid()::text
);

-- Voice notes keep the existing `chat-voice` bucket and policies.

-- ------------------------------------------------------------- sanity check
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM storage.buckets WHERE id = 'chat-media') THEN
    RAISE EXCEPTION 'chat-media bucket was not created';
  END IF;
END $$;
