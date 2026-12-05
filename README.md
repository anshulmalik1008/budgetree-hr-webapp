# Budgetree HR - People, Attendance & Payroll

A complete HRMS admin web app built for Budgetree Technology Pvt. Ltd. Every screen works with dummy data, every paid action opens a payment popup, and every form is validated.

## Tech stack

- Next.js 14 (App Router) + React 18
- TypeScript and JavaScript
- Tailwind CSS (custom Budgetree green theme)
- Framer Motion (page transitions, modals, drawers, counters, cards)
- Zustand (app state saved in the browser, so changes survive refresh)
- Recharts (charts), cmdk (Ctrl/Cmd + K search), Sonner (toasts), canvas-confetti
- Next.js API routes (`/api/payments`, `/api/verify`) as serverless functions on Vercel
- CSS, SVG (illustrated employee avatars), JSON

## Run locally

```bash
npm install
npm run dev
# open http://localhost:3000
```

## Deploy on Vercel

1. Push this folder to a GitHub repo.
2. On vercel.com click Add New > Project and import the repo.
3. Framework preset: Next.js. No environment variables needed.
4. Click Deploy.

Or with the CLI: `npm i -g vercel && vercel --prod`

## Modules (36 screens)

Dashboard, Activity Feed, Notifications, Announcements, My Team (+ employee profile with 11 sections), Employee Directory, Org Chart, Onboarding, Offboarding, Assets, Attendance, Leave Management, Shifts & Breaks, Holiday Calendar, Payroll, Payslips, Loans & Advances, Expenses, Compliance, Performance, Goals & KPIs, Rewards & Recognition, Gift Management, Surveys, Celebrations, Requests (+ claim detail), Reports & Analytics, Helpdesk, Billing & Wallet, Settings, Help & Support.

## Payment popups (demo)

Every action that needs money opens the Budgetree payment screen (review > processing > success with transaction ID and UTR). Wallet payments check balance and offer Add funds; payments of ₹10,000 or more ask for a 6-digit OTP (any 6 digits work in the demo).

| Action | Price |
|---|---|
| Verify & add staff / staff verification | ₹100 per staff |
| Bank account verification (penny drop) | ₹10 per account |
| Autopay mandate setup | ₹1 |
| Salary payout, advances, loans, F&F | Actual amount |
| Plan upgrade / renewal / extra seats | Per seat × 12 + GST |
| Biometric device | ₹7,500 + GST |
| SiriPay expense card | ₹199 |
| Earned wage access activation | ₹4,999 |
| Statutory challans (PF, ESI, PT, TDS) | Actual amount |
| Gifts, celebrations, rewards budget, welcome kit, Tally integration | As shown |

## Demo tips

- All names, numbers, PAN, bank details are dummy data.
- Reset everything from the profile menu (top right) > Reset demo data.
- Press Ctrl/Cmd + K to search pages, employees and quick actions.
- Downloads (reports, payslips, statements, invoices) export as CSV / text files.

## New in version 1.2

- **HR dashboard is the one-stop page.** Quick actions for daily work, approve or reject requests right on the dashboard, live selfie + GPS punches, and the recognition feed at the bottom that keeps loading older posts as you scroll. All separate pages are still there.
- **Recognition feed in the employee app.** Home shows the feed below the widgets and loads more as you scroll.
- **Geofence** (`/hr/geofence`, `/mgmt/geofence`). Add any number of office sites with address search, "Use my current location", latitude and longitude, radius (50 m to 2 km) and a map preview. Each site can cover everyone, chosen departments or specific people. Employees can punch in only inside their own sites. Testing mode allows punches from anywhere and should be off before go-live.
  - Management sets the HR team's own geofence and decides what HR may do: edit sites, add or delete sites, use testing mode.
- **Integrations** (`/hr/integrations`, `/mgmt/integrations`, `/app/integrations`). 28 ready connectors (Keka, Darwinbox, Zoho People, eSSL and Matrix devices, Slack, Teams, WhatsApp, Google Workspace, Entra ID, Okta, Tally, Zoho Books, RazorpayX, ICICI, SiriPay payouts, Google and Outlook calendars, Google Fit, Apple Health, Strava, Fitbit, Redemption Portal, Naukri, LinkedIn, Google Drive, Leegality). Three-step connect flow with validation, sync settings, manual sync, webhooks with signing secrets, API keys and a custom connector request form.
  - Management controls whether HR can connect apps, whether finance and banking apps need management approval, and whether employees can link personal apps.
  - Employees link their own fitness, calendar, chat and storage apps from "My apps".
- **Employee app redesign.** New home with a live clock, attendance card with progress ring, quick stats, an 8-action grid and the feed; new "Everything" menu with search.

## Android app

`android/` holds the native Android project (no Gradle needed). Build the web app with `npm run build:mobile`, then run `android/build-apk.sh`. Keep the signing keystore out of this repository.

## New in version 1.3 - subscription and premium add-ons

- **Plans** (per employee per month, yearly price in brackets): Starter ₹49 (₹39), Growth ₹99 (₹79), Enterprise ₹149 (₹119). Plan contents and add-on prices live in `lib/plans.ts`, so pricing can be changed in one place.
- **Premium add-ons**: Selfie + GPS attendance, AI Copilot, Integrations and API, Recruitment (ATS), Wellness and fitness, Bank payouts, White-label app. Some are free on Enterprise.
- **Feature gating**: any page the plan does not include shows an upgrade screen. In the HR portal HR can ask management to enable it; in the management portal it links to the Subscription page; in the app the employee is told to ask HR. Locked items show a gold crown in the menus.
- **Management > Subscription**: switch plan, monthly or yearly billing, change employee seats, add or remove add-ons (each opens the payment popup), and GST invoices. HR sees the same page read-only.
- **Public pricing page** at `/pricing` with plans, add-ons, a cost calculator and a validated "Book a demo" form.
- **More demo data**: 40 employees, more leave, claims, advances, regularisations, app requests and live punches; 21 recent feed posts plus 72 older ones that load as you scroll.
- **App attendance calendar**: opens on the current month, moves back month by month to the joining month, shows real selfie punches (gold dot) and a tap-for-details card with in/out time and location.
- Shortcuts panel on the right now shows from 1280 px screens and can be hidden with the panel button. The recognition page feed uses the full width.

## Real-time sync (HR, management and employee app)

- Same device: all open tabs (HR, management, app) update instantly. Nothing to set up.
- All devices and the APK: turn on cloud sync once. In Vercel open the project, go to Storage, create an **Upstash Redis** database (free plan) and connect it to this project, then redeploy. Vercel adds `UPSTASH_REDIS_REST_URL` / `KV_REST_API_URL` and the token for you. The API lives at `/api/sync`.
- The header shows **Live** when cloud sync is on, **This device** when it is not set up yet.
- "Reset demo data" also clears the shared cloud data, and every other device resets itself.
- The APK syncs through the live site (`NEXT_PUBLIC_SYNC_URL`, default `https://budgetree-hr-webapp.vercel.app`).
