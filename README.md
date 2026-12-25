# Amigo invisible

Secret Santa for Reyes. Each person gets a private link and draws a name from a hat.
No accounts, emails or phone numbers. The interface is in Spanish (`src/copy.ts`).

## Set the organiser code (once)

In the [Neon console](https://console.neon.tech), open **SQL Editor** (branch `production`, database `neondb`), replace the placeholder and run:

```sql
insert into public.settings (organiser_code_hash)
values (extensions.crypt('PUT-YOUR-CODE-HERE', extensions.gen_salt('bf', 10)))
on conflict (id) do update set organiser_code_hash = excluded.organiser_code_hash;
```

Use a long code (a few words). Never commit it. Running it again changes the code.

## Develop

```bash
cp .env.production .env   # or point it at another Neon branch (see .env.example)
npm install
npm run dev
```

## Database

Neon Postgres, reached through the Neon Data API. Every request needs a token, so the app
fetches an anonymous one from Neon Auth; sign-up is switched off and nobody logs in.

- Schema and functions: `db/migrations/001_init.sql`, then enable Neon Auth and the Data API,
  then run `db/migrations/002_grants.sql`.
- Tests: run `db/tests/database_test.sql` in the SQL Editor. It rolls everything back and
  fails with an error if any check fails.

Tables have row level security with no policies and no grants; the `anonymous` role can only
call `create_game`, `admin_status`, `delete_game`, `get_player` and `reveal`.

## Deploy

Pushing to `main` deploys to GitHub Pages. The build uses `.env.production` (public values). In the repository, set **Settings → Pages →
Source** to **GitHub Actions**.

## Before sharing with the family

- Run one test game, then delete it.
- Neon's free database sleeps when idle and wakes on the next visit, so the first load can
  take a few seconds.
