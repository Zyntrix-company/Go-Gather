# GatherrGo Website Spec: SEO 34 → 90+ and reliable loading on every browser

**Version 2, 22 Dec 2026.** Supersedes v1 (26 Oct 2026).

**Sources**
- `GatherrGo-SEO-Audit-Report.docx` (19 Oct 2026): **34/100** on a nine-criterion weighted rubric. This is the official baseline.
- `04-seo-report-landing-page.md` (19 Oct 2026): code-level audit. Its 46/100 uses a different rubric, so don't compare it with the 34.
- Cursor plan `C:\Users\vansh\.cursor\plans\gatherrgo_seo_phases_51d3f646.plan.md` (5 Nov 2026): step-by-step plan. Its review findings are merged into this spec.
- Admin report (Dec 2026): the site sometimes doesn't load in some browsers, and is sometimes slow on iOS.
- Re-verification on 22 Dec 2026 against the live site (`curl`) and a local production build. Findings are in sections 1 and 2.

Effort labels: Small / Medium / Large. **[V]** = verified on 22 Dec 2026. **[H]** = hypothesis, still to confirm.

---

## 0. Decisions (made in v2)

| # | Question | Decision | Why |
|---|---|---|---|
| D1 | How to pre-render | **React Router 7 framework mode, `ssr: false` + `prerender`**. Fallback: `vite-react-ssg`. | The site already runs `react-router@7.13`, so there's no new dependency. Each route's `meta` export replaces `react-helmet-async`, which removes the duplicate-canonical bug at its source. The output is still static files on S3. |
| D2 | Which score to track | The 34/100 rubric from the .docx audit, re-run monthly. | It's the only measured, weighted baseline. |
| D3 | Where CTAs point before both stores are confirmed live | Config-driven. `VITE_APP_STORE_URL` and `VITE_PLAY_STORE_URL` are set as repository variables. A store badge shows only when its URL is set. With neither set, "Get Started" scrolls to a `#download` section with an email "notify me" form that uses the existing `/api/contact`. | Works today and switches over when the stores go live, with no code change. |
| D4 | Blog authors | Use the real team members already on the About page. Default to the founder until others agree to be named. | E-E-A-T needs named, real authors. |
| D5 | The 6 thin blog posts | Merge them into **3 deep guides** of 1,500–2,500 words each. 301 the other 3 URLs to the matching guide. | Fewer, stronger pages. No new thin content. |
| D6 | Minimum supported browsers | **Safari / iOS 15.4+, Chrome / Edge 111+, Firefox 128+, Samsung Internet 22+**, plus in-app browsers on those engines. Older browsers get readable, unstyled pre-rendered HTML, not a blank page. | Tailwind v4 needs these versions (section 2, cause C5). The JS bundle already works on older Safari. Supporting iOS ≤ 15.3 would mean dropping Tailwind v4, and that user share is very small. |
| D7 | The apex domain | Return a 301 from `gatherrgo.com` to `www` for everything **except** `/.well-known/*` and `/invite/*`, which must keep returning 200 on the apex. | iOS (`applinks:gatherrgo.com`), Android (`android:host="gatherrgo.com"`) and the backend (`APP_INVITE_BASE_URL=https://gatherrgo.com/invite`) all use the apex. Apple and Google don't follow redirects for association files. |
| D8 | AWS changes | Code and the deploy workflow are changed in the repo. CloudFront console changes are written as a runbook (`frontend/aws/RUNBOOK.md`) and applied by a person. | No agent changes production infrastructure. |

---

## 1. Status on 22 Dec 2026: done and not done

### Update after Phase 4 (branch `feat/site-content`, 22 Dec 2026)

The code below is done and tested on a local build. **It isn't merged, deployed or live.** The branch is based on `feat/site-prerender`, which isn't merged into main either.

