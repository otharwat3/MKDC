# MK Dental Clinic — Supabase workspace

The current app uses Supabase sign-in, persistent clinic records, and private patient uploads. Start with [BACKEND_SETUP.md](BACKEND_SETUP.md). The project connection is configured locally; run the SQL migration and create your login in Supabase before using the app. Deployment has not been performed.

The notes below describe the earlier prototype and are retained as design history; refresh no longer resets records when using this backend.

# MK Dental Clinic — EGP interactive prototype

React, Vite, and Tailwind prototype based on the supplied Figma Make export. Patients opens first. The original blue, white, and slate styling is retained. This is a mock-data demo, with no backend, authentication, real payments, or real clinical uploads. Refresh resets all changes.

## Run

Use Node 22+ with pnpm:

```sh
pnpm install --no-frozen-lockfile
pnpm run dev -- --port 5173
```

Open http://localhost:5173. Without an explicit port, the export defaults to 8443.

```sh
pnpm run check
pnpm run test:finance
pnpm run test:management
pnpm run build
```

## Patient workflow

- Add, edit, or delete patients. New patients appear in appointment and treatment selectors.
- Add appointments from the list or a patient profile. Edit patient, linked treatment, date, time, duration, reason, status, and multiline notes. Delete requires confirmation.
- Appointment statuses: Pending, Confirmed, Completed, Cancelled, No-show.
- Open appointments, treatments, and payment plans from patient tabs. The detail page keeps Patients selected and shows the patient's name in its breadcrumb. Back to patient profile returns to the exact originating tab, including after following additional treatment/plan links.
- Context is included in the hash route, so direct refresh keeps the return destination. Sidebar navigation deliberately opens the corresponding general section.

## Flexible records

Manage data in the sidebar provides add/edit/delete for treatments, payment plans, payments, expenses, patient notes, and sample upload names. Shortcuts are also available in relevant sections and patient tabs. Patient and appointment controls remain on their detail pages.

- Treatment types and categories accept custom text, with suggested values. A treatment counts as one case, independent of appointment count.
- Edit treatment patient, type, category, date, status, cost, and description. Reassigning a treatment also updates its linked appointments. Changing cost adjusts remaining plan amounts; cost cannot fall below collected payments.
- Plans support any number of dated installments with custom amounts. The schedule sum is the treatment total. Existing receipts are preserved and reallocated when the schedule changes, with dates and methods retained.
- Add, correct, or delete received payments, including date, method, amount, treatment, and installment. Overpayments are blocked. Plan balances derive from receipts, so corrections update every linked view.
- Expenses accept custom categories; patient notes and sample uploads can be added, edited/renamed, reassigned, or deleted.
- Delete confirmations explain linked effects. Deleting an appointment preserves treatment and payment records. Deleting a plan preserves receipts and leaves remaining balances unscheduled. Deleting a treatment removes its linked appointments, plan, and receipts. Deleting a patient removes their linked demo records. Expense records are independent.

## Doctor financial dashboard

All amounts use EGP. Mock values are illustrative, not conversions of live records. The fixed demo date is October 25, 2026.

Actual receipt dates determine daily, weekly, monthly, and quarterly collections. Select a period for its cash summary; change Report as of for historical reports. Weeks start Monday. Month and quarter totals run from the calendar start through the report date.

Total outstanding includes unscheduled treatment balances. Overdue amounts and next calendar week/month forecasts use installment due dates. Future windows exclude overdue balances and can overlap, so do not add the cards together. Cash after expenses means receipts minus entered expenses, not accounting profit.

Simple tables show treatment demand, treatment value versus cash collected, payment follow-up, receipts, and expenses. Short observations highlight overdue follow-up, demand leaders, collection comparisons, and unscheduled balances.

## Verification and source

TypeScript, production build, and financial/management calculation checks pass. Browser checks covered patient/appointment changes, all patient return paths, nested appointment → treatment → plan → patient navigation, custom treatment/category entry, custom installments, payment corrections, expense and note/upload controls, and deleting plans versus receipts with correct financial recalculation.

Primary code: `src/app/demo/ClinicDemo.tsx`, `DataManager.tsx`, `RecordForms.tsx`, `PaymentPlan.tsx`, `AppointmentNotes.tsx`, `FinancialDashboard.tsx`, `finance.ts`, `manageData.ts`, and `data.ts`.

The local source is updated. The live Figma Make file has not been modified because its connector was unavailable. Original out-of-scope account/admin components remain in the export but are not part of the focused navigation.

## Patient-first usability update

The current Patient workflow supersedes the earlier appointment-status and separate-management-page descriptions above:

- Patient search includes treatments/categories, visit dates/reasons/notes, patient notes, sample attachment names, payment dates/methods/amounts, and contact information. Filters include outstanding, overdue, pending prices, and unscheduled balances.
- Appointment booking supports multiple catalogue services, six fixed categories including Other, and custom names under Other. Each service is either unpriced or explicitly priced, including EGP 0 for free work. Cairo date/time default to now.
- Appointment status and mandatory planned duration are removed from the user flow. Appointment rows have inline Edit/Delete actions. After a visit, edit to confirm prices, record which services actually received a session, and optionally record actual time spent.
- Treatments have optional expected session counts. Actual sessions derive from visits where the service was provided, with no cap or automatic completion based on the estimate.
- Patient treatment management, notes, sample uploads, and payment arrangements open modal windows over the existing profile. Closing them keeps the same section. The sidebar Manage action also opens a modal. Legacy deep links remain supported.
- Payments remain associated with patient treatment balances, with optional appointment references. Arrangements support dated installments, pay-per-session, or flexible/after-treatment schedules. Undated amounts are outstanding, never overdue, and excluded from date-based forecasts. Single cash payments can be entered without a plan.
- Pending prices are excluded from confirmed balances and identified separately. Zero-priced work still counts toward treatment demand, without creating expected income.

`pnpm run test:patient` checks catalogue categories, Cairo defaults, and undated payment calculations. Browser verification covered a new patient, a free Checkup plus pending-price Whitening in one appointment, later price confirmation, actual sessions, expected sessions, inline editing, modal management without route changes, per-session partial payments, and searching appointment notes from Patients.

Opening records now shows a read-only preview. View and Edit are separate actions for appointments, treatments, plans, payments, expenses, notes, and sample uploads. Saving or cancelling an edit returns to the preview where opened from it. Browser verification confirmed zero editable inputs in the treatment preview and updated details after a separate edit.
