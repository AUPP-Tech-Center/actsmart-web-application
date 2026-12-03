# ACTSmart Web Application

A lightweight, secure, premium, and reusable registration web application built for the **ACTSmart Incubation Program** at **AUPP Technology Center (ATC)**.

---

## 1. Form Structure & URLs

| Route | Description | Direct URL |
| :--- | :--- | :--- |
| **Unified Application Portal** | Automatic track routing across Track 1 (Student), Track 2 (Digital Startup), and Track 3 (Non-Digital-MSME) | `/` |
| **Student Startup Form (Track 1)** | University student innovators (Individual or Teams 2–4) | `/form/cohort-3/student` |
| **MVP / MSME Form (Track 2 & Track 3)** | Early-stage digital startups (`?track=digital-startup`) and non-digital MSMEs (`?track=non-digital-msme`) (Teams 2–4) | `/form/cohort-3/digital-startup` |
| **API Submission Endpoint** | Server-side Zod validation, multipart file upload handling, and Google Sheets pipeline | `/api/submit` |

---

## 2. Branding & Design System

The application strictly adheres to the **ACTSmart Year 2 / Cohort 3 Branding Guidelines** and the reference design language of [`upskill.aupptechcenter.systems`](https://upskill.aupptechcenter.systems/):

- **Primary Colors:**
  - **ATC Deep Navy:** `#142562`
  - **ACTSmart Green:** `#009639`
  - **Accent Yellow:** `#ffd300`
  - **Sky Blue & Surface:** `#8fc7ea` & `#f4f7fb`
- **Typography:**
  - **English / Latin:** [Ubuntu](https://fonts.google.com/specimen/Ubuntu) (Regular, Medium, Bold)
  - **Khmer:** [Kantumruy Pro](https://fonts.google.com/specimen/Kantumruy+Pro)
- **Visual Identity:**
  - Official ACTSmart Incubation Program vertical green bar brandmark.
  - `#Cohort3` custom yellow-bordered badge.
  - Official partner and organizer marks: **AUPP Technology Center (ATC)**, **CADT**, **Smart 5G**, **MPTC**, and the **CBRD Fund**.
  - Four-block confirmation identity motif upon registration completion.

---

## 3. Data Integration: Google Sheets & Google Drive

All submissions are processed server-side without exposing any credentials on the client.

### Google Apps Script Web App (Recommended & Cloudflare-Ready)
1. Open your Google Sheet.
2. Go to **Extensions > Apps Script**.
3. Copy and paste the code from [`scripts/GoogleAppsScript_Code.gs`](./scripts/GoogleAppsScript_Code.gs).
4. *(For File Uploads — Registration Proof, CVs, Pitch Deck, Business Model Canvas)*: Open **Project Settings > Script Properties** and add `GOOGLE_DRIVE_FOLDER_ID` with the folder ID of the Google Drive folder where uploaded files should be stored.
5. Click **Deploy > New deployment** (or **Manage deployments > Edit > New version**) -> Select **Web app** -> Execute as **"Me"** -> Who has access: **"Anyone"** -> Click **Deploy**.
6. Copy the generated `/exec` Web App URL and add it to `.env.local` (for local dev) and Cloudflare Workers Secrets (for production):
   ```bash
   GOOGLE_APPS_SCRIPT_URL=https://script.google.com/macros/s/.../exec
   ```
7. The script automatically routes submissions into `Individual_Registrations`, `Team_Registrations`, and `Digital_Startup`, auto-formats headers, and saves uploaded files into per-applicant Drive subfolders with clickable links in the sheet.

### Local Fallback / Audit Log
In local development when `GOOGLE_APPS_SCRIPT_URL` is blank, submissions are recorded to `data/submissions.jsonl` with full timestamps and unique registration IDs (`ACT-C3-STU-...` / `ACT-C3-DIG-...`), and uploaded applicant files are stored under `data/uploads/<registrationId>/`.

---

## 3b. Hosting on Cloudflare Workers

This repository is pre-configured with [`@opennextjs/cloudflare`](https://opennext.js.org/cloudflare) via `open-next.config.ts` and `wrangler.jsonc`.

```bash
# Build for Cloudflare Workers
npm run build:cf

# Preview locally in Cloudflare's workerd runtime
npm run preview:cf

# Deploy to Cloudflare Workers (keep secrets in `wrangler secret put`, NOT in `.env.local`)
npx wrangler login
npx wrangler secret put GOOGLE_APPS_SCRIPT_URL
npx wrangler secret put APPS_SCRIPT_SHARED_SECRET
npx wrangler secret put TURNSTILE_SECRET_KEY
# Recommended: restrict POST /api/submit to your exact production origin(s)
npx wrangler secret put ALLOWED_ORIGINS
npm run deploy:cf
```

> **Security Warning:** `@opennextjs/cloudflare` inlines `.env.local` into `.open-next/cloudflare/next-env.mjs` during `build:cf`. Use `.dev.vars` for local `preview:cf` secrets and `wrangler secret put` for production secrets. Always set `NEXT_PUBLIC_TURNSTILE_SITE_KEY` in your build environment before running `npm run deploy:cf`, and configure the matching `APPS_SCRIPT_SHARED_SECRET` in **Google Apps Script → Project Settings → Script Properties**.

---

## 4. Security & Abuse Prevention

1. **Server-Side Validation:** Every field is validated on the server using **Zod** schemas (`lib/validations/`).
2. **Spam & Bot Mitigation:**
   - Hidden honeypot field (`website_hp`) silently detects and nullifies automated bot submissions.
   - Built-in sliding-window IP rate limiter (`lib/rate-limit.ts`) prevents DDoS/form flooding.
   - Cloudflare Turnstile bot verification ready (`NEXT_PUBLIC_TURNSTILE_SITE_KEY` & `TURNSTILE_SECRET_KEY`).
3. **No Credential Exposure:** Front-end forms never touch Google APIs, secrets, or keys.
4. **Data Protection:** Accessible accommodations and disability disclosures are handled confidentially with aggregate-only usage disclaimers.

---

## 5. Reusability & Scalability

The application is architected around a declarative configuration file:

📁 `config/cohorts.ts`

To launch **Cohort 4** or add new registration tracks:
1. Open `config/cohorts.ts`.
2. Add a new cohort configuration block or update `COHORT_3_CONFIG` with new dates, contacts, and eligibility rules.
3. The forms, badges, dropdowns (provinces, universities, industries, stages), and confirmation flows automatically update!

---

## 6. Getting Started

### Prerequisites
- Node.js 18+ or Bun 1.1+

### Installation & Run
```bash
# Install dependencies
bun install   # or npm install

# Run development server
bun run dev   # or npm run dev

# Build for production
bun run build # or npm run build

# Start production server
bun run start # or npm run start
```

Visit [http://localhost:3000](http://localhost:3000) to view the portal.
