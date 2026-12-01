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
