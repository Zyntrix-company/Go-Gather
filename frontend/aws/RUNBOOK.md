# CloudFront and S3 runbook

Changes a person makes in the AWS console for the pre-rendered site (phases 1–3 of `marketing/15-seo-improvement-spec.md`). Nothing in the repo applies them.

- Bucket: `gatherrgo-frontend` (region `ap-south-1`)
- Distribution: the ID in the GitHub secret `CLOUDFRONT_FRONTEND_DISTRIBUTION_ID`

> **Attach the viewer-request function BEFORE merging the pre-rendered site, and change the error responses only AFTER it is deployed.**
>
> - Merged first: every page's address returns the Home HTML until the function is attached. Browsers then draw the right page, but Google and link previews see Home.
> - Error responses changed first: every page except Home returns 404.

| Step | Needs |
|---|---|
| 2. Functions | Error responses still 403/404 → `/index.html`, 200 |
| 3. Merge and deploy | Step 2 live |
| 4. Error responses → `/404.html`, 404 | Step 3 finished |

## 1. Before you start

- Write down the current settings so you can roll back: the default behavior's function associations, and the custom error responses (screenshots are enough).
- **If the error responses already point to `/404.html`** (the phase 1 version of this runbook was applied), set both back to `/index.html` with status **200** now. Otherwise step 2 makes every page except Home return 404 until step 3 is done.
- Check that `gatherrgo.com` and `www.gatherrgo.com` are both alternate domain names on this distribution. If the apex uses a different distribution, attach the viewer-request function there too.
- The viewer-response function sends HSTS with `includeSubDomains`. Browsers will then refuse plain HTTP on **every** `*.gatherrgo.com` host for a year. Check that `api`, `admin` and any other subdomain work over HTTPS. If one doesn't, remove `; includeSubDomains` from both function files first.

## 2. Create and attach the functions

This is safe on the old site: `/about/index.html` doesn't exist there yet, so the error response still answers with `/index.html`.

CloudFront → Functions → Create function, runtime **cloudfront-js-2.0** (or edit them if they exist from phase 1):

| Function name | Code | Event type |
|---|---|---|
| `gatherrgo-viewer-request` | `frontend/aws/viewer-request.js` | Viewer request |
| `gatherrgo-viewer-response` | `frontend/aws/cloudfront-function.js` | Viewer response |

1. Paste the code from the branch you are about to merge, and save.
2. In the **Test** tab, run the viewer-request function with these inputs:

   | Host header | URL path | Expected |
   |---|---|---|
   | `www.gatherrgo.com` | `/` | request, uri `/index.html` |
   | `www.gatherrgo.com` | `/about` | request, uri `/about/index.html` |
   | `www.gatherrgo.com` | `/about/` | request, uri `/about/index.html` |
   | `www.gatherrgo.com` | `/blogs/thailand-nightlife-guide` | request, uri `/blogs/thailand-nightlife-guide/index.html` (redirects off, see section 9) |
   | `www.gatherrgo.com` | `/blogs.data` | request, uri unchanged |
   | `www.gatherrgo.com` | `/assets/nope.js` | request, uri unchanged |
   | `gatherrgo.com` | `/about` | response, 301 to `https://www.gatherrgo.com/about` |
   | `gatherrgo.com` | `/invite/trip/x` | request, uri `/__spa-fallback.html` |
   | `gatherrgo.com` | `/.well-known/assetlinks.json` | request, uri unchanged |

3. **Publish** each function.
4. Distribution → Behaviors → Default (`*`) → Edit → Function associations: set both. If there are other behaviors, set both there too.
5. Wait until the distribution shows as deployed, then check that pages still load: `/`, `/about`, `/blogs`, and an invite link on `gatherrgo.com`.

## 3. Merge and deploy

Merge the branch and let **Deploy Frontend** finish. Then:

```bash
curl -s https://www.gatherrgo.com/about | grep -c 'Our Story'                # 1 or more
curl -s https://gatherrgo.com/invite/trip/x | grep -c 'noindex'              # 1 or more: the app shell
curl -s https://www.gatherrgo.com/404.html | grep -c 'Page not found'        # 1 or more; needed by step 4
```

## 4. Replace the error responses

Distribution → Error pages. Edit the two existing entries (403 and 404 → `/index.html`, 200):

