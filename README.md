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
- All frontend requests now use one API client. For a single deployment, leave
  VITE_API_URL empty; for a separate frontend, set it at **frontend build time**
  to the actual HTTPS backend origin, with no /api suffix. Set FRONTEND_ORIGINS
  on the backend to the exact frontend origin. Restart/redeploy both services.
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