| Item | Status |
|---|---|
| Content plan, claim check and competitor sources | Done: `16-content-plan.md` |
| WS-6: Home FAQ (10 questions) with `FAQPage` JSON-LD, "GatherrGo is…" on Home and About | Done |
| WS-6: unique titles (max 60) and descriptions (120–160) on every page | Done, checked at build |
| WS-6: "Watch Demo" video | Not done: there is no video yet |
| WS-7a: authors | One team data file; posts by a team member link to About. **No `/authors` pages** (owner decision, 22 Dec 2026). All 6 posts are by "Vihaan Khanna", who isn't on the team page, so that name has no link. |
| WS-7a: 3 guides that replace the 6 posts | Drafts in `content/blog/`. Not published. Original screenshots are missing. |
| WS-7a: 301s from the old posts | Written, **off** (`BLOG_GUIDE_REDIRECTS_ENABLED` in `frontend/aws/viewer-request.js`; runbook section 9) |
| WS-7b: new pages | **One `/features` page and one `/help` page** (owner decision, 22 Dec 2026). Built and removed again: 6 single-feature, 3 `/plan` and 2 `/compare` pages (commit `200d467`). The rest of WS-7b is not planned. |
| WS-8: `/llms.txt` generated at build; AI crawlers allowed in `robots.txt` | Done, checked at build |
| WS-8: monthly AI share-of-voice prompts | Not started (a person) |
| `updatedAt` in the public blog API; used for `dateModified` and `lastmod` | Done in code. The site uses the publish date until the backend is deployed. |
| Indexable URLs | 15 (13 before). The 35–45 target no longer applies; growth would come from guides. |
| Lighthouse mobile, median of 3, local build | Home 96, `/features` 99, CLS 0 on both |

### Status before the work started

| Item | Status |
|---|---|
| Titles, descriptions, OG and Twitter tags; the `SEO.tsx` component on all 12 pages | Done |
| `noindex` on `/invite`, `/careers/social-media-manager` and `/careers/design-intern` | Done, but `robots.txt` blocks the two careers pages, so Google never reads their `noindex` |
| `robots.txt` and the static `sitemap.xml` (7 URLs, `lastmod` April 2026) | Exist. The sitemap is stale and has no blog posts. |
| HTTP → HTTPS redirect, Brotli compression, `index.html` served `no-cache` | Done [V] |
| Hard-coded homepage canonical in `index.html`; Helmet adds a second one | **Not fixed** [V] |
| Real 404 page | **Not fixed.** `App.tsx:48` has `path="*" → <Home />`, and `/nonexistent-xyz` returns 200 [V] |
| Apex → www redirect | **Not fixed.** `https://gatherrgo.com/` returns 200 [V] |
| Security headers (`aws/cloudfront-function.js`) | **Not live.** No HSTS header on the live site [V] |
| Duplicate and invalid JSON-LD (`index.html` + `Home.tsx`, `ItemList`, `SearchAction`) | **Not fixed** |
| Pre-rendering, blog sitemap, `BlogPosting` schema | **Not started** |
| Image optimisation | **Not started** (see C2) |
| Hero copy (D-007 in `09-decision-log.md`) and removal of "Join thousands of travelers" | **Not applied.** The old copy is still at `Home.tsx:140` and `Home.tsx:792–795` [V] |
| Dead "Get Started" and "Watch Demo" buttons | **Not fixed** |
| Search Console, Bing Webmaster, analytics | No evidence in the repo |
| Off-site work (directories, roundups) | No record |

---

## 2. Why the site fails to load or loads slowly (new in v2)

All of this was checked on 22 Dec 2026 with a local `vite build` and `curl` against production.

