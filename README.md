# Budgetree HR

People, payroll and culture platform for Budgetree Technology Pvt. Ltd. It has three parts:

| Part | Who uses it | Where it runs | Login |
|---|---|---|---|
| HR Admin portal | HR team | Website (`/hr`) | `hr@budgetree.in` + captcha + email OTP |
| Management portal | Leadership | Website (`/mgmt`) | `jainat@budgetree.in` + captcha + email OTP |
| Employee app | Every employee | Android APK (also works as an installable web app at `/app`) | Registered mobile number + captcha + SMS OTP |

The login page decides the portal from the work email, so HR and management each see only their own portal. Personal email domains (Gmail, Yahoo, Outlook and others) are rejected. In this demo the OTP is shown in a notification instead of being emailed or texted.

Demo employee for the app: **98114 68582** (Riya Sen).

---

## What is in this folder

```
Budgetree-HR.apk          Ready-to-install Android app (signed)
web/                      Next.js 14 + TypeScript (TSX) + Tailwind - website and employee app
  app/page.tsx            Admin login (work email, captcha, OTP)
  app/hr/...              HR Admin portal - one folder per module
  app/mgmt/...            Management portal - one folder per module
  app/app/...             Employee app screens
  app/api/...             Serverless API routes (payments, verification)
  components/             Shared UI, shells, payment popups, engagement modules
  lib/                    Data, state stores, validation, roles and feature flags
android-native/           Android project used to build the APK above (Java, no Gradle needed)
mobile-capacitor/         Same app as a Capacitor project for Android Studio / Gradle builds
.github/workflows/        Cloud build that produces the APK on every push
signing/                  Keystore used to sign the APK - keep it private
```

### Role-based code map

**HR Admin (`web/app/hr`)** - home, requests inbox, Copilot, my team and profiles, recruitment, directory, org chart, onboarding, offboarding and exits, lifecycle and employee journey, assets, attendance, leave, shifts, holidays, payroll, payslips, loans and early wages, expenses, incentives, compliance, recognition, rewards and budgets, shop and gifts, celebrations, leaderboards, groups and social, challenges and games, benefits, surveys, mood and action plans, announcements, performance, goals, training, admin hub, letters and documents, policies, reports, helpdesk, billing and wallet, settings, activity log.

**Management (`web/app/mgmt`)** - overview, approvals (payroll release, salary revisions, new hires, large advances, budget requests), Copilot, workforce, cost and payroll, engagement, goals and OKRs, recognition, budgets, leaderboard, announcements, org chart, **access and features**, admin hub, reports, billing.

**Access and features** lets management switch any HR module or employee app feature on or off. One tick controls a single feature, a group, or everything. Switched-off modules disappear from menus and their links show a "turned off" screen.

**Employee app (`web/app/app`)** - home feed, mood check-in, punch in and out with face and location check, attendance calendar, leave, holidays, regularisation, salary and payslips, early wage and advance requests, expense claims with receipt upload, points and rewards shop, gifting, vouchers, recognition (with AI-written messages), nominations, leaderboard, groups, people, celebrations, announcements, quick links, challenges and fitness apps, benefits, surveys, games, incentives, policies, Copilot, notifications, profile, bank update, help desk.

Everything is connected: a leave, claim, advance or ticket raised in the app appears in the HR portal; an offer made in recruitment appears in management approvals; recognitions, budgets, points and orders are shared across all three.

---

## Run the website locally

```bash
cd web
npm install
npm run dev
# open http://localhost:3000
```

## Deploy the website on Vercel

1. Push the `web` folder to a GitHub repository.
2. In Vercel choose Add New > Project, import the repository and keep the Next.js preset.
3. Deploy. No environment variables are needed for the demo.

The employee app is also available at `https://<your-domain>/app` and can be installed on a phone from the browser menu ("Install app").

---

## Install the APK

1. Copy `Budgetree-HR.apk` to an Android phone (Android 6.0 or newer).
2. Open it and allow "Install unknown apps" for your file manager when asked.
3. Open Budgetree HR. On first launch it asks for Light, Dark or System theme, then sign in with the mobile number.

The app runs fully offline from data stored on the phone, so it can be demoed anywhere.

## Rebuild the APK after changes

**Option A - this folder's script (Linux, no Android Studio needed)**

```bash
sudo apt install aapt apksigner dalvik-exchange zipalign android-sdk-platform-23 openjdk-21-jdk
cd web && npm install && npm run build:mobile
cd ../android-native && ./build-apk.sh
# output: android-native/build/Budgetree-HR.apk
```

**Option B - Android Studio**

```bash
cd mobile-capacitor && npm install && npm run build
npx cap open android      # then Build > Build APK(s)
```

**Option C - GitHub (automatic)**: push this whole folder to a GitHub repository. The workflow in `.github/workflows/android-apk.yml` builds the APK and attaches it to the run under "Artifacts".

Release APK signing requires a separate private keystore and credentials.

---

## Design

- Premium, calm interface: graphite and white surfaces, emerald for actions, gold for money and points.
- Admin portals start in light mode; the app asks on first launch. Both offer Light, Dark and System default from the top bar or the profile.
- Left: grouped navigation where only the active section stays open. Centre: the work. Right: shortcuts, wallet, celebrations and notifications (opens as a side panel on smaller screens).
- Ctrl + K opens search for pages, people and actions. A short tour appears on first login.

## Payment popups

Every action that costs money opens the Budgetree payment screen (review, OTP for amounts of ₹10,000 or more, processing, receipt with transaction ID and UTR). This covers staff and bank verification, salary payouts, advances and loans, plan upgrades and seats, biometric devices, SiriPay cards, statutory challans, gifts, reward budgets, wallet top-ups, incentive payouts and shop balances in the app. Wallet payments check the balance and offer "Add funds".

## Validation

All forms validate inline: work email domain, Indian mobile numbers, PAN, GSTIN, CIN, IFSC, account numbers, PIN codes, dates (no past dates where it matters, end after start, leave balances), amounts and limits, file type and size, duplicates (names, emails, serials), and minimum lengths for messages and reasons.

## Demo data

All names, numbers and documents are dummy data. Use "Reset demo data" in the profile menu of either portal to start fresh.
