-- Restore a device learner's progress on a new install of the open (no-login) app.
--
-- The open app activates a profile with an app-generated six-digit code and then signs in
-- anonymously. A reinstalled APK gets a new anonymous identity, so the old row in
-- public.learning_progress is unreachable and the learner starts from zero even though they
-- type the same e-mail. This migration lets them prove ownership with the code they wrote
-- down (or can still read in their old install) and copies that progress into the new
-- identity.
--
-- Properties kept on purpose:
--   * The code is stored only as a SHA-256 hash, never in clear text.
--   * Five wrong codes block that profile for fifteen minutes.
--   * The source row is never deleted or modified: an old install keeps working.
--   * When the caller already has progress the row is not overwritten; the payload is
--     returned and the app merges it with its own union merges.
--   * Only `authenticated` may execute the functions; RLS on learning_progress is unchanged.
--
-- Apply after 202610120001_personal_language_sync.sql and 202611120001_device_learner_accounts.sql.

BEGIN;

CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;

ALTER TABLE public.app_user_profiles
  ADD COLUMN IF NOT EXISTS device_code_hash text,
  ADD COLUMN IF NOT EXISTS claim_failures integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS claim_blocked_until timestamptz;

CREATE INDEX IF NOT EXISTS app_user_profiles_device_email_idx
  ON public.app_user_profiles (pg_catalog.lower(email))
  WHERE account_kind = 'device';

-- The new signature adds the activation code, so the previous overload is dropped to keep a
-- single, unambiguous function.
DROP FUNCTION IF EXISTS public.register_device_learner(text, text, text, text);

