# Supabase setup for CareerReady

The local site and database migration do not expose provider credentials. The AI provider key belongs only in the Supabase Edge Function secrets.

## Existing signup and login

CareerReady currently uses Supabase Auth email/password signup, login, session refresh, and logout. If email confirmation is enabled, a new user confirms from the email link before logging in. When creating a Supabase project for this app, the earlier project setup selected South Asia (Mumbai, `ap-south-1`); keep that region for India-hosted Auth and database data. Redirect URL settings should include the local app origin and the deployed site origin.

Signup collects first name, surname, email, date of birth, calculated age, mobile number in international format, and password. Email confirmation is required when enabled in Supabase. After confirmation and at each login, the app enrolls (if needed) and verifies a phone MFA factor using an SMS code before showing the signed-in account. Existing accounts created before these profile fields were added can still log in without SMS until they have a mobile number in Auth metadata. Enable Phone MFA enrollment and challenges in Supabase Auth, configure Twilio under the phone messaging provider, and add the deployed and local origins to the Auth redirect URL allowlist. SMS delivery and provider usage may incur charges.

## 1. Set the app's public Supabase connection

In the project root, create a private `.env` from `.env.example` with:

```text
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
```

These are the browser connection settings. The publishable key is designed for browser use when Row Level Security policies are in place. Never put a Supabase secret/service-role key in a `VITE_` variable.

## 2. Create the database objects

Open the Supabase SQL Editor for the project and run `supabase/migrations/20261208_feedback_and_ai_rate_limit.sql` once. It creates:

- `product_feedback`, with validated anonymous inserts and no public read access.
- A private rate-limit table and RPC used by the interview function.

## 3. Configure and deploy the interview coach

In Supabase project settings, add Edge Function secrets:

- `GEMINI_API_KEY`: create this key in Google AI Studio. Keep it out of the repository, `.env`, browser code, and chat.
- `APP_SUPABASE_PUBLISHABLE_KEY`: the same public key used by `VITE_SUPABASE_PUBLISHABLE_KEY`, so the function accepts requests from this app.
- `GEMINI_MODEL`: optional; defaults to `gemini-3.8-flash` and can be changed to a model enabled for your Gemini API key.
- `APP_ORIGINS`: optional comma-separated exact origins if you serve the app from another domain. The local ports 5173/5174 and the CareerReady GitHub Pages origin are already allowed.

Deploy the `interview-coach` function from `supabase/functions/interview-coach`. It uses the Supabase project service-role credential only inside the Edge Function to invoke the rate-limit RPC. The Gemini key stays on the server. The function sends candidate text to Gemini with `store: false` and does not persist interview answers in Supabase.

The function allows 20 AI requests per address in a 10-minute window. Review the limit and your Gemini account's usage controls before sharing the app widely.

## 4. Configure GitHub Pages

In the GitHub repository's Actions secrets, add `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`. Enable Pages with GitHub Actions as its source, then run the workflow from the Actions tab. It is manual-only so a public deployment cannot accidentally run before the Supabase settings exist. No Gemini secret belongs in GitHub Actions because it is used only by Supabase.

## 5. Search indexing

After the public site is live, verify its ownership in Google Search Console and submit `https://birlamanthan8-ops.github.io/careerready/sitemap.xml`. The sitemap helps Google discover the page but cannot guarantee indexing or search ranking.
