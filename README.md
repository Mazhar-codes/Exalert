# EX-ALERTBOOK — A Glimmer of Hope

Deathcare, grave maintenance, and funeral service coordination for
families living overseas. Families abroad can book and track grave care,
burial, janazah, kull, and khatam services back home, verified volunteers
and service providers fulfill them, and a platform escrow protects both
sides until the job is done.

**Live demo:** https://mazhar-codes.github.io/Xevents/

> **Status: client-facing demo / prototype.** There is no backend yet —
> all data (accounts, jobs, messages, payments) is mocked and persisted in
> the browser's `localStorage`. This is intentional: the feature set is
> still being shaped with the client before real development (database,
> authentication, payment gateway, live APIs) begins.

## Tech stack

- [React 19](https://react.dev/) + [Vite](https://vitejs.dev/)
- [Tailwind CSS v4](https://tailwindcss.com/)
- [Framer Motion](https://www.framer.com/motion/) for animation
- [Lucide](https://lucide.dev/) for icons
- No backend — `src/lib/store.jsx` is a mock data/logic layer backed by
  `localStorage`, standing in for a future API

## Getting started

```bash
npm install
npm run dev       # start the dev server
npm run build     # production build to dist/
npm run preview   # preview the production build locally
```

## Demo accounts

The auth page has tap-to-fill demo tiles for all three roles:

| Role   | Email                        | Password  |
| ------ | ---------------------------- | --------- |
| Admin  | `admin@ex-alertbook.com`     | `admin123`  |
| Family | `user@ex-alertbook.com`      | `user123`   |
| Worker | `worker@ex-alertbook.com`    | `worker123` |

## What's in the app

- **Family (user) dashboard** — post a service job with grave location
  (cemetery/sector/grave number), deceased & next-of-kin details, optional
  janazah booking, grave construction and kafan/qabar-chadar add-ons, and
  a memorial products catalog (flowers, wreaths, etc.), all held in escrow
  until the job is completed; an Emergency Transport tab with real
  Pakistani emergency numbers (Edhi 115 / Rescue 1122) and a no-API
  distance/ETA estimator for logging transport requests.
- **Worker dashboard** — browse and request open jobs, upload photo proof,
  chat with the family, and a profile/verification flow (CNIC upload,
  video introduction, service-provider specialty & description) that
  gates job requests until admin-approved.
- **Admin dashboard** — oversee users, workers, jobs, transport requests,
  and complaints; verify workers; export chat logs; track platform
  escrow, commission, and fines.

## Deployment

Pushing to `main` triggers `.github/workflows/deploy.yml`, which builds
the app and publishes `dist/` to GitHub Pages. The Vite `base` path in
`vite.config.js` must match the current GitHub repo name for assets to
resolve correctly on Pages — update it if the repo is ever renamed.
