# Murli Flow

Murli Flow is a daily reading app for Brahma Kumaris murlis. The goal is to make each day's murli calm, beautiful, and easy to navigate while also supporting quick reading, moderated reflection, and guided tapasya journeys.

## Current stack

- React 18
- TypeScript
- Vite
- Tailwind CSS
- shadcn/ui
- Framer Motion
- Supabase

## Run locally

1. Create local env file:

```bash
cp .env.example .env
```

Set:

```bash
VITE_SUPABASE_URL=...
VITE_SUPABASE_PUBLISHABLE_KEY=...
```

2. Install dependencies:

```bash
npm install
```

2. Start the dev server:

```bash
npm run dev
```

3. Open the local URL shown by Vite, usually:

```bash
http://localhost:8080
```

If `.env` is missing or incomplete, the app now shows a setup screen instead of failing silently.

## Useful commands

```bash
npm run dev
npm run build
npm run test
npm run check
npm run deploy:check
npm run lint
```

## Product docs

- [Product blueprint](/Users/pushpraj/Desktop/MURLI/murli-flow-main/docs/PRODUCT_BLUEPRINT.md)
- [Local testing and deployment](/Users/pushpraj/Desktop/MURLI/murli-flow-main/docs/LOCAL_TESTING_AND_DEPLOYMENT.md)

## Current app areas

- Daily Murli reading with `Full` and `Quick` modes
- Swipe-based Murli card reader
- `Reflect` hub that combines:
  - community questions / answers
  - shared insights
  - daily quiz
- Calendar-based Murli browsing
- Tapasya journeys with day-wise content, discussion, and progress
- Role-based admin dashboard with:
  - daily Murli + Quick Read + Quiz publishing
  - discussion moderation
  - Tapasya series management
  - owner-only role management

## Deployment direction

The app is structured for local development first. Once environment variables, Supabase roles, and auth redirect URLs are ready, the frontend can be deployed to a static host such as Vercel or Netlify and pointed at the production Supabase project.