| # | Cause | Evidence | Effect on users |
|---|---|---|---|
| **C1** | **A missing JS or CSS file returns the homepage HTML with status 200.** Combined with `aws s3 sync … --delete` in `frontend-deploy.yml`, every deploy deletes the previous build's bundle. | [V] `curl -I https://www.gatherrgo.com/assets/does-not-exist.js` returns `200 text/html` (`X-Cache: Error from cloudfront`). CloudFront's SPA error page answers every unknown path, including `/assets/*`. | Any browser holding an older page requests a bundle that no longer exists. Examples: an iOS Safari tab restored from memory, back/forward cache, a home-screen shortcut, or the Instagram, WhatsApp or LinkedIn in-app browser. It gets HTML instead, the module fails with a MIME-type error, and the page stays **blank white**. A reload fixes it, which is why it feels random ("sometimes doesn't load"). |
| **C2** | **Very large images.** Four team photos are 1.83–1.91 MB PNGs each. Two (`yuki-tanaka.png` and `ahmed.png`) are on the **homepage**, inside small phone mockups. All four are on About. Seven more PNGs are 58–432 KB. There are 8 Unsplash hotlinks at `w=1080`. Nothing has `loading="lazy"` or `width`/`height`. | [V] build output | The homepage downloads about **4.5 MB of images** and About about **8 MB**. On iOS over mobile data that means slow loads. Older iPhones may also reload the tab under memory pressure (see C4). |
| **C3** | **Nothing is visible until all the JS runs.** The site is client-rendered: one 487 KB bundle (146 KB gzipped), with all 12 pages bundled up front (no lazy loading). The fonts load through a render-blocking `@import` of Google Fonts inside the CSS. **55** `motion` elements start at `opacity: 0`, including the hero image, so they stay invisible until JS and IntersectionObserver run. | [V] build output; `src/styles/fonts.css`; `Home.tsx:155` and others | Mobile LCP is 5.2 s and TBT 830 ms (audit). On a slow iPhone the page looks empty for several seconds. |
| **C4** | **Heavy GPU effects.** **30** `backdrop-blur` usages, combined with the large images above. | [V] grep | Scroll jank, and on older iPhones "A problem repeatedly occurred on this page" tab reloads. **[H]**: plausible, not yet reproduced on a device. |
| **C5** | **The CSS needs Safari 15.4+.** Tailwind v4 output uses `@layer` (5 uses), `oklch()` (104), `@property` (88) and `color-mix()` (129). `vite.config.ts` sets `build.target: ['es2019','safari12']`, which down-levels **JS only**. Tailwind 4.1's built-in fallbacks cover `@property` and `color-mix`, but browsers without `@layer` drop the whole layered stylesheet. | [V] built CSS | iOS / Safari ≤ 15.3 shows an **unstyled or broken** page. The JS bundle uses no modern APIs that would break older Safari (checked for `structuredClone`, `Object.hasOwn`, `.at()` and others). |
| **C6** | **Every page except `/` is served from CloudFront's error path.** | [V] `/about` returns `X-Cache: Error from cloudfront` | Deep links are never edge-cached as real objects, so time to first byte on every non-root page is slower. Pre-rendering fixes this, because each page becomes a real file. |
| **C7** | **Third-party requests on first paint**: Google Fonts CSS and font files, and Unsplash. | [V] | If a network or blocker slows or blocks these hosts, the page stalls or shows a flash of unstyled text. |

**What to ask the admin** (to confirm the remaining hypotheses): which device, iOS version and browser (Safari, Chrome, or an in-app browser such as Instagram or WhatsApp), which URL, whether a reload fixed it, and a screen recording if possible.

---

## 3. Root causes of the audit symptoms (from v1, still accurate)

| Audit symptom | Cause in the code |
|---|---|
| Every page declares the homepage as its canonical | `index.html` hard-codes `canonical`, `og:url`, title and description. Helmet **adds** a second canonical at runtime, and crawlers take the first. |
| Search engines and AI crawlers see a blank page | Client-rendered SPA (`<div id="root"></div>`). Blog posts are fetched in the browser. |
| Soft 404 | `path="*" → <Home />`, plus CloudFront's error page → `index.html` with 200. |
| Duplicate and invalid schema | The same Organization, WebSite, MobileApplication and ItemList are in both `index.html` and `Home.tsx`. A `SiteLinksSearchBox` sits inside an `ItemList`. The `SearchAction` targets `/blogs?q=`, which `Blogs.tsx` never reads. Google retired the sitelinks search box in Nov 2024. |
| Sitemap has 7 URLs and no blogs | `public/sitemap.xml` is hand-written. |
| Careers pages are noindex but blocked | `robots.txt` blocks pages that also set `noIndex`. |
| Dead CTAs | `<button>`s with no handler (`Home.tsx:144–150`, plus the closing CTA). There are no store URLs anywhere in `frontend/src`. |
| No security headers; apex not redirected | `aws/cloudfront-function.js` isn't attached. No apex rule exists. |

