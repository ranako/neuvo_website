# Supabase Website Studio

The integration uses Supabase Postgres for the current Studio workflow and a private Storage bucket for media. The public website design is unchanged. Hosted admin sign-in uses Supabase Auth users, verified server-side with an approved-email restriction. Existing legacy Studio accounts remain stored for recovery but cannot sign into the hosted admin.

## 1. Create the project

Open https://supabase.com/dashboard and create `neuvo-website`. Choose your own database password and keep it private. Wait for the project to finish provisioning.

## 2. Apply the database migration

In the project's SQL Editor, run the contents of:

`supabase/migrations/202612140001_studio.sql`

This creates the Studio tables, transactional draft/publish functions, initial documents, and private `studio-media` bucket. The tables have Row Level Security enabled and no browser-role access. Only the server's secret key can operate them. Do not disable RLS or make the bucket public.

## 3. Configure the website server

Add these server variables to `.env.local`, and later to the Vercel project's environment settings:

```dotenv
SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
SUPABASE_SECRET_KEY=YOUR_SERVER_SECRET_KEY
SUPABASE_MEDIA_BUCKET=studio-media
SUPABASE_PUBLISHABLE_KEY=YOUR_PROJECT_PUBLISHABLE_KEY
STUDIO_ADMIN_EMAILS=approved-person@gmail.com,another-approved-person@gmail.com
```

Copy the project URL and server secret key from the Supabase project's connection/API settings. Legacy `SUPABASE_SERVICE_ROLE_KEY` is also accepted. A publishable/anon key does not grant the server's required access. Never give the secret key a `NEXT_PUBLIC_` prefix or put it in chat, a commit, or browser code.

## Hosted sign-in and approved users

1. In Supabase, open **Authentication → Users → Add user → Create new user**. Enter an approved person's email and a strong Studio password privately in that dashboard. Use a confirmed account. Do not paste passwords into chat or code.
2. Include that exact email in `STUDIO_ADMIN_EMAILS` in the server environment. A Supabase user without this approval cannot access the admin, even with a valid Supabase session. Missing, empty or invalid hosted approval configuration denies access.
3. Sign in at `/admin` using the Supabase Auth email and password. There is no public signup or hosted owner-setup endpoint.
4. Restart locally or redeploy after changing environment settings. Add `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_MEDIA_BUCKET`, and `STUDIO_ADMIN_EMAILS` to Vercel.

The publishable key is used by a separate request-scoped Auth client. The server secret is reserved for data/storage operations. Supabase access and refresh tokens are stored in HttpOnly SameSite cookies; middleware refreshes them, and every admin/API request verifies the user with Supabase Auth and rechecks the approved-email list. Old `neuvo-studio` cookies are not accepted in hosted mode. Removing an email blocks existing sessions after the configuration change takes effect. No new SQL migration is required for Auth users.

Legacy scrypt passwords cannot be transferred into Supabase Auth. Create the approved users there with new passwords. `STUDIO_SETUP_KEY` and the local password-recovery script apply only to the SQLite fallback. Invitations, email recovery callbacks and Google OAuth are not implemented by this email/password integration.

## 4. Preserve the current website content

If the local Studio already has content or a legacy owner, import it **before** editing documents on Supabase. Stop editing during import; local data is retained.

Preview the import without changing any data:

```powershell
node scripts/studio-migrate-supabase.cjs
```

Apply it to an untouched hosted Studio:

```powershell
node scripts/studio-migrate-supabase.cjs --apply
```

The script copies drafts, published content, release history, media and owner password hashes. Media IDs remain stable. It refuses to overwrite an already-used hosted Studio and imports database records in one transaction. Sessions are not copied; sign in again with the existing credentials. If no local Studio exists, skip import and create approved users in Supabase Authentication.

The existing `studio-recover-owner.cjs` tool operates on the **local database only**; do not use it to reset a hosted owner.

To copy bundled images, videos and models from `public` into the hosted Studio media library, run `node scripts/studio-import-site-media.cjs`. It validates files, keeps stable IDs across repeated runs, refuses to overwrite changed files, and leaves the website's existing asset links unchanged. Unsupported or unsafe files are reported and skipped. Fonts and executable website files remain in the application.

## 5. Verify the connection

### Restrict admin access to approved addresses

Set `STUDIO_ADMIN_EMAILS` in `.env.local` and Vercel to a comma-separated list of approved email addresses. Matching is exact and case-insensitive. Only confirmed Supabase Auth users with correct passwords can sign in; this list does not create accounts. Hosted access fails closed when the list is missing or invalid. Without Supabase configuration, local SQLite owner sign-in remains available.

1. Open `/admin` and sign in.
2. Change a draft field and save. Reload the admin; verify it persisted.
3. Confirm the public website still shows the published value.
4. Publish and check the public page. Verify the previous release appears in history.
5. Upload an image and a GLB. Select them in a draft and verify the live preview.
6. Restore a prior release to the draft and confirm it does not publish automatically.
7. On Vercel, repeat after a fresh deployment to confirm storage persists.

Hosted uploads use short-lived signed URLs so images, videos and models up to 30 MB can upload directly to Storage. The server verifies file contents and size before registering them. Public media requests use signed download redirects, preserving stable website asset URLs without proxying large files through Vercel.

## Failure and local behavior

With no Supabase variables, the local SQLite Studio continues to work. Partial Supabase configuration returns a clear admin error rather than writing into a different database. If hosted storage is unavailable, public pages render their original content rather than crashing. The server key and private drafts are never serialized into the public content provider.

Runtime cloud verification and the actual import require a provisioned project, the SQL migration and server variables. A local build alone does not prove the hosted database connection.
