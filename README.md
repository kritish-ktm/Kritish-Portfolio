# Kritish Upadhyaya’s portfolio

## Stage 1 – public website

Use Node.js 24 and npm. Run `npm ci` on a fresh checkout, then `npm run dev` and open http://localhost:3000. No credentials are required for these pages.

Run `npm run check` for TypeScript, `npm run build` for a production build and `npm test` for the Chrome suite. Tests launch the built site on local port 3198. Install Chrome or set BROWSER_CHANNEL to msedge. Run `npm start` to preview a production build.

The Next.js app uses app/content.ts and app/resume.json. The original HTML and html/ assignment are outside the app. Only the processed WebP files in public/images are served. Run `node scripts/images.mjs` to regenerate them locally with the existing source images. Keep originals out of future deployments. The original files remain tracked in Git history.

## Before launch

- Confirm the card title, rotating roles, public contact details, form recipient, admin email, domain, skills and any statistics to publish. The student title comes from the current resume.
- Supply project descriptions, links, screenshots, and blog posts through the admin dashboard. No sample projects or posts are seeded.
- The initial schema was applied to Portfolio in the SQL editor. Sections are public content only. Never store credentials or private settings there.
- Configure email delivery, finish the ID card controls and motion, and verify deployment before launch.


## Stage 2 – owner editor

The target Supabase project is Portfolio. Check for existing objects first. For a fresh project, apply the SQL files in supabase/migrations in order. Disable public registration and anonymous sign-ins in Supabase Auth. Verify the confirmed Authentication user for kritishupadhyaya@gmail.com before running supabase/enroll-owner.sql once. This binds the single owner by UUID.

Copy .env.example to .env.local and set SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY for Portfolio. Use a publishable key beginning with sb_publishable_. No service key is needed. Restart the Next server and open /admin. Run npm run check, npm run build and npm test. The tests cover signed-out access and input validation. Verify owner login, non-owner rejection, saving, sign-out and row policies separately against the configured project.

## Stage 3 – portfolio

For a fresh database, apply supabase/project-images.sql after the two initial migrations. The Portfolio project already has the schema, owner enrollment and project policies. Run npm run dev and open /admin/portfolio after signing in. Use Add project to save drafts or publish with a live link and a first-screen screenshot. Published screenshots are accessible through the media route. Originals stay private. Use the drag handle or Space and arrow keys to reorder. Featured and regular projects display in separate groups.

Run npm run check, npm run build and npm test to verify. For a signed-in smoke test, create a draft with a screenshot, check the public list in a separate signed-out window, then publish, test the screenshot link, reorder and remove the test project.

## Stage 4 – blog

Run npm run dev and open /admin/blog. Use New post, set a title, confirm the slug, add a summary, write the body and choose Preview. Cover and inline uploads accept still JPEG, PNG and WebP files up to 4 MB, with both dimensions at least 240 pixels. A blank date publishes immediately. A future local date schedules a post. Save draft keeps it private. /blog shows published posts. For a fresh project also apply supabase/blog-images.sql. Uploaded media is retained privately when posts are removed.

## Stage 5 – comments and contact

Visit /admin/inbox to approve or delete comments and read contact messages. Submissions use a hidden spam field, link filtering and a shared four-per-ten-minute limit per client address on Vercel. Local submissions share one counter. The contact form stores messages even without notification credentials. Configure RESEND_API_KEY and CONTACT_FROM with a verified sender to enable email to CONTACT_TO.

For a new project generate a random SUBMISSION_SECRET (32 random bytes as hex). Replace REPLACE_WITH_SHA256_HEX in supabase/submissions.sql with the SHA-256 hex digest of that string before applying the SQL. Store the secret itself only in local and Vercel server environment variables. The Portfolio database is already configured.

## Stage 6 – card and motion

Use /admin to preview the ID card, select colors, upload a portrait and edit your profile. The first four links appear on the card. Skill percentages are optional. Publish changes saves all sections. On a fresh database apply supabase/card-photo.sql. To check motion, try dragging the card at /, enable reduced motion, then check /about.

## Stage 7 – production

Run npm run check, npm run build and npm test. The browser suite launches a local production server. Set SITE_URL to the canonical origin (without a trailing slash) when switching to a custom domain. The default uses the Vercel production URL. Deploy from this workspace with vercel deploy --prod after configuring environment variables. Keep originals, deployment credentials and .env.local out of source control. The original static files are still tracked in the old Git history. Check /sitemap.xml, /robots.txt and the signed-out redirect on /admin after deploying. Roll back via the Vercel project’s Deployments page if necessary.

## Pages and problem reports

For a fresh database, apply supabase/migrations/20261225181616_site_pages_and_reports.sql after supabase/submissions.sql and the owner migrations. The Portfolio database already has this update.

Open /admin/pages to manage menu labels, introductory text, custom plain-text pages and visibility. Use index for the root page when restoring Home. A page URL stays fixed after creation. Hidden pages are omitted from navigation and the sitemap. Turning Home off redirects / to the first live page. With all pages off, / shows an offline message. Deleting a page removes its own text. Restoring a built-in page reconnects the separately managed content. Shared data such as profile details in the footer remains visible where used.

Report a problem opens in the public footer. Reports use the submission spam filters and shared rate limit. An email is optional. Review, resolve, reopen or delete reports at /admin/inbox. Reports stay in the inbox without sending contact notifications.

Run npm run build followed by npm test. The admin navigation test exercises both workflows with a loopback Supabase substitute.
