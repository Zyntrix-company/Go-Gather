# GatherrGo — Marketing website (`frontend/`)

Vite + React + TypeScript public site for **GatherGo / GatherrGo** (landing, legal pages, SEO). Figma-derived UI lives in this package.

- **Design reference:** [Figma — GatherrGo](https://www.figma.com/design/2xmI17hMKkO25OYEgMmERH/GatherrGo)

---

## Tech Stack

| Purpose | Technology |
|---------|-----------|
| Build tool | Vite 6.3.5 |
| Framework | React 18 + TypeScript |
| Routing | react-router-dom v7 (every page except Home is lazy-loaded) |
| Styling | Tailwind CSS 4 (Vite plugin) |
| Animation | motion (`LazyMotion`; use `m.div`, not `motion.div`) |
| Icons | lucide-react |

Minimum browsers: Safari / iOS 15.4, Chrome / Edge 111, Firefox 128, Samsung Internet 22 (`.browserslistrc`, `vite.config.ts`).

Images in `src/assets/images/` are resized WebP. Full-size originals are in `design-originals/`, which is not part of the build.

---

## Pages

Routes (see `src/app/App.tsx`; unknown paths show the `NotFound` page):

- `/` **Home** — hero, features, app download CTA
- `/about` — team and product story
- `/careers`, `/careers/social-media-manager`, `/careers/design-intern`
- `/blogs`, `/blogs/:id` — posts served by the backend `blogs` module
- `/contact` — inquiry form (posts to `VITE_API_URL/api/contact`)
- `/privacy`, `/terms` — legal
- `/data-deletion` — account/data deletion instructions
- `/invite/:type/:token` — invite landing page (trip / event / friend); validates the token and shows install links

SEO: `sitemap.xml` and `robots.txt` in `public/`. **Universal/App Links:** `public/.well-known/apple-app-site-association` and `assetlinks.json` are served from `gatherrgo.com`.

---

## Scripts

```bash
cd frontend
npm install
npm run dev      # local dev server (http://localhost:5173)
npm run build    # production build → dist/
npm run preview  # preview the production build locally
```

Build-time env (see also GitHub Actions `frontend-deploy.yml`):

- `VITE_API_URL` — public API base URL (e.g. `https://api.gatherrgo.com`)
- `VITE_CONTACT_RECEIVER_EMAIL` — set by the deploy workflow (not currently read in `src/`)
- `VITE_APP_STORE_URL`, `VITE_PLAY_STORE_URL` — store badges; each shows only when set. With neither set, the download section shows a notify-me form
- `VITE_DEMO_VIDEO_URL` — shows the "Watch Demo" button when set
- `VITE_APP_STORE_ID` — Smart App Banner on invite pages

---

## Deploy

On **push to `main`** with changes under `frontend/**`, `.github/workflows/frontend-deploy.yml` builds and uploads **`dist/`** to **S3** (`gatherrgo-frontend`) and invalidates **CloudFront**. Details: repo root **`README.md`** → *CI/CD & GitHub Actions*. CloudFront functions, error responses and post-deploy checks: **`aws/RUNBOOK.md`**.

---

## Monorepo

This folder is one part of the GatherGo repo. Mobile app: `../app/`, API: `../backend/`, overview: **`../README.md`**.

Third-party copy in legal pages references **Google Maps**, **Gemini AI** (suggestions), **AWS**, etc., as described in Terms/Privacy source files under `src/`.
