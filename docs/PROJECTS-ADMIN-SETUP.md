# Projects admin: one-time setup

The Projects admin (`/admin`) lets the Jamiat team create projects and post
progress updates with photos. The data is stored in **Supabase** (a hosted
PostgreSQL database with login and photo storage). The free plan is enough.

Until this setup is done, the website shows the sample projects and `/admin`
says "Database not connected". Nothing breaks.

## 1. Create the Supabase project (5 minutes)

1. Go to https://supabase.com and sign up. Use an account the Jamiat controls.
2. **New project** → name `ahlehadeeshyd` → set a strong database password
   (save it somewhere safe) → region **Mumbai (ap-south-1)** → Create.

## 2. Create the tables and rules

1. In the project: **SQL Editor → New query**.
2. Paste the whole of `supabase/migrations/001_projects.sql` → **Run**.
   You should see "Success. No rows returned".

This creates the `projects` and `project_updates` tables, the `project-photos`
storage bucket, and the security rules:
- anyone can **view** published projects, updates and photos
- only emails in the `admins` table can **create, edit or delete**

## 3. Create the admin logins

For each person who should manage projects:

1. **Authentication → Users → Add user → Create new user**
   → their email + a password → tick **Auto Confirm User** → Create.
2. **SQL Editor**, run (with their email):
   ```sql
   insert into public.admins (email) values ('name@example.com');
   ```

To remove someone: delete them from both places
(`delete from public.admins where email = 'name@example.com';`).

Also turn off public sign-ups so nobody else can create an account:
**Authentication → Sign In / Providers → Email → turn off "Allow new users to sign up"**.
(Even if someone did sign up, they could not change anything without being in `admins`.)

## 4. Connect the website

1. **Project Settings → API**: copy the **Project URL** and the **anon public** key.
2. Locally: copy `.env.example` to `.env` and paste the two values.
3. On the hosting (Replit → Secrets, or wherever the site is deployed),
   add the same two variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Rebuild and deploy (`npm run build`). These values are read at **build** time.

⚠️ Never use the **service_role** key in the website. It bypasses all security rules.

## 5. Use it

- Admin: `https://ahlehadeeshyd.com/admin` → sign in
- **New Project** → fill in the details → Save
- **Post update** on a project → headline, details, total raised so far,
  work progress %, photos → Publish
- The project's card on `/projects` and its page `/projects/<id>` update straight away:
  the newest update shows on top of the timeline, and the amount raised and
  progress come from the latest update.

Photos are resized in the browser to at most 1600 px before uploading,
so phone photos upload quickly and use little storage.

## Later

When the mobile app's backend is available, the same tables can be moved there
(both are PostgreSQL). The website only talks to the database through
`src/lib/projects-api.ts`, so that is the only file to change.
