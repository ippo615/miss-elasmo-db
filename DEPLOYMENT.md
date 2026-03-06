# Deploying Shark Sample Database to Supabase

Complete guide to deploying the app with Supabase (database + auth) and Supabase static hosting for the frontend.

---

## Prerequisites

- [Node.js](https://nodejs.org/) v18+
- [Supabase CLI](https://supabase.com/docs/guides/cli/getting-started) (`npm install -g supabase`)
- A [Supabase account](https://supabase.com)

> **Note:** If the global install of `supabase` fails with "Installing Supabase CLI as a global module is not supported", you can skip it — the CLI is already included as a dev dependency. Run `npm install` and then use `npx supabase` in place of `supabase` for all commands in this guide.

---

## 1. Create a Supabase Project

1. Go to [supabase.com/dashboard](https://supabase.com/dashboard) and click **New Project**
2. Choose an organization, enter a project name (e.g. `shark-samples`), set a database password, and select a region
3. Wait for the project to finish provisioning (~2 minutes)

Once ready, note these values from **Project Settings > API**:
- **Project URL** — looks like `https://abcdefghij.supabase.co`
- **anon / public key** — a long `eyJ...` JWT string

---

## 2. Set Up the Database

### Option A: Push migrations with the Supabase CLI (recommended)

Link your local project to the remote Supabase project, then push migrations and seed data:

```bash
cd shark-samples

# Log in to Supabase (opens a browser)
supabase login

# Link to your remote project (you'll be prompted for the database password)
supabase link --project-ref <your-project-ref>
```

The project ref is the subdomain of your project URL (e.g. `abcdefghij` from `https://abcdefghij.supabase.co`).

```bash
# Push all migrations to the remote database
supabase db push
```

This runs the migration files in `supabase/migrations/` in order:
- `20260303000000_initial_schema.sql` — tables, indexes, RLS policies, triggers, views
- `20260303000001_profile_privacy.sql` — profile privacy fields
- `20260304000000_add_specimen_availability.sql` — specimen availability column
- `20260304000001_security_hardening.sql` — restricts profile PII access, prevents specimen ownership transfer
- `20260305000000_security_audit_fixes.sql` — locks down RPC function, drops PII-leaking views, validates visibility JSONB
- `20260305000001_fix_profile_access.sql` — moves profile function to private schema for secure view access

Then seed the species reference data using `psql` with your database connection string (found in Supabase Dashboard > Project Settings > Database > Connection string):

```bash
psql "postgresql://postgres:[PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres" -f supabase/seed.sql
```

Alternatively, paste the contents of `supabase/seed.sql` into the **SQL Editor** in the Supabase dashboard and execute it there.

### Option B: Run SQL manually

1. In your Supabase dashboard, go to **SQL Editor**
2. Run each migration file in order:
   - Paste contents of `supabase/migrations/20260303000000_initial_schema.sql` and execute
   - Paste contents of `supabase/migrations/20260303000001_profile_privacy.sql` and execute
   - Paste contents of `supabase/migrations/20260304000000_add_specimen_availability.sql` and execute
   - Paste contents of `supabase/migrations/20260304000001_security_hardening.sql` and execute
   - Paste contents of `supabase/migrations/20260305000000_security_audit_fixes.sql` and execute
3. Paste contents of `supabase/seed.sql` and execute (seeds 1,100+ shark species)

---

## 3. Configure Auth

In the Supabase dashboard under **Authentication > Providers**:

1. **Email** is enabled by default — this is all the app needs
2. Under **Authentication > URL Configuration**, set:
   - **Site URL**: your production URL (e.g. `https://abcdefghij.supabase.co` if using Supabase hosting, or your custom domain)
   - **Redirect URLs**: add the same URL

### Security settings (important)

Under **Authentication > Settings**:

3. **Enable email confirmation** — turn on "Enable email confirmations" so users must verify their email before signing in. Without this, anyone can create accounts with fake email addresses.
4. **Minimum password length** — set to **8** or higher. The app enforces password strength client-side via zxcvbn, but direct API signups bypass client-side checks. Setting a server-side minimum provides a baseline.
5. **Rate limiting** — Supabase applies server-side rate limits to auth endpoints (sign-in, sign-up, token refresh). The defaults are reasonable but review them under Authentication > Rate Limits and tighten if needed. The app's client-side login cooldown is a UX feature, not a security control.

Optional: Under **Authentication > Email Templates**, customize the confirmation and password reset email templates.

---

## 4. Configure Environment Variables and Build

Create a `.env` file (or `.env.production`) in the `shark-samples/` directory:

```bash
cp .env.example .env
```

Edit `.env` with your Supabase project credentials:

```
VITE_SUPABASE_URL=https://abcdefghij.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

Then build the app:

```bash
npm install
npm run build
```

This produces a `dist/` folder with the static files.

---

## 5. Deploy the Frontend

### ~~Option A: Supabase Static Hosting (Storage)~~ — Not recommended

> **Known limitation:** Supabase Storage public buckets force all served files to `Content-Type: text/plain`, regardless of the MIME type set during upload or shown in the dashboard. This means HTML, CSS, and JS files will not be interpreted correctly by browsers. This was manually verified and tested (via both the CLI `--content-type` flag and manual dashboard uploads) with no workaround found. Supabase Storage also does not handle SPA routing (deep links like `/samples/123` will 404). **Use one of the options below instead.**

### Option A: GitHub Pages (recommended)

The included `.github/workflows/deploy.yml` automatically builds and deploys to GitHub Pages on every push to `main`.

**Setup:**

1. In your GitHub repo, go to **Settings > Pages > Source** and select **GitHub Actions**
2. Go to **Settings > Variables and secrets > Actions > Variables** and add:
   - `VITE_SUPABASE_URL` — your Supabase project URL
   - `VITE_SUPABASE_ANON_KEY` — your anon/public key
3. Push to `main` — the workflow will build and deploy automatically

Your site will be available at `https://<username>.github.io/<repo-name>/`.

> **Note:** The app uses `HashRouter` so SPA routing works without server-side configuration. The Vite `base` path is set automatically in production to match the GitHub Pages subdirectory.

### Option B: Vercel

```bash
npm install -g vercel
cd shark-samples
vercel
```

Vercel auto-detects Vite and handles SPA routing. The included `vercel.json` configures security headers (CSP, X-Frame-Options, etc.) and SPA rewrites automatically.

Set environment variables in the Vercel dashboard:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

### Option C: Netlify

```bash
npm install -g netlify-cli
cd shark-samples
netlify deploy --prod
```

The included `netlify.toml` configures the build command, publish directory, SPA redirects, and security headers (CSP, X-Frame-Options, etc.) automatically.

Set environment variables in the Netlify dashboard.

### Option D: Any static host (Cloudflare Pages, etc.)

Upload the `dist/` folder to any static host. Ensure:
1. SPA fallback is configured (all routes serve `index.html`)
2. Environment variables are set at build time (they're baked into the bundle by Vite)
3. **Security headers** are configured on the hosting platform. At minimum, set:
   - `Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' https: data:; connect-src 'self' https://*.supabase.co; frame-ancestors 'none'`
   - `X-Content-Type-Options: nosniff`
   - `X-Frame-Options: DENY`
   - `Referrer-Policy: strict-origin-when-cross-origin`

---

## 6. Post-Deployment Checklist

- [ ] **Auth redirect URL** — In Supabase dashboard > Authentication > URL Configuration, ensure the Site URL and Redirect URLs match your deployed frontend URL
- [ ] **Test sign-up** — Create an account and verify the confirmation email works
- [ ] **Test specimen creation** — Create a specimen and verify it persists
- [ ] **Test availability toggle** — Mark a specimen as unavailable and verify the badge appears
- [ ] **RLS policies** — Verify that users can only edit/delete their own specimens (try viewing another user's specimen)
- [ ] **CORS** — If using a custom domain, no extra CORS config is needed for Supabase (the client SDK handles it via the anon key)

---

## Environment Variables Reference

| Variable | Description | Where to find |
|----------|-------------|---------------|
| `VITE_SUPABASE_URL` | Supabase project API URL | Dashboard > Project Settings > API > Project URL |
| `VITE_SUPABASE_ANON_KEY` | Supabase public/anon key | Dashboard > Project Settings > API > Project API keys > anon/public |

These are **build-time** variables (prefixed with `VITE_`). They are embedded into the JavaScript bundle during `npm run build` and are safe to expose publicly (the anon key is designed to be public — security is enforced by RLS policies on the database).

---

## Updating After Code Changes

```bash
# Pull latest code, rebuild, and redeploy
npm run build

# Then re-upload dist/ to your hosting provider
# e.g. for Vercel: vercel --prod
# e.g. for Netlify: netlify deploy --prod --dir=dist
```

## Applying New Migrations

When new migration files are added to `supabase/migrations/`:

```bash
supabase db push
```

Or paste and run the new migration SQL in the Supabase SQL Editor.
