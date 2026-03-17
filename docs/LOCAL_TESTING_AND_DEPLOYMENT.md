# Local Testing And Deployment

## 1. What you need before local testing

- Node.js 20+ recommended
- npm available
- A Supabase project
- Supabase URL
- Supabase anon/publishable key

## 2. Local environment setup

Create a local env file:

```bash
cp .env.example .env
```

Fill in:

```bash
VITE_SUPABASE_URL=...
VITE_SUPABASE_PUBLISHABLE_KEY=...
```

## 3. Install and run locally

```bash
npm install
npm run dev
```

Open:

```bash
http://localhost:8080
```

## 4. Before the app works correctly against Supabase

You must apply all migrations in `supabase/migrations`, including the newest ones for:

- threaded discussions
- future Murli scheduling
- role-based admin permissions

If you use Supabase CLI, a typical flow is:

```bash
supabase link --project-ref <your-project-id>
supabase db push
```

If you are not using CLI, run the SQL from the migration files in the Supabase SQL editor in order.

## 5. Required Supabase preparation

### Auth

Set your site URL and redirect URLs in Supabase Auth:

- local: `http://localhost:8080`
- production: your deployed domain

This matters for:

- sign up redirects
- password reset
- session flows

### Admin access

The app checks admin access through `public.user_roles`, `public.get_user_permissions(...)`, and role helper functions in Supabase.

At least one owner user should exist in `user_roles` after the first auth signup:

```sql
insert into public.user_roles (user_id, role)
values ('YOUR_AUTH_USER_ID', 'owner');
```

Current focused roles:

- `owner`
- `murli_editor`
- `quiz_editor`
- `tapasya_editor`
- `discussion_moderator`
- `summary_editor`

`owner` can assign the rest from the admin dashboard.

## 6. Local verification checklist

After setup, verify:

- Murli home page loads
- Sign up / sign in works
- Murli for a published day loads
- full and quick reading both load
- Tapasya page loads
- admin dashboard opens for an owner/editor user
- discussion submission works
- moderation works
- daily publishing calendar shows Murli / Quick / Quiz status dots

## 7. Deployment preparation checklist

Before deployment, confirm:

- production Supabase project is ready
- all migrations applied to production
- production auth redirect URLs are configured
- at least one production owner user has been assigned
- `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` are added in the hosting provider

Run this local preflight too:

```bash
npm run deploy:check
```

## 8. Hosting options

This is a Vite frontend, so it can be deployed easily to:

- Vercel
- Netlify
- Cloudflare Pages
- any static hosting that supports SPA routing

Repository-ready configs already included:

- [vercel.json](/Users/pushpraj/Desktop/MURLI/murli-flow-main/vercel.json)
- [netlify.toml](/Users/pushpraj/Desktop/MURLI/murli-flow-main/netlify.toml)
- [public/_redirects](/Users/pushpraj/Desktop/MURLI/murli-flow-main/public/_redirects)

## 9. Recommended production deploy flow

### Vercel / Netlify style flow

1. Push this project to a git repository.
2. Import the repo into the hosting platform.
3. Run local preflight:

```bash
npm run deploy:check
```

4. Set build command:

```bash
npm run build
```

5. Set output directory:

```bash
dist
```

6. Add environment variables:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

7. Deploy.

## 10. CI / build automation

A GitHub Actions workflow is included at:

- [.github/workflows/ci.yml](/Users/pushpraj/Desktop/MURLI/murli-flow-main/.github/workflows/ci.yml)

It runs:

- `npm ci`
- `npm run build`
- `npm run test`

The workflow uses placeholder environment values because the app only needs env presence at build time, not live Supabase access, for the static build and tests in CI.

## 11. After deployment

Verify in production:

- login works
- password reset works
- Murli loads
- `Reflect` feed loads
- Tapasya loads
- admin moderation works
- admin daily publishing works
- submissions save correctly
- no auth redirect mismatch errors

## 12. Current admin workflow

### Daily Murli publishing

1. Open `Admin` → `Publishing`
2. Click a date in the calendar
3. Check the selected-day status for:
   - Murli
   - Quick Read
   - Quiz
4. Drag and drop or upload the missing `.txt` files
5. Use the built-in template downloads if someone needs the exact text format
6. Save and publish when ready

### Tapasya publishing

1. Open `Admin` → `Tapasya`
2. Enter the series basics
3. Drag and drop one `.txt` days file or paste the days log
4. Save the series
5. Publish when ready

## 13. Current known follow-up items

- bundle size can still be reduced further
- Tapasya admin can be made date-first in the future if that becomes useful
