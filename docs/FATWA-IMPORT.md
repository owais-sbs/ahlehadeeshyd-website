# Publishing fatawa

Sign in to Prayer Track as a super admin. Open **Admin → Fatawa**, choose **Add fatwa** or **Edit**, then select **Save and publish**. The saved entry appears on the public website the next time it loads the collection. Use `Fatwa-Template.xlsx` to collect records for entry in the editor if needed.

## Deployment

Apply `server/migrations/002_fatwas.sql` and deploy the Prayer Track API before switching the public site to it. Route the exact CloudFront paths `/data/fatwas.json` and `/sitemap-fatwa.xml` to the existing Prayer Track API origin. Allow GET and HEAD, select `CachingDisabled`, and associate `deploy/fatawa-origin-rewrite.js` as a published viewer-request CloudFront Function on both behaviors. The function maps those URLs to the public collection and sitemap endpoints.

After CloudFront reports the change deployed, run the landing site workflow and verify that both URLs respond with `Cache-Control: no-store`. The landing site workflow checks that a published entry opens at its public URL and appears in the sitemap.
