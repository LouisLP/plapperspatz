# Supabase

Login and sync use one Supabase project. Without it the app builds and works as before, and Settings shows no login.

## Set it up once

1. Create a free project at [supabase.com](https://supabase.com/dashboard).
2. Run `pnpm supabase login`, then `pnpm supabase link --project-ref <ref>`.
3. Create the tables: preview with `pnpm supabase db push --dry-run --remote`, then run it without `--dry-run`.
4. Close sign-ups: preview with `pnpm supabase config diff`, then run `pnpm supabase config push`. Only the settings in `supabase/config.jsonc` change.
5. In the dashboard, under Authentication, add the one user with an email and password and confirm it automatically.
6. Add two GitHub Actions repository variables (variables, not secrets):
   - `VITE_SUPABASE_URL`: the project URL
   - `VITE_SUPABASE_PUBLISHABLE_KEY`: the publishable key
7. Run the CI workflow on `main` again to deploy with them.

Later database changes are new files from `pnpm supabase migration new <name>`, pushed the same way.

For local development, put the same two lines in `apps/web/.env.local`, which git ignores.

The publishable key is public by design: row-level security protects the rows. The secret key bypasses it, so never put it in the repo, the variables or the app.

## Check that progress is private

`apps/web/src/sync/migrations.test.ts` runs the migrations in a real Postgres and proves that anonymous access returns nothing and that people only reach their own rows. To check the live project as well:

```sh
curl "$VITE_SUPABASE_URL/rest/v1/reviews?select=*" -H "apikey: $VITE_SUPABASE_PUBLISHABLE_KEY"
curl "$VITE_SUPABASE_URL/rest/v1/finished_lessons?select=*" -H "apikey: $VITE_SUPABASE_PUBLISHABLE_KEY"
curl "$VITE_SUPABASE_URL/rest/v1/own_words?select=*" -H "apikey: $VITE_SUPABASE_PUBLISHABLE_KEY"
```

All must answer `permission denied` and no rows.
