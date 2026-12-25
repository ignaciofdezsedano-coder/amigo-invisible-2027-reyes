# Amigo invisible

Secret Santa for Reyes. Each person gets a private link and draws a name from a hat.
No accounts, emails or phone numbers. The interface is in Spanish (`src/copy.ts`).

## Set the organiser code (once)

In the Supabase dashboard, open **SQL Editor**, replace the placeholder and run:

```sql
insert into public.settings (organiser_code_hash)
values (extensions.crypt('PUT-YOUR-CODE-HERE', extensions.gen_salt('bf', 10)))
on conflict (id) do update set organiser_code_hash = excluded.organiser_code_hash;
```

Use a long code (a few words). Never commit it. Running it again changes the code.

## Develop

```bash
cp .env.example .env   # fill in the project URL and publishable key
npm install
npm run dev
```

## Database

- Schema and functions: `supabase/migrations/`
- Tests: run `supabase/tests/database_test.sql` in the SQL Editor. It rolls everything back
  and fails with an error if any check fails.

Tables have row level security with no policies and no grants; the browser can only call
`create_game`, `admin_status`, `delete_game`, `get_player` and `reveal`.

## Deploy

Pushing to `main` deploys to GitHub Pages. The build needs `.env.production` (same two
variables as `.env.example`, both public). In the repository, set **Settings → Pages →
Source** to **GitHub Actions**.

## Before sharing with the family

- Run one test game, then delete it.
- Free Supabase projects can pause after a week of low activity. Until 6 January, check the
  dashboard every few days and resume the project if it has paused.
