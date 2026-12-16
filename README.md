# Ahle Hadees public website

This is the public site for Jamiat Ahle Hadees Hyderabad and Secunderabad. Projects, progress updates, and photos come from the Prayer Track public API.

Open `/admin/login` directly to reach the [Prayer Track admin panel](https://app.ahlehadeeshyd.com/admin). Sign in with the Google account that has Prayer Track admin access, choose a masjid, and open **Projects**. The local preview links to the live Prayer Track app.

## Run locally in PowerShell

From the `ahlehadeeshyd-website` folder, install the locked dependencies on a fresh checkout, then start Vite:

```powershell
npm.cmd ci
npm.cmd run dev
```

Open `http://127.0.0.1:5174`. Vite forwards projects, photos, and fatawa to `https://api.ahlehadeeshyd.com`. Set `FATWA_API_ORIGIN` before starting Vite to test fatawa against a different Prayer Track API, such as `http://127.0.0.1:5001`.

To test the production build locally:

```powershell
npm.cmd run build
npm.cmd run preview
```

Open `http://127.0.0.1:4173`. Preview includes the same read-only proxy. Check the landing page, Gallery, About App, Fatawa, Projects, and an individual project's updates and photos.

## Publish the website

Open a pull request against `main`. The **Landing site** workflow installs dependencies from the lockfile and builds the website. After merge, open **Actions → Landing site → Run workflow** on `main`. The deploy job assumes the website's AWS role through GitHub OIDC, publishes the build to the Mumbai S3 bucket, waits for CloudFront invalidation, and checks the public routes against the exact build.

CloudFront serves `ahlehadeeshyd.com` from the private `ahlehadeeshyd-website` bucket through Origin Access Control. Distribution `E151DHZFA2C7Z8` uses `index.html` for the home page and the function in [deploy/spa-rewrite.js](deploy/spa-rewrite.js) for direct page URLs. CloudFront sends the public Projects and Photos paths to `api.ahlehadeeshyd.com` over HTTPS. Only the Projects `mosqueId` query parameter is forwarded. The Prayer Track API and admin app have their own releases.

### Restore an earlier site build

Download the `landing-site-<commit>` artifact from a successful deployment within the past 30 days and extract it. From Bash with an AWS session authorized for the website bucket and distribution, run the same publisher and verification with that directory:

```bash
export AWS_REGION=ap-south-1
export WEBSITE_BUCKET=ahlehadeeshyd-website
export WEBSITE_DISTRIBUTION=E151DHZFA2C7Z8
bash deploy/publish.sh /path/to/extracted-build
node deploy/smoke.mjs /path/to/extracted-build
```

The publisher uploads the referenced assets before replacing `index.html` and retains assets from older versions. If CloudFront routing itself fails, use the distribution configuration saved before the first rollout. Apply it using the current CloudFront ETag so a concurrent update cannot be overwritten.