---

## 4. Workstreams

### WS-0 Reliability and browser compatibility (Small–Medium): fixes the admin's report. **Do first.**

1. **Stop serving HTML for missing assets (C1).**
   - Remove `--delete` from the `assets/` sync in `frontend-deploy.yml`. Old hashed bundles then stay available. Add an S3 lifecycle rule (runbook) to expire `assets/*` objects after 30 days.
   - Add a CloudFront **viewer-request** function (`aws/viewer-request.js`, new):
     - `/assets/*` passes through untouched.
     - The apex host gets a 301 to `www`, except `/.well-known/*` and `/invite/*` (D7).
     - Before pre-rendering: rewrite extensionless paths to `/index.html` (the SPA fallback lives here, not in the error pages).
     - After pre-rendering: rewrite `/about` → `/about/index.html`, and `/invite/*` → `/invite/index.html` (the app shell).
   - Runbook: remove the custom error responses that map 403/404 → `/index.html` 200. Replace them with 403/404 → `/404.html` **status 404** (once a 404 page exists; until then, keep the rewrite in the function). A missing `/assets/x.js` then returns a real 404.
2. **Self-healing reload.** Add a small inline script to `index.html`, before the module script. If the main module or a lazy chunk fails to load (`vite:preloadError`, or the `error` event on the module script), reload once and store a flag in `sessionStorage` so it can't loop.
3. **Images (C2).**
   - Resize the four team photos to their display size, about 2× the rendered width (around 400–600 px), as WebP or AVIF with a JPEG fallback. Target **under 60 KB each**.
   - Convert the other PNGs.
   - Self-host the Unsplash photos at display size.
   - Add `width`/`height` to every image. Add `loading="lazy" decoding="async"` below the fold, and `fetchpriority="high"` on the hero image.
   - Target: **homepage image weight ≤ 600 KB**.
4. **Make content visible without waiting for animations (C3).**
   - Never start the hero or the LCP image at `opacity: 0`.
   - Wrap the app in `<MotionConfig reducedMotion="user">`.
   - For other reveal animations, animate `transform` only, or make sure the content is visible when JS hasn't run yet.
5. **Fonts (C3, C7).** Self-host Nunito 700/800 as woff2, using `@font-face` with `font-display: swap`. Preload the weight used above the fold. Remove the Google Fonts `@import`.
6. **Bundle (C3).**
   - Lazy-load routes (`React.lazy`, or route modules in framework mode).
   - Remove unused dependencies: `@mui/*`, `@emotion/*`, `recharts`, `react-dnd*`, `react-slick`, `react-responsive-masonry`, and any other package not imported outside `components/ui`. Delete unused `components/ui/*` files such as `chart.tsx`.
   - Target: the homepage's initial JS is **≤ 90 KB gzipped** (it's 146 KB gzipped today).
7. **Blur (C4).** Remove `backdrop-blur` from scrolling content. Keep it on the fixed header at most. Replace it with a semi-opaque solid background, which looks the same in practice.
8. **Browser floor (C5, D6).**
   - Set `build.target` and `build.cssTarget` to `['es2020','safari15.4','chrome111','firefox128']`.
   - Update `.browserslistrc` to match D6. The current `Safari >= 12` is misleading.
   - Pre-rendered HTML (WS-1) keeps content readable on anything older.