| HTTP error code | Response page path | HTTP response code | Error caching minimum TTL |
|---|---|---|---|
| 403 | `/404.html` | **404** | 10 |
| 404 | `/404.html` | **404** | 10 |

Keep both: S3 answers 403 for a missing file when CloudFront isn't allowed to list the bucket.

Then create an invalidation for `/*` to clear cached copies of the old error responses.

## 5. Check

```bash
# A missing bundle is a real 404, not HTML with 200
curl -sI https://www.gatherrgo.com/assets/nope.js | head -1                  # 404

# Unknown pages are real 404s
curl -sI https://www.gatherrgo.com/nonexistent | head -1                     # 404

# Pages work, and each is its own canonical
curl -sI https://www.gatherrgo.com/ | head -1                               # 200
curl -s  https://www.gatherrgo.com/about | grep -o '<link rel="canonical"[^>]*>'   # one, ending in /about

# The sitemap lists the blog posts
curl -s https://www.gatherrgo.com/sitemap.xml | grep -c '<loc>'              # 27 or more

# llms.txt is served as text
curl -sI https://www.gatherrgo.com/llms.txt | grep -iE '^(HTTP|content-type)'   # 200, text/plain; charset=utf-8

# Apex redirects to www
curl -sI https://gatherrgo.com/about | grep -iE '^(HTTP|location)'           # 301, https://www.gatherrgo.com/about

# App links and invites stay on the apex, with no redirect
curl -sI https://gatherrgo.com/.well-known/apple-app-site-association | grep -iE '^(HTTP|content-type)'   # 200, application/json
curl -sI https://gatherrgo.com/.well-known/assetlinks.json | grep -iE '^(HTTP|content-type)'              # 200, application/json
curl -sI https://gatherrgo.com/invite/trip/x | head -1                       # 200

# Security headers: 4 lines
curl -sI https://www.gatherrgo.com/ | grep -iE '^(strict-transport-security|x-content-type-options|x-frame-options|referrer-policy)'

# The sitemap is no longer noindex: no output
curl -sI https://www.gatherrgo.com/sitemap.xml | grep -i x-robots-tag

# robots.txt has no Disallow lines: 0
curl -s https://www.gatherrgo.com/robots.txt | grep -c Disallow
```

Also open an invite link on an iPhone and an Android phone with the app installed. It should open the app.

Error responses don't carry the security headers. CloudFront skips viewer-response functions when the origin returns 400 or above.

## 6. S3 lifecycle rule for old bundles (read this first)

The deploy no longer deletes old files in `assets/`, so they build up. The spec asks for a rule that expires `assets/*` after 30 days.

> **Leave this rule off unless someone watches the daily deploy: it can break the site.** S3 counts the 30 days from when a file was uploaded, not from when it stopped being used. Each deploy re-uploads the current bundle and restarts its clock, but after 30 days without a successful deploy the rule deletes the styles, images and scripts the live site is using.

Leaving the rule off is safe and costs almost nothing: a build is about 1 MB.

The daily deploy normally keeps the current files fresh, but it stops if builds fail, or if GitHub turns the schedule off (it does that in public repositories after 60 days without activity). If you still want the rule, set up an alert for failed deploys first. Then go to S3 → `gatherrgo-frontend` → Management → Create lifecycle rule:

- Name: `expire-old-assets`
- Scope: prefix `assets/` (include the trailing slash)
- Action: **Expire current versions of objects**, 30 days after creation

Use the console, not `aws s3api put-bucket-lifecycle-configuration`, which replaces every existing rule on the bucket.

## 7. Repository variables

GitHub → Settings → Secrets and variables → Actions → **Variables**. Set each one when it's ready, then re-run the deploy. An unset variable hides its button.

| Variable | Effect |
|---|---|
| `APP_STORE_URL` | App Store badge |
| `PLAY_STORE_URL` | Google Play badge |
| `DEMO_VIDEO_URL` | "Watch Demo" button |
| `APP_STORE_ID` | Smart App Banner on invite pages |

With no store URL set, the download section shows a notify-me form. Its messages arrive as contact submissions with the subject "Notify me when the app is available".

## 8. Publish blog posts

