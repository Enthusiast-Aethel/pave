# Pave

Personal budgeting and net-worth tracking in Kenyan shillings (KES) for web and Android.

## Access

- **Web:** [pave-omega.vercel.app](https://pave-omega.vercel.app) — installable via *Add to Home Screen*
- **Android:** [Download APK](https://github.com/Enthusiast-Aethel/pave/releases/latest/download/Pave.apk) · [All Releases](https://github.com/Enthusiast-Aethel/pave/releases)

> The APK is distributed directly through GitHub Releases, not Google Play. Verify downloads originate from the official link above.

## Features

- **Transactions & Statements** — Record income, expenses, and savings with categories, dates, and notes. Supports M-Pesa clipboard paste-to-add and balance masking.
- **Budgeting & Insights** — Set monthly category plans, compare actuals against your budget rule, view daily safe-to-spend limits, and track spending forecasts.
- **Bills & Goals** — Manage recurring bills with one-tap payment logging and track savings goals linked to specific categories.
- **Net Worth & Investments** — Track assets, liabilities, month-end balances, MMFs, stocks, SACCO shares, and bonds.
- **Account & Security** — Manage profile details with data masking, biometrics/OTP toggles, in-app password changes, and legal agreements.
- **Localization** — Full English and Swahili interface support, switchable from **Preferences**.
- **Notifications** — Unread filtering, mark-all-read actions, and local Android reminders for upcoming bills.

## Architecture

- **`client/`** — React, Vite, Tailwind CSS, `react-router-dom`, and Capacitor (Web & Android)
  - `src/context/` — `AuthContext`, `LanguageContext`, `ThemeContext`, `LogoutContext`
  - `src/pages/` — Lazy-loaded feature, profile, and authentication views
  - `src/components/` — Navigation, bottom sheets, and shared UI primitives
- **`server/`** — Node.js, Express API (`/api`), authentication, and MongoDB models

## Backups & Data Export

- **Automated:** Daily MongoDB backups at 02:00 UTC via GitHub Actions (`.github/workflows/backup.yml`).
- **Manual:** Run `npm run backup` or `npm run restore <file>` inside `server/`.
- **User Export:** Authenticated JSON backup available via `GET /api/export` (`Authorization: Bearer <token>`).

See [`server/BACKUP.md`](server/BACKUP.md) for backup documentation.

## Notes

- Pave requires manual entry and does not connect directly to bank accounts.
- An active internet connection is required to sync data with the API.
- All currency values are displayed in KES.