9. **Test matrix.** Before calling WS-0 done, test on:
   - iOS 15.4, 16, 17 and 18 in Safari
   - Chrome on iOS
   - Instagram and WhatsApp in-app browsers (open a link shared in a chat)
   - Android Chrome and Samsung Internet
   - Desktop Safari, Chrome, Firefox and Edge

   Use real devices, or BrowserStack if available. For each, test a cold load, a reload, and a tab kept open across a deploy.

**Acceptance:**
- `curl -I https://www.gatherrgo.com/assets/nope.js` returns **404**.
- A tab opened before a deploy still works after it, or reloads itself once.
- Homepage on mobile Lighthouse: LCP ≤ 2.5 s, homepage transfer ≤ 1 MB.
- No blank page on any device in the matrix.

### WS-1 Pre-render every public page (Large): criteria 1, 4, 8; causes C3, C6

- Move to **React Router 7 framework mode** (D1). Routes go in `app/routes.ts`, and each page becomes a route module.
- Replace `react-helmet-async` and `SEO.tsx` with each route's `meta` export, using a shared `buildMeta()` helper for canonical, OG, Twitter and JSON-LD.
- `react-router.config.ts`: `ssr: false`. `prerender()` returns the static paths plus every blog slug from `GET /blogs?client=web` at build time.
- Blog routes use a `loader` at build time, so the article HTML ships in the file.
- `/invite/:type/:token` stays client-only. Emit a `/invite/index.html` app shell, and keep it `noindex`.
- Strip every page-specific tag from `index.html` (title, description, canonical, OG, Twitter, JSON-LD). Keep only charset, viewport, icons, theme-color and the WS-0 reload script.
- Deploy (`frontend-deploy.yml`, **not** `deploy.sh`):
  - Upload every `*.html` with `text/html; charset=utf-8` and `no-cache`. Today only the root `index.html` gets this; everything else falls into the 24-hour sync.
  - Invalidate `/*` HTML paths. The current invalidation list doesn't cover `/about/index.html` and the others.
- Republish on every new blog post: an admin "Publish" action triggers the workflow through `repository_dispatch`.
- *Fallback* if the migration stalls: `vite-react-ssg`. Helmet stays, so the `index.html` tag removal is still required.

**Acceptance:**
- `curl -s https://www.gatherrgo.com/about | grep -c '<h1'` returns 1, and the body text is present without JS.
- There is exactly one `<link rel="canonical">` per URL, pointing to itself.
- View-source of a blog post contains the full article.

### WS-2 Status codes, headers and robots (Small): criteria 1, 7

- A `NotFound` route (`noindex`, with links to Home and the blog) replaces `path="*" → Home`. The pre-render emits `404.html`.
- Apex → www and the asset 404 behaviour come from WS-0.
- Attach `aws/cloudfront-function.js` as the **viewer-response** function, after deleting its `/sitemap.xml` noindex block. It can't share an event type with the viewer-request function, and it doesn't need to.
- `robots.txt`: remove the two careers `Disallow` lines so their `noindex` is read. Give `/data-deletion` `noIndex` and remove its `Disallow`. Explicitly allow GPTBot, ClaudeBot, PerplexityBot and Google-Extended.

**Acceptance:**
- `curl -I /nonexistent` returns 404.
- `curl -I https://gatherrgo.com/about` returns 301 to www.
- `curl -I https://gatherrgo.com/.well-known/apple-app-site-association` returns 200 `application/json`.
- `curl -I https://gatherrgo.com/invite/trip/x` returns 200.
- HSTS, nosniff, X-Frame-Options and Referrer-Policy are all present.

### WS-3 Structured data from one source (Small): criterion 5

One JSON-LD `@graph` per page, emitted from `meta`. No copies in `index.html` or `Home.tsx`.