Posts are pre-rendered, so a new, edited or unpublished post reaches the site and the sitemap with the next deploy. **Deploy Frontend** runs once a day (01:30 UTC). Until then, the address of a new post shows the article in a browser but returns status 404, so don't submit or share it before the deploy.

To publish right away, run the workflow by hand: GitHub → Actions → Deploy Frontend → Run workflow.

To make the admin's Publish button do it (not built yet; needs a backend change):

1. GitHub → Settings → Developer settings → Fine-grained tokens. Limit the token to the `Zyntrix-company/Go-Gather` repository, permission **Contents: Read and write** (GitHub requires it for this call). Note its expiry date.
2. Store it as a **backend** environment variable, e.g. `GITHUB_DISPATCH_TOKEN`. Never put it in the admin app: anyone could read it in the browser.
3. After a post is created, edited, published or unpublished, the backend calls:

   ```bash
   curl -X POST https://api.github.com/repos/Zyntrix-company/Go-Gather/dispatches \
     -H "Authorization: Bearer $GITHUB_DISPATCH_TOKEN" \
     -H "Accept: application/vnd.github+json" \
     -d '{"event_type":"blog-published"}'
   ```

   Success is status 204. A failed call must not block saving the post; the daily run catches up.

The Privacy and Terms text is pre-rendered too, so a new version also needs a deploy to show on the site.

The build fails on purpose if the blogs or legal API is down, or if there are no posts. The live site stays as it was.

`dateModified` and the sitemap use the `updatedAt` of the blog endpoints. A backend from before that field was added still works: the build then uses the publish date. Deploy the backend to get the real edit dates.

Search results show at most about 60 characters of a title and 160 of a description. The site shortens what doesn't fit (`src/app/lib/postMeta.ts`), so keep a post's title within 48 characters and its excerpt between 120 and 160.

## 9. Replace the six old posts with the three guides

The drafts are in `marketing/content/blog/`. Each lists the posts it replaces in its front matter. The redirects are in `aws/viewer-request.js`, switched off by `BLOG_GUIDE_REDIRECTS_ENABLED`.

> **Keep this order.** Redirects switched on before the guides are live send six working pages to a 404.

1. **Finish the drafts.** Replace every `TODO` with a real screenshot, or delete the line. Confirm that the author agrees to be named.
2. **Publish the guides** in the admin panel. Open the rendered Markdown (for example the preview in VS Code), copy it without the front matter and paste it into the editor. Copy title, slug, excerpt and category from the front matter. Set the author yourself, because the form suggests "Vihaan Khanna". The date is the day you publish.
3. **Decide on "show on app".** The app's home screen lists blog posts too. A guide with `show_on_app` on appears there, and unpublishing the old posts removes them from the app as well. Read a guide in the app before you leave it on: links and checklists should look right.
4. **Deploy** (section 8), then check that all three answer 200:

   ```bash
   for s in how-to-plan-a-group-trip group-trip-budget group-trip-ideas; do
     curl -s -o /dev/null -w "%{http_code} $s\n" https://www.gatherrgo.com/blogs/$s
   done
   ```

5. **Switch the redirects on.** Set `BLOG_GUIDE_REDIRECTS_ENABLED = true` in `aws/viewer-request.js` and commit it. Paste the file into the `gatherrgo-viewer-request` function. In the **Test** tab, `www.gatherrgo.com` + `/blogs/thailand-nightlife-guide` must return 301 to `https://www.gatherrgo.com/blogs/group-trip-ideas`. Then **Publish**.
6. **Unpublish the six old posts** in the admin panel and deploy again, so they leave the blog list, the sitemap and `llms.txt`. Don't delete them: you need them to roll back.
7. **Check** each old address, with and without a trailing slash:

   ```bash
   curl -sI https://www.gatherrgo.com/blogs/goa-trip-cost-budget-breakdown | grep -iE '^(HTTP|location)'   # 301, …/blogs/group-trip-budget
   ```

To undo it: publish the old posts, deploy, then set the constant back to `false` and publish the function. Browsers may remember a redirect for an hour.

## 10. Roll back

1. Set the error responses back to `/index.html` with 200 **first**.
2. Revert the merge and let the deploy finish. The new viewer-request function works with the old site, so it can stay.
3. Invalidate `/*`.

Browsers that already received the HSTS header keep it for up to a year.
