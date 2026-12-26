# GymAI - Smart Training & Nutrition Optimizer

GymAI is a professional web application designed to provide personalized workout and diet plans using AI. It features user authentication, profile management, and progress tracking.

## 📂 Project Structure

```text
Gym-AI_Systme-/
├── client/              # Frontend (React + Vite + Tailwind)
│   ├── src/
│   │   ├── api/         # API client configurations
│   │   ├── assets/      # Images and styles
│   │   ├── components/  # Reusable UI components
│   │   └── ...          # Pages and routes
├── server/              # Backend (Node.js + Express + MySQL)
│   ├── controllers/     # Business logic for each route
│   ├── middleware/      # Auth and safety middleware
│   ├── routes/          # API endpoint definitions
│   ├── services/        # AI and background services
│   └── index.ts         # Server entry point
├── .env.example         # Template for environment variables
└── package.json         # Project dependencies and scripts
```

## ✨ Key Features
*   **AI Plan Generation:** Personalized workout and meal plans based on your BMI, goals, and activity level.
*   **Progress Tracking:** Log your workouts and track your weight changes over time.
*   **Secure Auth:** OTP-based email verification and JWT-secured sessions.
*   **PRO Tier:** Unlock advanced AI features and detailed analytics.

## 🚀 Quick Start

1.  **Clone the repo:**
    ```bash
    git clone https://github.com/Bachahussain/Gym-AI_Systme-.git
    ```
2.  **Install dependencies:**
    ```bash
    pnpm install
    ```
3.  **Configure Environment:**
    Copy `.env.example` to `.env` and fill in your database and API keys.
4.  **Run Development Server:**
    ```bash
    pnpm dev
    ```

## 🛠 Tech Stack
*   **Frontend:** React, Vite, Tailwind CSS, Lucide React, Axios.
*   **Backend:** Node.js, Express, MySQL (mysql2), JWT, Nodemailer.
*   **AI:** Google Gemini 1.5 Flash, Mistral AI.

---
*Cleaned and restructured for professional use.*


## Reliability update

- New OTP registration uses MySQL-backed pending registrations, a 10-minute code
  lifetime, 60-second resend cooldown per email, and five verification attempts.
  The code is never returned in the HTTP response. The backend database account
  needs permission to create the pending_registrations table.
- The Vercel frontend and serverless API share the same HTTPS origin. No Railway URL
  or VITE_API_URL is needed for this deployment.
- Set JWT_SECRET to a new random value (at least 32 characters), the same on all
  instances. Changing it invalidates existing sessions and unverified codes.
- Email delivery: prefer RESEND_API_KEY and OTP_FROM_EMAIL (verified sender
  domain) on hosts where SMTP is restricted. Alternatively configure GMAIL_USER
  and GMAIL_APP_PASSWORD using an app password, or the generic SMTP variables.
  Do not publish keys. Inspect email-provider delivery logs if delivery fails.
  A successful provider API response means accepted, not guaranteed inbox delivery.
- AI: set GEMINI_API_KEY and GEMINI_MODEL to a model supported by your account,
  and/or MISTRAL_API_KEY. Provider failures and invalid JSON fall back to a
  built-in workout template; new workouts use a 12-exercise illustrated catalog.
  Illustrations are AI-generated technique references, not certified form checks.
  Legacy exercises can use exact matches via optional RAPIDAPI_KEY.
- Nutrition offers seven days of balanced meal ideas with supported dietary
  preferences instead of unvalidated calorie prescriptions. Meal checkmarks are
  device-local and not an intake tracker. Medical nutrition requires professional advice.
- Run npm test and npm run build before deployment. Test signup, email delivery,
  resend, invalid code, successful confirmation, login, workouts and nutrition
  against a real staging database and configured sending provider.
- src_backup and server/src are historical copies, not the active application.

## Vercel-only deployment (Hobby / personal project)

1. Deploy the GitHub main branch on Vercel. The frontend uses the same-origin
   Express function under /api; Railway is not required.
