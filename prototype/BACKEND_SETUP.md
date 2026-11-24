# Connect MK Dental Clinic to Supabase

The app is configured locally with your project URL and publishable key in `.env.local`.
It now requires a signed-in account and starts empty. Sample patients are not imported.

## Your dashboard steps

1. In your Supabase project, open **SQL Editor → New query**.
2. Open `supabase/migrations/001_clinic.sql`, copy the whole file, paste into the query, and click **Run**. Wait for success. The script creates the tables, private storage bucket, permissions, and functions. It can be rerun safely after a successful installation.
3. Open **Authentication → Users → Add user → Create new user**. Enter your own email and a strong password. Enable **Auto Confirm User** if shown. Keep the password private.
4. In **Authentication → Sign In / Providers**, disable **Allow new users to sign up**. Keep the Email provider enabled. This workspace uses the account you created manually.
5. Restart the local preview. If Terminal is already running Vite, press Control-C first. Double-click `start-preview.command` (or run it from Terminal). Visit `http://127.0.0.1:5173/` and sign in.

If a step fails, send only the error text. Never send your database password or service-role/secret key.

## Verify before deployment

- Add a disposable test patient and treatment. Wait for **All changes saved**, then refresh: both must remain.
- Check that the treatment has one cash payment arrangement. Change it to installments, save, and refresh.
- Book two sessions against that same treatment. Edit one visit's time, note, and “Session provided” checkbox. Refresh and check the same treatment and session count.
- Record a partial cash receipt. Check collected money and remaining balance. Clinical completion and payment completion remain separate.
- Add a patient note and upload a test PDF or image. Refresh, view the file, edit its details, and delete the test upload.
- Sign out and back in; your records should still be there. The signed-out page must show only the login form.
- Delete the test patient when finished. This permanently removes their linked records and uploads.

## How saving works

The application saves changes automatically after a short pause. **All changes saved** confirms the database accepted them. A queued local change is not yet a confirmed save.

A failed save shows an error and stops further editing. Use Retry for a connection failure. If another tab/device saved first, export your unsaved version if needed, then Reload saved records. Conflicts are rejected rather than silently overwriting another device's edits. The export is a manual recovery copy, not an automatic import or backup system.

Each login has its own separate workspace. This version is for a single doctor account; it does not share records among multiple staff accounts. Data is stored in related tables with owner-based RLS. Structured row payloads preserve the existing interface while relational keys and transaction checks enforce patient, treatment, appointment, installment, and receipt links. The application commits the workspace atomically through `clinic_save`, guarded by a revision number. Direct table writes are disabled except private file metadata.

Treatments default to one expected session and a cash arrangement. Pending prices do not count as received money. Received amounts derive from receipt entries. This application records money received outside the app; it does not charge cards or transfer money.

PDF, JPEG, PNG, and WebP uploads are private, with a 10 MB limit per file and temporary authenticated preview links. Delete file actions remove the storage object and metadata. Patient deletion removes uploads first; storage and database changes are separate operations, so retry after any storage error before deleting the patient.

No clinic records are stored in browser localStorage. Supabase stores the sign-in session there. Data added to earlier in-memory prototype sessions is not migrated.

## Local checks

Dependencies are already installed in this workspace. Standard scripts:

```
npm run check
npm run test:backend
npm run test:backend-state
npm run test:finance
npm run test:management
npm run test:patient
npm run build
```

`test:backend` runs real PostgreSQL SQL using PGlite, with local Supabase auth/storage stubs. It checks the complete migration, RLS isolation, transaction rollback, version conflicts, relationships, amounts, default cash plans, and private-file policies. It does not substitute for the live-project checks above.

Deployment is the next step after these live checks. The React site will need frontend hosting separately from Supabase. No site has been deployed in this step.
