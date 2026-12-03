# Milo learner registration and private management app

## Production activation

The APKs must not be distributed until the new Supabase migrations are applied.

```bash
npx supabase link --project-ref YOUR_PROJECT_REF
npx supabase db push
```

In Supabase Authentication:

1. Enable Email/Password authentication.
2. Decide whether email confirmation is required. Both modes are supported.
3. Create the one management user from **Authentication > Users** with a strong password.
4. Copy that user's UUID and register it once from the SQL editor:

```sql
insert into public.education_admins (user_id, display_name)
values ('THE-MANAGER-AUTH-UUID', 'مدیر اصلی');
```

The database unique index rejects a second manager. Never put the service-role key or the manager password in either APK or in Git.

## Chat attachments and editing (run once)

The user ⇄ manager thread now carries photos, video, GIFs, files, stickers, emoji and voice notes, and both sides can copy or edit messages. Apply the matching SQL once:

```sql
-- Supabase → SQL Editor → New query → paste all of it → Run
-- file: supabase/SETUP-CHAT-MEDIA-ONCE.sql
```

It adds the `image` / `video` / `file` / `sticker` message kinds, the media metadata and `edited_at` columns, and the private `chat-media` bucket with participant-only policies. Until it runs, text, stickers and voice notes keep working and file uploads stop with a Persian hint instead of a raw Postgres error. Details: `docs/CHAT-MEDIA-FA.md`.

The three native modules added for this feature (`expo-clipboard`, `expo-image-picker`, `expo-video`) require one APK rebuild.

## APK roles

- `MiloMultilang.apk` (`com.devicecontrol.companion`): requires learner registration/login and records the user's own profile/activity under RLS.
- `MiloAdmin.apk` (`com.devicecontrol.miloadmin`): opens the protected manager login and reads the registered-user directory through an authorization-checking RPC.

The manager directory includes account identity, app version, platform, registration time, last activity, and consented learning summaries. It does not expose private chats or personal files.