2. Reuse your existing external MySQL database if available (do not create or
   replace a database containing user data). Add DB_HOST, DB_PORT, DB_USER,
   DB_PASSWORD (or DB_PASS), and DB_NAME to Vercel **Production** environment
   variables. The database must permit TLS connections from Vercel and the DB
   user must have the required schema permissions. If the provider uses a private
   CA, set DB_SSL_CA to its PEM certificate. A database hosted only on a
   local machine or expired Railway service will not work.
3. Set JWT_SECRET to a random value at least 32 characters long. Keep it
   identical across deployments to avoid invalidating current sessions.
4. For OTP, configure GMAIL_USER and GMAIL_APP_PASSWORD using the existing
   sender account (not the normal account password). Vercel Node functions
   support SMTP on port 465 or 587. An HTTPS provider is recommended for
   reliability: use RESEND_API_KEY plus OTP_FROM_EMAIL from a verified domain.
   Never store mail or database secrets in the repository or VITE_* variables.
5. Redeploy after changing production variables. /api/health confirms function
   liveness; /api/ready checks database connectivity and whether JWT and email
   configuration exist. It does not send an email or verify inbox delivery.
6. Test registration with an address you control, verify the email OTP, then
   test login, plan generation, workout illustrations, and the nutrition page.


## Render free-tier alternative

The repository includes `render.yaml` for a single free Node.js web service.
It builds the React site and Express server together and serves both at the
same HTTPS origin. Import the main branch as a Render Blueprint; use the
Free instance type only. Render's free web service sleeps when idle, so the
first request following inactivity may be slow. Do not provision a paid plan.

- Reuse the existing external database if it is reachable. Do not discard
  existing user data. If a new database is explicitly desired, a MySQL-compatible
  TiDB Cloud Starter instance is an option within its free quotas. Use the
  exact host, port (often 4000), database, user, and password from the provider.
  Set DB_SSL_CA if a provider-specific root CA is required.
- Free Render web services cannot send SMTP on ports 25, 465, or 587.
  Configure RESEND_API_KEY and OTP_FROM_EMAIL using a verified sending domain.
  Resend's test sender cannot deliver general public sign-up emails.
- Render generates JWT_SECRET when the Blueprint is first created.
  Reuse the existing secret instead if the intent is to preserve existing sessions.
- Optionally set GEMINI_API_KEY, GEMINI_MODEL, MISTRAL_API_KEY, and
  MISTRAL_MODEL using private service environment variables; lack of AI keys
  does not disable the built-in workout fallback.
- Verify /api/health and /api/ready, then test real signup and inbox delivery.
  Never commit passwords, API keys, or real OTP values to GitHub.


## Netlify free hosting

Import the main branch on Netlify using the root `netlify.toml`. The Vite
frontend uses the same origin as the Express API in Netlify Functions.
Use the Free team (fixed monthly credit limit); no paid add-ons are required.
Only the frontend is published as static files. The API bundle remains in
the Netlify Functions runtime.

Set the production environment variables in Netlify's project settings, not
in source code: DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME, JWT_SECRET,
RESEND_API_KEY, OTP_FROM_EMAIL, and optionally DB_SSL_CA and AI provider keys.
Keep the existing MySQL data if available, or migrate backups into an explicitly
chosen new MySQL-compatible database. Resend requires a verified sending domain
for public signup. After setting variables, redeploy and verify /api/health
and /api/ready. The latter checks connectivity/configuration, not inbox delivery.

### Netlify managed Postgres option
When the managed database injects NETLIFY_DB_URL the API uses a PostgreSQL
adapter with a new schema; existing MySQL credentials and data are untouched.
The committed Netlify migration creates the application tables. Do not run
MySQL schema initialization against Postgres. The tenant's free credits apply
to database usage.
The new Postgres migration generates a private per-database signing secret;
JWT_SECRET may still be explicitly configured to override it. It is loaded only
by the server and never included in the readiness response or frontend bundle.
