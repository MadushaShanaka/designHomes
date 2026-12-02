# Design Homes & Constructions: website

Demo of the public website and owner portal for Design Homes & Constructions (Battaramulla).

**Stack:** React + Vite + TypeScript + Tailwind CSS, deployed to GitHub Pages.
Planned backend: Supabase (database, auth, storage, edge function + Resend for quote emails).

## Run locally

```bash
npm install
npm run dev
```

- Public site: http://localhost:5173/
- Owner portal (demo login, any credentials): http://localhost:5173/#/admin

## Demo notes

- All content lives in `src/data/site.ts` (services, projects, properties, contact details) and will move to Supabase.
- Quote and enquiry forms store submissions in the browser's localStorage (`src/lib/demoStore.ts`) so they show up in the admin panel during a demo. Nothing is sent to a server yet.
- Photos are Unsplash placeholders; swap them for real project photos. The logo in `src/components/ui.tsx` is a placeholder too.

## Deploy

Push to `main`. The workflow in `.github/workflows/deploy.yml` builds and publishes to GitHub Pages
(enable it once in repo Settings → Pages → Source: **GitHub Actions**).