| Page | Schema |
|---|---|
| All | `Organization` (logo, `sameAs` only for profiles that exist, `contactPoint`) + `WebSite` (**no** `SearchAction`) |
| Home | + `MobileApplication` (`offers` price 0; `downloadUrl` / `installUrl` only when the store URLs are set; `aggregateRating` only once real ratings exist) + `FAQPage` |
| Blog post | `BlogPosting` (headline, image, `datePublished`, `dateModified`, `author` → `Person` with a URL) + `BreadcrumbList` |
| Author page | `Person` |
| Feature and comparison pages | `WebPage` + `BreadcrumbList` |

- Delete the "Site Navigation" `ItemList` and the `SiteLinksSearchBox`.
- Use `og:type` = `article` on posts.
- Make the OG image dimensions match the real file (re-export at **1200×630**). Delete `public/Frame 84.png` and `Frame 85.png`.

**Acceptance:** zero errors and zero warnings in the Rich Results Test and validator.schema.org for Home, one post, one author page and the FAQ.

### WS-4 Sitemap automation and measurement (Small): criterion 7

- Generate `sitemap.xml` at build time from the pre-render route list plus blog slugs.
  - `lastmod` = the post's `updated_at`, or the git commit date for static pages.
  - Drop `changefreq` and `priority`.
  - Exclude `noindex` URLs.
- Verify **Google Search Console** (domain property) and **Bing Webmaster Tools**, and submit the sitemap. Ping **IndexNow** on each deploy.
- Add privacy-friendly analytics (GA4 with consent, or Plausible). Put UTM parameters on store links.

**Acceptance:** the sitemap URL count equals the indexable pre-rendered URL count. Search Console shows "Success" and no "Submitted URL marked noindex".

### WS-5 Performance (Medium): criteria 4, 6

WS-0 covers images, fonts, bundle size and blur.

What remains:
- Descriptive image file names (e.g. `group-expense-split-screen.webp`).
- Rewritten alt text. Fix the empty `alt=""` on the blog images (`Blogs.tsx:99`, `BlogDetail.tsx:166`). Replace generic alt text such as "Community Feed 1".
- Lazy-load `motion` below the fold.

**Targets** (mobile Lighthouse): Performance ≥ 90, LCP ≤ 2.5 s, TBT ≤ 200 ms, CLS ≤ 0.1.

**Acceptance:** the median of 3 runs is ≥ 90. PageSpeed Insights shows no image opportunities over 50 KB.

### WS-6 On-page and homepage copy (Small–Medium): criteria 2, 8

- **Hero (D-007, approved 19 Oct):** keep the H1 "Group Travel, Organized. Finally." Change the subcopy to **"Plan, vote, store tickets and split costs with your group, all in one space."** Add one keyword sentence below it that naturally includes "group trip planner", "shared itinerary" and "split travel expenses".
- **Remove "Join thousands of travelers and event planners…"** (`Home.tsx:792–795`). Replace it with a verifiable line, or drop it.
- **Headings:** change the H4s in `Home.tsx` (lines 271, 337, 366, 393, 417, 605, 776) to H3s, or to `<p>` where they're card labels.
- **CTAs (D3):** real `<a href>` links. "Watch Demo" points to the YouTube promo and is embedded with `VideoObject` schema. If the video doesn't exist yet, hide the button.
- **FAQ:** add one to Home with 8–10 questions, each answered first in 40–60 words. Examples: "Is GatherrGo free?", "How does expense splitting work?", "Can friends without the app join a trip?". **No currency-conversion claim** (A-006). **No receipt-scanning claim** until it's verified (F-006).
- **Brand:** use "GatherrGo" everywhere in visible copy and alt text. Fix "Ready to Gatherr?".
- **Titles:** `{Primary keyword} – GatherrGo`, at most 60 characters, unique per page.

### WS-7 Content and E-E-A-T (Large, ongoing): criteria 3, 8

1. **Fix trust problems now:** use real 2026 publish dates, show "Updated {date}", and name real authors (D4) with `/authors/:slug` pages linked from About.
2. **Merge the 6 posts into 3 deep guides (D5).** Add 301s for the retired URLs in the viewer-request function.
3. **New page types**, targeting **35–45 indexable URLs** within 3 months:

