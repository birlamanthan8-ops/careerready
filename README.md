# CareerReady

CareerReady is a student-focused career preparation app with resume tools and mock interviews in English, Hindi, and Hinglish. The interview starts after the user confirms they are ready; answers can be reviewed by the AI coach and are shown as editable suggested wording.

## Run locally

1. Install Node.js 22 or newer.
2. Copy `.env.example` to `.env` and add the Supabase project URL and publishable key. Keep `.env` private; it is ignored by Git.
3. Run `npm ci`, then `npm run dev`.

## Supabase setup

Follow [SUPABASE_SETUP.md](SUPABASE_SETUP.md) to apply the feedback and rate-limit migration, deploy the `interview-coach` Edge Function, and configure its server-side Gemini key. Gemini receives interview questions and candidate answers for feedback; the function requests `store: false`. Users should avoid entering private information.

Feedback is inserted into `product_feedback`. Row-level security permits inserts after validation but does not permit public reads. Interview AI requests are limited per source address.

## GitHub Pages and search

The workflow in `.github/workflows/deploy-pages.yml` builds the `careerready` repository for GitHub Pages. Add the repository secrets `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`, then enable Pages with GitHub Actions as the build source and run the workflow from the Actions tab. After deployment, the site URL is `https://birlamanthan8-ops.github.io/careerready/`. The sitemap is at `/careerready/sitemap.xml`; Google Search Console ownership and sitemap submission still need to be completed by the site owner. Crawling or inclusion in search results is not guaranteed.

