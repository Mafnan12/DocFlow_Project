# DocFlow case-study site

A single-page portfolio site for DocFlow. Next.js 15 (static export), React 19, Motion for animation.

## Run locally

```bash
cd web
npm install
npm run dev      # http://localhost:3000
npm run build    # static site is written to web/out/
```

## Deploy on Vercel (free Hobby plan)

1. Push the repo to GitHub.
2. In Vercel: **Add New > Project**, import `Mafnan12/DocFlow_Project`.
3. Set **Root Directory** to `web` (the Python project lives in the repo root; the site is only in `web/`).
4. Framework preset: **Next.js** (auto-detected). No environment variables are needed.
5. Deploy. Every push to `main` redeploys automatically.

Social previews use `VERCEL_PROJECT_PRODUCTION_URL`, which Vercel sets itself.

## Content rules

- No benchmark numbers appear on this site until `docs/RESULTS.md` has real ones (project rule 3).
- The invoice in the inspector and the "anti-gaming gate" amounts are labelled as illustrative fixtures.
- The 180 / 340 counts are the real dev / test split sizes from `scripts/make_splits.py`.