| Type | Pages | Target queries |
|---|---|---|
| `/features/*` | split-expenses, shared-itinerary, trip-documents, group-photos, polls, swee-ai-assistant | "split travel expenses app", "shared trip itinerary", "AI trip planner for groups" |
| `/plan/*` | bachelor/bachelorette trip, family reunion, friends' road trip, destination-wedding guests, college trip, corporate offsite | "how to plan a bachelorette trip" |
| `/compare/*` | vs Splitwise, vs Wanderlog, vs TripIt, vs Tripsil; "best group travel apps 2027" | "splitwise alternative for trips" |
| `/help` | 10–15 how-to answers | long-tail questions |

- Comparison pages must be factual and fair. Verify every claim against the competitor's current listing (F-002).
- Publish 2 deep posts per month, linked to each other and to the feature pages (hub and spoke).

**Acceptance:** each post has at least 1,500 words, a named author, a real date, at least one original screenshot, and internal links.

### WS-8 AI search readiness (Small): criterion 8

- Pre-rendered HTML (WS-1).
- Answer-first copy and FAQs.
- A clear "GatherrGo is…" definition on Home and About.
- Add `/llms.txt`.
- Track monthly with AI share-of-voice prompts, e.g. "best app to plan a group trip".

### WS-9 Off-site authority (Large, ongoing): criteria 9, 8

**Targets at 6 months:** 40+ referring domains, 3+ "best group travel app" roundups, and a store rating ≥ 4.5 from 50+ reviews.

1. Store listings live and linked both ways (`11-store-listing.md`).
2. Directories:
   - Product Hunt
   - AlternativeTo (as an alternative to Splitwise, Wanderlog and TripIt)
   - BetaList
   - Indie Hackers (a product page already exists)
   - SaaSHub
   - G2 / Capterra
   - Crunchbase
   - LinkedIn page

   Check that every `sameAs` profile exists and links back to the site.
3. Outreach to roundup authors, digital PR (Qwoted, Featured), and genuine community participation.
4. Run a backlink-gap check against Wanderlog and Splitwise each quarter.

---

## 5. Order of work and expected score

| Phase | Window | Work | Expected score |
|---|---|---|---|
| **1. Reliability and quick wins** | Week 1 | WS-0, plus the code parts of WS-2, WS-3 and WS-6 that don't depend on pre-rendering. Write the runbook. | ~50, and the admin's issue is fixed |
| 2. Infra (a person, using the runbook) | Week 1–2 | Viewer-request and viewer-response functions, error responses, S3 lifecycle rule, Search Console and Bing | ~55 |
| 3. Pre-render | Weeks 2–4 | WS-1, WS-4 sitemap, WS-3 moved into `meta`, WS-5 remainder | ~70 |
| 4. Content | Months 2–3 | WS-7, WS-8 | ~80 |
| 5. Authority | Months 1–6 | WS-9 | 88–93 |

The ceiling past ~82 depends on store listings, reviews and roundup coverage. Code alone can't get there.

## 6. Verification

- **Monthly:** re-audit with the same 34/100 rubric. Save each result next to this spec as `16-seo-reaudit-YYYY-MM.md`.
- **After every deploy:** run the curl checks from WS-0 and WS-2.
- **Track these KPIs:**
  - Search Console indexed pages vs sitemap count (target ≥ 90%)
  - Non-brand clicks
  - CrUX field data
  - Referring domains
  - AI share-of-voice
  - Store installs from the web
- **Every quarter:** re-run the browser test matrix (WS-0 step 9).

## 7. Still open (doesn't block phase 1)

1. Are both store listings live? If they are, set `APP_STORE_URL`, `PLAY_STORE_URL` and `APP_STORE_ID` as repository variables.
2. Does the YouTube demo video exist?
3. Which team members agree to be named as authors?
4. The admin's device, browser and URL details for the loading report (section 2).
