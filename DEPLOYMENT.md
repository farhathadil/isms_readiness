# ISMS Audit Ready — Deployment Notes

Maps to PRD §9 (Technical Architecture) and §10 (Delivery Roadmap). Any production deployment must follow **SOP-14** (Change & Release Management) and include a security assessment per **POL-01 §5.32.3**.

## Stack

| Layer | Implementation |
|-------|----------------|
| Runtime | Node.js ≥ 18 |
| Web framework | Express |
| Database | SQLite (better-sqlite3, WAL mode) — simple, file-based, suitable for internal pilot; upgrade path to PostgreSQL is straightforward |
| Auth | JWT in HttpOnly cookie, 15-min sliding session, bcrypt password hashing |
| File storage | Local filesystem under `data/uploads/domain-N/task-M/` — SHA-256 hashed on upload |
| Templates | EJS server-rendered HTML (accessible, no SPA build required) |

## First-time setup

```bash
cd /home/faa/app
npm install                   # installs express, better-sqlite3, bcryptjs, jsonwebtoken, multer, ejs, cookie-parser
./start.sh                    # seeds DB if empty, starts on port 3000
```

The first start:
- creates `data/isms.db` and seeds the 10 domains, 54 tasks, 3 sample risks, and 4 demo accounts
- generates a random JWT signing secret at `data/.jwt_secret` (mode 600)

## Demo accounts (must change password on first login)

| Role | Email | Initial password |
|------|-------|------------------|
| Admin (IS Officer) | `admin@macl.local` | `ChangeMe#2026` |
| Auditor (ISMSA) | `auditor@macl.local` | `ChangeMe#2026` |
| Owner (Task owner) | `owner@macl.local` | `ChangeMe#2026` |
| Viewer (ISSC) | `viewer@macl.local` | `ChangeMe#2026` |

These MUST be rotated before go-live per **SOP-08 §2.8** (default-credential change).

## Management

```bash
./start.sh    # start
./stop.sh     # stop
tail -f data/server.log
```

The process pid is tracked in `data/server.pid`.

## Production checklist (before SOP-14 change-request sign-off)

- [ ] Put a TLS-terminating reverse proxy in front (nginx / HAProxy) — PRD §8.2 requires TLS 1.2+.
- [ ] Rotate all seed passwords; disable demo accounts.
- [ ] Swap SQLite for PostgreSQL (data model is portable; `domains/tasks/evidence/audit_log` map 1:1).
- [ ] Move `data/uploads/` to an encrypted-at-rest volume; enable malware scanning (POL-01 §5.7).
- [ ] Configure SMTP relay and wire up `lib/notify.js` (stub — assignment, reminder, overdue alerts listed in PRD §5.6).
- [ ] Supervisor (systemd unit) in place of `start.sh` for restart-on-failure.
- [ ] Daily off-host backup of `data/isms.db` and `data/uploads/` per SOP-10.
- [ ] Vulnerability assessment per SOP-07 §1.2.1 (PRD Q4).
- [ ] IS Officer + ISMSA sign-off recorded in change register.

## Systemd unit (reference)

```ini
# /etc/systemd/system/isms-audit-ready.service
[Unit]
Description=ISMS Audit Ready
After=network.target

[Service]
Type=simple
User=isms
WorkingDirectory=/opt/isms-audit-ready
ExecStart=/usr/bin/node server.js
Restart=on-failure
Environment=NODE_ENV=production
Environment=PORT=3000

[Install]
WantedBy=multi-user.target
```

## Phase roadmap coverage

| PRD Phase | Included in this build |
|-----------|-----------------------|
| Phase 1 — MVP | ✅ Auth + 4 roles, dashboard (weighted readiness ring, 10 domain bars, critical/overdue counters, upcoming-due panel), 54 tasks pre-loaded, task list with filter/search/sort, task detail with evidence upload, classification tag, attestation, status gate, SOP advisory modal + banner + Domain-2 lock |
| Phase 2 — Core | ✅ Evidence pack generator (print view), audit log + CSV export, user management, task reassignment, risk register quick-view with Very High / High colour-coding |
| Phase 2 / 3 (stubs) | ⏳ Email notifications (PRD §5.6) — hooks in place in `logAudit` / activity log but SMTP wire-up deferred; sub-tasks, in-app notification bell, zip-per-domain download, bulk assign, 7-day/1-day reminder emails |
| Phase 3 | ⏳ WCAG AA audit + vulnerability scan + SOP-14 formal change request |
