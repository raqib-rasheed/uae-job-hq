# UAE Job HQ

Approve-to-open command center for **full-time frontend roles in the UAE**. Hunt scores listings against a profile. You approve. You still click Apply.

Built to run on **Netlify Free**, with page copy and live jobs in **Sanity**, and reusable CV variants in **GitHub**.

This repo ships a **demo profile** (Maya Krishnan) so you can publish it without leaking a real phone number, salary, or passport. Fork it, connect your own Sanity project, deploy.

## What Phase 0 includes

- Astro static HQ: Command, Matches, Pipeline, CVs, Hunt, Playbook
- Sanity schemas + Studio (`npm run studio`) + `npm run seed`
- Demo seed if Sanity env vars are missing
- Netlify config (no server render, no functions yet)

Phase 1 (next): Netlify scheduled hunter, exact-match phone alerts, CV Release PDFs.

## Quick start

```bash
npm install
cp .env.example .env
npm run dev
```

Open [http://localhost:4321](http://localhost:4321). IBM Plex and Lucide-style icons are already in the UI.

### Connect Sanity (optional for local demo)

1. Create a free project at [sanity.io/manage](https://www.sanity.io/manage).
2. Put `PUBLIC_SANITY_PROJECT_ID` and a **write** token in `.env`.
3. `npm run seed` then `npm run studio`.
4. On Netlify, add the same `PUBLIC_*` variables. Never set `SANITY_API_TOKEN` as `PUBLIC_`.

Without those keys the site still builds from `src/data/demo.ts`.

### Deploy on Netlify Free

1. Push this repo to GitHub.
2. New site → import from Git → build `npm run build`, publish `dist`.
3. Add env vars if you use Sanity.

Do not enable SSR or On-Demand Builders. They spend the 300-credit Free cap. The hunter in Phase 1 is the only scheduled function.

## CV variants

| File | Use when |
| --- | --- |
| `cv/uae-frontend/main.tex` | Pure frontend / UI Engineer JDs |
| `cv/uae-frontend/variants/fullstack-frontend-heavy.tex` | UAE “Full Stack” JDs that are React/TS first |
| `cv/uae-frontend/variants/{slug}.tex` | One high-match JD overlay |

The HQ **CVs** page is a catalog. GitHub is the file store. Put compiled PDFs on a GitHub **Release**, then paste the asset URL into the Sanity `cvVariant.releaseUrl` field.

For Cursor tailoring, copy `profile/profile.example.yaml` to `profile/profile.yaml` (gitignored). Do not invent metrics. Do not commit date of birth or passport.

## Guardrails

- UAE only. No mass-apply. No LinkedIn/Bayt login bots.
- Exact match = UAE location + frontend/React title + senior/staff + React/TS + score ≥ 88.
- Submit stays a human click.

## Operator scripts (legacy, still local)

`python3 scripts/agent/hunt.py` still writes the old HTML HQ. Phase 1 replaces that clock with a Netlify scheduled function. Keep `profile/profile.yaml` off git.
