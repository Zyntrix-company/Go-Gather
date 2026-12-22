# CloudFront and S3 runbook

Changes a person makes in the AWS console to finish phase 1 of `marketing/15-seo-improvement-spec.md`. Nothing in the repo applies them.

- Bucket: `gatherrgo-frontend` (region `ap-south-1`)
- Distribution: the ID in the GitHub secret `CLOUDFRONT_FRONTEND_DISTRIBUTION_ID`

**Do the steps in this order.** Step 4 before step 3 would make every page except Home return 404.

## 1. Before you start

- Write down the current settings so you can roll back: the default behavior's function associations, and the custom error responses (screenshots are enough).
- Check that `gatherrgo.com` and `www.gatherrgo.com` are both alternate domain names on this distribution. If the apex uses a different distribution, attach the viewer-request function there too.
- The viewer-response function sends HSTS with `includeSubDomains`. Browsers will then refuse plain HTTP on **every** `*.gatherrgo.com` host for a year. Check that `api`, `admin` and any other subdomain work over HTTPS. If one doesn't, remove `; includeSubDomains` from both function files first.

## 2. Deploy the code

Merge the branch and let **Deploy Frontend** finish. This uploads `404.html`, which step 4 needs:

```bash
curl -sI https://www.gatherrgo.com/404.html | head -1    # 200
curl -s  https://www.gatherrgo.com/404.html | grep -c 'Page not found'    # 1 or more; 0 means it is not uploaded
```

## 3. Create and attach the functions

CloudFront → Functions → Create function, runtime **cloudfront-js-2.0**:

| Function name | Code | Event type |
|---|---|---|
| `gatherrgo-viewer-request` | `frontend/aws/viewer-request.js` | Viewer request |
| `gatherrgo-viewer-response` | `frontend/aws/cloudfront-function.js` | Viewer response |

1. Paste the code and save.
2. In the **Test** tab, run the viewer-request function with these inputs:

   | Host header | URL path | Expected |
   |---|---|---|
   | `www.gatherrgo.com` | `/about` | request, uri `/index.html` |
   | `www.gatherrgo.com` | `/assets/nope.js` | request, uri unchanged |
   | `gatherrgo.com` | `/about` | response, 301 to `https://www.gatherrgo.com/about` |
   | `gatherrgo.com` | `/invite/trip/x` | request, uri `/index.html` |
   | `gatherrgo.com` | `/.well-known/assetlinks.json` | request, uri unchanged |

3. **Publish** each function.
4. Distribution → Behaviors → Default (`*`) → Edit → Function associations: set both. If there are other behaviors, set both there too.
5. Wait until the distribution shows as deployed, then check that pages still load: `/`, `/about`, `/blogs`, and an invite link on `gatherrgo.com`.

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

# Pages still work
curl -sI https://www.gatherrgo.com/ | head -1                               # 200
curl -sI https://www.gatherrgo.com/about | head -1                          # 200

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

**Expected until phase 3:** `curl -I https://www.gatherrgo.com/nonexistent` still returns **200**. Until pages are pre-rendered, CloudFront can't tell a real path from a wrong one. The page itself shows "Page not found" and is `noindex`. Wrong paths with a file extension (`/nope.html`) do return 404.

Error responses don't carry the security headers. CloudFront skips viewer-response functions when the origin returns 400 or above.

## 6. S3 lifecycle rule for old bundles (read this first)

The deploy no longer deletes old files in `assets/`, so they build up. The spec asks for a rule that expires `assets/*` after 30 days.

> **Don't turn this rule on as things stand: it can take the site down.** S3 counts the 30 days from when a file was uploaded, not from when it stopped being used. Each deploy re-uploads the current bundle and restarts its clock, but after 30 days without a frontend deploy the rule deletes the bundle the live site is using, and every page goes blank.

Leaving the rule off is safe and costs almost nothing: a build is about 1 MB.

If you still want the rule, first make sure a deploy runs at least every two weeks (for example, add a `schedule:` trigger to `frontend-deploy.yml`). Then go to S3 → `gatherrgo-frontend` → Management → Create lifecycle rule:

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

## 8. Roll back

Undo in reverse order: set the error responses back to `/index.html` with 200 **first**, then remove the function associations, then invalidate `/*`. Browsers that already received the HSTS header keep it for up to a year.
