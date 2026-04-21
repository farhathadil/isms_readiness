# ISMS Audit Ready

A web application for MACL to manage ISO/IEC 27001:2022 pre-certification audit preparation — tracks 54 tasks across 10 control domains, enforces evidence-before-complete, surfaces the SOP-11/SOP-13 advisory, and generates a print-ready evidence pack for the certification auditor.

Built to the Product Requirements Document in [`PRD.md`](./PRD.md). See [`DEPLOYMENT.md`](./DEPLOYMENT.md) for the deployment checklist.

## Quick start

```bash
npm install
./start.sh            # http://localhost:3000
```

Initial demo admin: `admin@macl.local` / `ChangeMe#2026` (forced password change on first login).

## Stack

Node.js · Express · SQLite (better-sqlite3) · EJS · JWT + bcrypt.

## Scope

- 4 roles (Admin/IS Officer, Auditor/ISMSA, Task Owner, Viewer)
- Weighted readiness dashboard (Critical × 3, High × 2, Medium × 1)
- Task list + detail with evidence upload (SHA-256), classification tag, attestation, status gate
- SOP-11/SOP-13 advisory modal with Domain-2 lock until acknowledged
- Risk register quick-view with Very High / High colour-coding
- Audit log with CSV export
- User management with temp-password provisioning
- Print-ready Evidence Pack for the certification auditor

Classification: **Confidential — Internal Use Only.**
