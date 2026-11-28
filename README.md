# MK Dental Clinic

Private clinic workspace built with React, Vite, TypeScript, and Supabase.

## Directory layout

- `prototype/` — application root; run install, preview, checks, and build here.
- `prototype/src/` — app screens, business rules, and Supabase connection.
- `prototype/supabase/migrations/` — database setup SQL.
- `prototype/tests/` — financial, workflow, and backend checks.
- `prototype/public/` — public static assets and hosting headers.
- `prototype/.env.example` — environment variable names with placeholders.
- `_local/` — old ZIP exports and screenshots, preserved locally and excluded from Git.

Database setup and current backend limits: [prototype/BACKEND_SETUP.md](prototype/BACKEND_SETUP.md).

## Local development

```
cd prototype
npm install
npm run dev
```

Keep your project URL and publishable key in `prototype/.env.local`. This file is excluded from Git. Never add a database password or Supabase secret/service-role key to the frontend.

```
npm run check
npm run build
```

The build output is `prototype/dist/`; dependencies and generated files are not committed.

## Publish code using GitHub Desktop

1. File → Add Local Repository → choose `/Users/osamatharwat/Projects/MKDC`.
2. Review the cleanup changes. Thousands of dependency-file deletions are expected: those files remain on this computer but are removed from Git tracking.
3. Summary: `Clean repository and ignore generated files`.
4. Commit to the current branch, then **Push origin**. This repository already points to `https://github.com/otharwat3/MKDC.git`.
5. If GitHub Desktop shows **Publish repository** instead, keep the code private when publishing.

There is no need to recreate the repository or upload files through the GitHub website. Existing Git history is preserved. Dependencies committed in old versions remain in historical commits; this cleanup fixes the current version without rewriting history.

## Cloudflare build settings

Keep the app root directory as `prototype`.

For **Cloudflare Pages**:

- Build command: `npm run build`
- Output directory: `dist`

For the existing **Cloudflare Worker named mkdc**:

- Build command: `npm install && npm run build`
- Deploy command: `npx wrangler deploy --config wrangler.jsonc`

Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` as Cloudflare build environment variables. Copy their values from your local environment file or Supabase Connect panel. Cloudflare does not receive `.env.local` from Git.

Pushes can trigger deployment when the GitHub integration is enabled. Database migrations are applied separately through Supabase; frontend deployment does not run them.

`prototype/wrangler.jsonc` explicitly deploys the built `dist` directory. Never use `prototype` itself as the assets directory. The source `index.html` references TypeScript and cannot run as a static deployment.