CREATE OR REPLACE FUNCTION public.register_device_learner(
  p_full_name text,
  p_email text,
  p_platform text DEFAULT NULL,
  p_app_version text DEFAULT NULL,
  p_code text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  caller_id uuid := auth.uid();
  clean_name text := pg_catalog.btrim(COALESCE(p_full_name, ''));
  clean_email text := pg_catalog.lower(pg_catalog.btrim(COALESCE(p_email, '')));
  clean_code text := pg_catalog.btrim(COALESCE(p_code, ''));
  code_hash text := CASE WHEN clean_code ~ '^[0-9]{6}$'
    THEN pg_catalog.encode(extensions.digest(clean_code, 'sha256'), 'hex') ELSE NULL END;
BEGIN
  IF caller_id IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
  IF pg_catalog.length(clean_name) < 2 OR pg_catalog.length(clean_name) > 80 THEN RAISE EXCEPTION 'NAME_INVALID'; END IF;
  IF clean_email !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' THEN RAISE EXCEPTION 'EMAIL_INVALID'; END IF;
  -- A verified e-mail account must never be overwritten by a device claim.
  IF EXISTS (SELECT 1 FROM public.app_user_profiles p WHERE p.user_id = caller_id AND p.account_kind = 'email') THEN
    RAISE EXCEPTION 'ACCOUNT_IS_EMAIL';
  END IF;

  INSERT INTO public.app_user_profiles (user_id, full_name, email, platform, app_version, account_kind,
                                        device_code_hash, registered_at, last_seen_at, updated_at)
  VALUES (caller_id, clean_name, clean_email,
          CASE WHEN p_platform IN ('android', 'ios', 'web') THEN p_platform ELSE NULL END,
          NULLIF(pg_catalog.btrim(COALESCE(p_app_version, '')), ''),
          'device', code_hash, pg_catalog.now(), pg_catalog.now(), pg_catalog.now())
  ON CONFLICT (user_id) DO UPDATE
    SET full_name = EXCLUDED.full_name,
        email = EXCLUDED.email,
        platform = COALESCE(EXCLUDED.platform, public.app_user_profiles.platform),
        app_version = COALESCE(EXCLUDED.app_version, public.app_user_profiles.app_version),
        -- A missing code argument keeps the hash the profile already proved.
        device_code_hash = COALESCE(EXCLUDED.device_code_hash, public.app_user_profiles.device_code_hash),
        claim_failures = 0,
        claim_blocked_until = NULL,
        last_seen_at = pg_catalog.now(),
        updated_at = pg_catalog.now();

  -- Keep the chat display name in step with the profile name.
  INSERT INTO public.profiles (id, display_name, last_seen)
  VALUES (caller_id, clean_name, pg_catalog.now())
  ON CONFLICT (id) DO UPDATE SET display_name = EXCLUDED.display_name, last_seen = pg_catalog.now();
END;
$$;
REVOKE ALL ON FUNCTION public.register_device_learner(text, text, text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.register_device_learner(text, text, text, text, text) TO authenticated;

-- Lets an existing device profile add the hash it never stored (installs registered before this
-- migration). Only the owner of the row can do it, so it cannot be used against another learner.
CREATE OR REPLACE FUNCTION public.set_device_learner_code(p_code text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  caller_id uuid := auth.uid();
  clean_code text := pg_catalog.btrim(COALESCE(p_code, ''));
BEGIN
  IF caller_id IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
  IF clean_code !~ '^[0-9]{6}$' THEN RAISE EXCEPTION 'CODE_INVALID'; END IF;
  UPDATE public.app_user_profiles
    SET device_code_hash = pg_catalog.encode(extensions.digest(clean_code, 'sha256'), 'hex'),
        claim_failures = 0,
        claim_blocked_until = NULL,
        updated_at = pg_catalog.now()
    WHERE user_id = caller_id AND account_kind = 'device';
  IF NOT FOUND THEN RAISE EXCEPTION 'DEVICE_PROFILE_REQUIRED'; END IF;
END;
$$;
REVOKE ALL ON FUNCTION public.set_device_learner_code(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.set_device_learner_code(text) TO authenticated;

CREATE OR REPLACE FUNCTION public.restore_device_learner_progress(p_email text, p_code text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  caller_id uuid := auth.uid();
  clean_email text := pg_catalog.lower(pg_catalog.btrim(COALESCE(p_email, '')));
  clean_code text := pg_catalog.btrim(COALESCE(p_code, ''));
  target public.app_user_profiles%ROWTYPE;
  source_row public.learning_progress%ROWTYPE;
  caller_exists boolean;
BEGIN
  IF caller_id IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
  IF clean_code !~ '^[0-9]{6}$' THEN RAISE EXCEPTION 'CODE_INVALID'; END IF;

  SELECT * INTO target
    FROM public.app_user_profiles
    WHERE account_kind = 'device' AND pg_catalog.lower(email) = clean_email
    ORDER BY registered_at NULLS LAST
    LIMIT 1;

  IF NOT FOUND OR target.device_code_hash IS NULL THEN RAISE EXCEPTION 'RESTORE_UNAVAILABLE'; END IF;
  IF target.claim_blocked_until IS NOT NULL AND target.claim_blocked_until > pg_catalog.now() THEN
    RAISE EXCEPTION 'TOO_MANY_ATTEMPTS';
  END IF;

  IF pg_catalog.encode(extensions.digest(clean_code, 'sha256'), 'hex') <> target.device_code_hash THEN
    UPDATE public.app_user_profiles
      SET claim_failures = claim_failures + 1,
          claim_blocked_until = CASE WHEN claim_failures + 1 >= 5
            THEN pg_catalog.now() + interval '15 minutes' ELSE claim_blocked_until END
      WHERE user_id = target.user_id;
    RAISE EXCEPTION 'CODE_INVALID';
  END IF;

  UPDATE public.app_user_profiles
    SET claim_failures = 0, claim_blocked_until = NULL
    WHERE user_id = target.user_id;

  IF target.user_id = caller_id THEN
    RETURN pg_catalog.jsonb_build_object('status', 'same-identity');
  END IF;

  SELECT * INTO source_row FROM public.learning_progress WHERE user_id = target.user_id;
  IF NOT FOUND THEN
    RETURN pg_catalog.jsonb_build_object('status', 'empty');
  END IF;

  SELECT EXISTS (SELECT 1 FROM public.learning_progress WHERE user_id = caller_id) INTO caller_exists;
  IF caller_exists THEN
    -- The new identity already learned something: hand the payload over and let the app merge
    -- both sides with the union merges it already uses for cloud sync. Nothing is overwritten here.
    RETURN pg_catalog.jsonb_build_object(
      'status', 'merge',
      'progress', source_row.progress,
      'language_progress', source_row.language_progress,
      'pronunciation_progress', source_row.pronunciation_progress);
  END IF;

  INSERT INTO public.learning_progress (user_id, progress, language_progress, pronunciation_progress, updated_at)
  VALUES (caller_id, source_row.progress, source_row.language_progress, source_row.pronunciation_progress,
          GREATEST(pg_catalog.now(), COALESCE(source_row.updated_at, pg_catalog.now())))
  ON CONFLICT (user_id) DO NOTHING;

  RETURN pg_catalog.jsonb_build_object('status', 'copied');
END;
$$;
REVOKE ALL ON FUNCTION public.restore_device_learner_progress(text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.restore_device_learner_progress(text, text) TO authenticated;

COMMIT;
