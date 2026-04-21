# ISMS Audit Ready — Product Requirements Document

**Product:** ISMS Audit Ready (Web Application)
**Version:** 2.0 — Revised
**Date:** April 2026
**Classification:** Confidential — Internal Use Only
**Prepared for:** ICT Division / IS Officer, MACL
**Standard:** ISO/IEC 27001:2022

---

> **Purpose.** This PRD defines the requirements for a lightweight, responsive web application that enables MACL's IS Officer, ISMSA, and divisional teams to manage, track, and evidence all pre-certification audit preparation activities. All task data is derived from the organisation's own policy and SOP library and the formally approved ISO 27001 Pre-Certification Audit Readiness Checklist (54 tasks across 10 domains).

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Goals and Success Metrics](#2-goals-and-success-metrics)
3. [Users and Roles](#3-users-and-roles)
4. [Task Scope — The 54-Task Checklist](#4-task-scope--the-54-task-checklist)
5. [Functional Requirements](#5-functional-requirements)
6. [User Stories](#6-user-stories)
7. [Screen Inventory](#7-screen-inventory)
8. [Non-Functional Requirements](#8-non-functional-requirements)
9. [Technical Architecture](#9-technical-architecture)
10. [Delivery Roadmap](#10-delivery-roadmap)
11. [Out of Scope — Version 1](#11-out-of-scope--version-1)
12. [Assumptions and Dependencies](#12-assumptions-and-dependencies)
13. [Open Questions](#13-open-questions)
14. [Document Control](#14-document-control)

---

## 1. Executive Summary

ISMS Audit Ready is a responsive, browser-based task and evidence management application purpose-built to prepare MACL for its ISO/IEC 27001:2022 pre-certification audit. It translates the obligations embedded across MACL's policy and SOP library into an actionable, assigned, and auditable checklist — giving the IS Officer real-time readiness visibility and providing the ISMSA with a single evidence repository to present to the external certification body.

The application is grounded in the formally agreed **54-task, 10-domain audit readiness checklist**, comprising 29 Critical tasks, 22 High tasks, and 3 Medium tasks. The 10 domains are:

1. Governance & Documentation
2. Risk Assessment & Treatment
3. Management Review (ISSC)
4. Internal Audit
5. People Controls & HR
6. Access & Identity Management
7. Backup, Recovery & Business Continuity
8. Patch, Change & Configuration Management
9. Vital Records & Asset Management
10. Incident Management & Corrective Actions

### Business Problem

Audit readiness preparation currently happens across emails, spreadsheets, and shared drives. Evidence is scattered, ownership is unclear, and the IS Officer has no consolidated view of what is complete, overdue, or blocked. This elevates the probability of a major nonconformity finding on audit day.

### Proposed Solution

A single web application that:
- Assigns each of the 54 tasks to a named owner with a due date
- Requires evidence upload or written attestation before a task can be marked complete
- Surfaces an overall readiness percentage and per-domain progress
- Flags the dual-SOP conflict risk (SOP-11 vs SOP-13) as a system-level advisory
- Generates a print-ready evidence pack for the auditor

---

## 2. Goals and Success Metrics

### 2.1 Product Goals

- Give the IS Officer a live readiness dashboard updated in real time as tasks are completed.
- Enforce evidence attachment before any task is marked complete, creating an audit trail aligned with **SOP-05** (Corrective/Preventive Actions) and **SOP-03** (Vital Records Management).
- Enable the ISMSA to review all 54 tasks and evidence independently, consistent with the independence requirement in **OTH-02 IS Roles §4**.
- Allow divisional task owners (HR, ICT, Risk Owners, BCM team) to update their assigned tasks without IS Officer involvement on every action.
- Surface the critical advisory that two live SOPs (SOP-11 and SOP-13) cover risk assessment — a finding an auditor will raise as a nonconformity.
- Generate a single evidence pack the IS Officer can hand to the certification auditor on Day 1.

### 2.2 Success Metrics

| Metric | Target |
|--------|--------|
| Task completion rate at audit date | 100% of 29 Critical tasks complete; ≥90% of 22 High tasks complete |
| Evidence attachment rate | Every completed task has ≥1 evidence file or written attestation |
| Evidence pack generation time | Under 60 seconds from dashboard to print/download |
| Overdue task visibility | Overdue tasks flagged within 24 hours of missing due date |
| User adoption | All task owners logged in and assignments acknowledged within 3 days of launch |
| SOP conflict advisory acknowledged | IS Officer must acknowledge the SOP-11/SOP-13 advisory before the Risk domain tasks are unlocked |

---

## 3. Users and Roles

The application defines four roles, mapped to the organisational structure in **OTH-02 (Information Security Roles & Responsibilities)**:

| Role | Maps to | Permissions |
|------|---------|-------------|
| **Admin / IS Officer** | IS Officer — OTH-02 §2 | Full access: create and assign tasks, set due dates, view all evidence, acknowledge advisories, generate evidence pack, manage users, export audit log. |
| **Auditor (ISMSA)** | ISMSA — OTH-02 §4 | Read-only access to all 54 tasks and all evidence. Cannot create or modify tasks. Enforces independence requirement in OTH-02 §4. |
| **Task Owner** | Division Heads / IS Coordinators — OTH-02 §3 | Can view and update own assigned tasks: upload evidence, add attestation, add comments, mark complete. Cannot view other domains unless assigned. |
| **Viewer** | ISSC Members — OTH-02 ISSC ToR §1 | Read-only access to dashboard and domain summary totals. Cannot access individual evidence files or task notes. |

---

## 4. Task Scope — The 54-Task Checklist

This section is the authoritative task register embedded in the application. All 54 tasks are pre-loaded at deployment. The IS Officer may add supplementary tasks post-launch but may not delete the core 54.

**Priority key:** 🔴 Critical (must be complete before audit) · 🟡 High · 🟢 Medium

---

### Domain 1 — Governance & Documentation
*6 tasks · 3 Critical · 3 High*

| Task ID | Task | Priority | Document Reference |
|---------|------|----------|--------------------|
| 1.1 | Confirm ISMS scope document is finalised and approved | 🔴 Critical | POL-01 §0.3 |
| 1.2 | Ensure Information Security Policy is Board-approved and current | 🔴 Critical | POL-01 §0.6(a) |
| 1.3 | Confirm AUP is published and distributed to all staff | 🔴 Critical | POL-02; OTH-02 §5 |
| 1.4 | Verify all SOPs are version-controlled and approved by section heads | 🟡 High | POL-01 §2.37 |
| 1.5 | Confirm ISSC Terms of Reference are signed and all roles populated | 🟡 High | OTH-02 ISSC ToR §1 |
| 1.6 | Confirm Roles & Responsibilities document is published and accepted | 🟡 High | OTH-02 IS Roles |

---

### Domain 2 — Risk Assessment & Treatment
*8 tasks · 7 Critical · 1 High*

| Task ID | Task | Priority | Document Reference |
|---------|------|----------|--------------------|
| 2.1 | Complete formal information security risk assessment covering all assets | 🔴 Critical | SOP-13 §1 / SOP-11 §1 |
| 2.2 | Document inherent risk ratings (impact × likelihood) for all identified risks | 🔴 Critical | SOP-13 §2.2–2.3 |
| 2.3 | Apply existing controls and calculate residual risk ratings for each risk | 🔴 Critical | SOP-13 §2 |
| 2.4 | Produce a Risk Treatment Plan for all Moderate, High, and Very High residual risks | 🔴 Critical | SOP-13 §3.2 |
| 2.5 | Obtain ISSC approval for all risk treatment plans | 🔴 Critical | SOP-13 §3.3.1 |
| 2.6 | Obtain Top Management sign-off for any residual risks rated Very High (>20) | 🔴 Critical | SOP-13 Table 6 |
| 2.7 | Produce Statement of Applicability (SoA) referencing ISO 27001:2022 Annex A controls | 🔴 Critical | SOP-13 §3.1.2 |
| 2.8 | Document all risk acceptance decisions with required authorisation signatures | 🟡 High | SOP-13 §3.5 |

> ⚠️ **System Advisory — SOP Conflict:** Two SOPs cover risk assessment (SOP-11 and SOP-13) with overlapping scope and slightly different numbering. The application must display a persistent advisory on all Domain 2 tasks until the IS Officer formally acknowledges which SOP is the operative version. An auditor finding two live versions of the same process will raise this as a nonconformity. *(Source: ISO 27001 Pre-Certification Audit Readiness Checklist — Domain 2 note)*

---

### Domain 3 — Management Review (ISSC)
*4 tasks · 3 Critical · 1 High*

| Task ID | Task | Priority | Document Reference |
|---------|------|----------|--------------------|
| 3.1 | Hold at least one formal ISSC meeting with documented, signed minutes | 🔴 Critical | OTH-02 ISSC ToR §3 |
| 3.2 | Ensure ISSC agenda covers all ISO 27001 management review inputs | 🔴 Critical | OTH-02 ISSC ToR §4 |
| 3.3 | Record and file ISSC outputs including decisions and improvement actions | 🔴 Critical | OTH-02 ISSC ToR §5 |
| 3.4 | Have minutes signed by ISSC Chairperson (Head of ICT) | 🟡 High | OTH-02 ISSC ToR §7 |

---

### Domain 4 — Internal Audit
*5 tasks · 4 Critical · 1 High*

| Task ID | Task | Priority | Document Reference |
|---------|------|----------|--------------------|
| 4.1 | Conduct at least one full ISMS internal audit before certification | 🔴 Critical | OTH-02 IS Roles §4 |
| 4.2 | Ensure ISMSA is independent and not involved in implementing controls | 🔴 Critical | OTH-02 IS Roles §4 |
| 4.3 | Document all internal audit findings, nonconformities, and observations | 🔴 Critical | SOP-05 §1.2 |
| 4.4 | Issue corrective actions for all nonconformities found in the internal audit | 🔴 Critical | SOP-05 §1.2 |
| 4.5 | Verify corrective actions are closed or in progress with evidence within 30 days | 🟡 High | SOP-05 §1.3.1 |

---

### Domain 5 — People Controls & HR
*6 tasks · 2 Critical · 3 High · 1 Medium*

| Task ID | Task | Priority | Document Reference |
|---------|------|----------|--------------------|
| 5.1 | Ensure all employees have signed the AUP and confidentiality/NDA agreements | 🔴 Critical | OTH-02 IS Roles §6; POL-01 §3.6 |
| 5.2 | Deliver mandatory IS awareness training to all staff | 🔴 Critical | POL-01 §3.3 |
| 5.3 | Confirm employment contracts contain information security obligations | 🟡 High | POL-01 §3.2 |
| 5.4 | Verify background checks performed on all staff per screening policy | 🟡 High | POL-01 §3.1 |
| 5.5 | Confirm role-based IS training delivered to all privileged access users | 🟡 High | POL-01 §3.15 |
| 5.6 | Confirm formal disciplinary procedure for IS violations is documented | 🟢 Medium | POL-01 §3.4 |

---

### Domain 6 — Access & Identity Management
*6 tasks · 3 Critical · 2 High · 1 Medium*

| Task ID | Task | Priority | Document Reference |
|---------|------|----------|--------------------|
| 6.1 | Confirm user access provisioning follows least-privilege process with documented approvals | 🔴 Critical | SOP-04 §7.4 |
| 6.2 | Conduct periodic access review and document results | 🔴 Critical | SOP-04 |
| 6.3 | Ensure privileged account usage is logged and reviewed by IS Officer | 🔴 Critical | POL-01 §3.15.3 |
| 6.4 | Verify password policy is configured on all systems per SOP-08 | 🟡 High | SOP-04 §8 |
| 6.5 | Confirm all third-party access accounts have defined expiry dates | 🟡 High | SOP-04 §6.1 |
| 6.6 | Document audit access request process and confirm post-audit sanitisation is recorded | 🟢 Medium | SOP-04 §7 |

---

### Domain 7 — Backup, Recovery & Business Continuity
*8 tasks · 4 Critical · 4 High*

| Task ID | Task | Priority | Document Reference |
|---------|------|----------|--------------------|
| 7.1 | Verify backup schedule is in place and backups completing successfully | 🔴 Critical | SOP-10 §3.3 |
| 7.2 | Confirm off-site backup copies exist with secure transport and courier log | 🔴 Critical | SOP-10 §4.7–4.9 |
| 7.3 | Confirm critical backup data is encrypted with strong encryption algorithms | 🔴 Critical | SOP-10 §4.5 |
| 7.4 | Conduct a restoration test and document results | 🔴 Critical | SOP-10 §5.1 |
| 7.5 | Complete at least one DR drill and file a post-drill report with BCM Steering Committee | 🔴 Critical | OTH-04 §3 |
| 7.6 | Validate that RTO and RPO objectives are met and recorded during the drill | 🟡 High | OTH-04 §4 |
| 7.7 | Confirm Recovery Strategy Document is current with all service provider contacts populated | 🟡 High | OTH-01 |
| 7.8 | Confirm Call Tree has been tested and all contact information is up to date | 🟡 High | SOP-02 |

---

### Domain 8 — Patch, Change & Configuration Management
*4 tasks · 1 Critical · 3 High*

| Task ID | Task | Priority | Document Reference |
|---------|------|----------|--------------------|
| 8.1 | Confirm quarterly patch status review has been conducted and documented by IS Officer | 🔴 Critical | SOP-07 §2.8.1 |
| 8.2 | Document all patches not deployed with justification and Head of IT approval | 🟡 High | SOP-07 §2.7.4 |
| 8.3 | Confirm system hardening baselines applied to all servers and network devices | 🟡 High | SOP-07 §3.1–3.2 |
| 8.4 | Verify change management procedure followed for all recent changes | 🟡 High | SOP-14 |

---

### Domain 9 — Vital Records & Asset Management
*3 tasks · 1 Critical · 2 High*

| Task ID | Task | Priority | Document Reference |
|---------|------|----------|--------------------|
| 9.1 | Confirm vital records inventory is complete and all records correctly classified | 🔴 Critical | SOP-03 §2 |
| 9.2 | Verify inventory includes risk assessments, audit logs, licences, policies, and system configs | 🟡 High | SOP-03 §1 |
| 9.3 | Confirm access logs and authentication records are retained and accessible | 🟡 High | SOP-03 §1.9 |

---

### Domain 10 — Incident Management & Corrective Actions
*4 tasks · 1 Critical · 2 High · 1 Medium*

| Task ID | Task | Priority | Document Reference |
|---------|------|----------|--------------------|
| 10.1 | Confirm incident reporting procedure is documented and communicated to all staff | 🔴 Critical | POL-01 §3.8 |
| 10.2 | Verify an incident log exists with at least one documented incident or near-miss | 🟡 High | SOP-03 §1.3 |
| 10.3 | Confirm IS Officer maintains a centralised corrective/preventive action register | 🟡 High | SOP-05 §1.2.4 |
| 10.4 | Confirm bi-annual trend review of corrective actions is completed and documented | 🟢 Medium | SOP-05 §1.1.3 |

---

### Task Summary

| Domain | Tasks | 🔴 Critical | 🟡 High | 🟢 Medium |
|--------|------:|----------:|-------:|----------:|
| 1. Governance & Documentation | 6 | 3 | 3 | 0 |
| 2. Risk Assessment & Treatment | 8 | 7 | 1 | 0 |
| 3. Management Review (ISSC) | 4 | 3 | 1 | 0 |
| 4. Internal Audit | 5 | 4 | 1 | 0 |
| 5. People Controls & HR | 6 | 2 | 3 | 1 |
| 6. Access & Identity Management | 6 | 3 | 2 | 1 |
| 7. Backup, Recovery & BC | 8 | 4 | 4 | 0 |
| 8. Patch, Change & Configuration | 4 | 1 | 3 | 0 |
| 9. Vital Records & Asset Management | 3 | 1 | 2 | 0 |
| 10. Incident Management & Corrective Actions | 4 | 1 | 2 | 1 |
| **Total** | **54** | **29** | **22** | **3** |

---

## 5. Functional Requirements

### 5.1 Authentication and Access Control

*Derived from: POL-01 §2.15, §2.16, §2.17; SOP-04; SOP-08*

- Email and password login enforcing the complexity rules in **SOP-08 §2.1–2.6**: minimum 12 characters, mixed case, numeric, and special character.
- Password must be changed on first login (**SOP-08 §2.2**); system prompts automatically.
- Session timeout after 15 minutes of inactivity, consistent with least-privilege principles in **SOP-04 §5.2.3**.
- Role-based access enforced server-side; API endpoints return HTTP 403 for unauthorised role access.
- All login events and evidence uploads logged with timestamp and user ID (**SOP-04 §5.4.1.1**).
- Shared accounts prohibited; each user must have a unique account per **POL-01 §2.16.2**.
- Accounts inactive for more than 3 months are automatically flagged for review, per **SOP-04 §4.7.8**.

---

### 5.2 Dashboard

*Derived from: OTH-02 ISSC ToR §4; SOP-05 §1.1.3*

- **Overall readiness ring:** percentage of the 54 tasks completed (weighted: Critical tasks count 3×, High 2×, Medium 1×), updated in real time.
- **10 domain progress bars** showing completed/total task count and percentage per domain.
- **Critical task counter:** number of incomplete Critical (🔴) tasks shown prominently.
- **Overdue task counter** with one-click link to filtered overdue task list.
- **Upcoming due dates panel:** tasks due within 7 days, sorted by urgency.
- **SOP Conflict Advisory banner** (Domain 2): displayed until IS Officer formally acknowledges the SOP-11 vs SOP-13 conflict. Banner is amber and persistent — cannot be dismissed without acknowledgement.
- **Generate Evidence Pack** button (IS Officer role only).
- Last updated timestamp in header bar. Dashboard is read-only.

---

### 5.3 Task Management

*Derived from: SOP-05 §1.2; OTH-02 Roles §2; SOP-13 §3.6*

#### 5.3.1 Task List View

- All 54 tasks grouped by domain with collapsible domain headers.
- Each task row shows: Task ID, title, assigned owner, due date, status badge, evidence count, and priority icon.
- Filter by: domain, priority (Critical / High / Medium), status (Not Started / In Progress / Complete / Overdue), and owner.
- Sort by: due date, priority, domain, or last updated.
- Keyword search across task title, SOP reference, and notes.
- Bulk assign: IS Officer can assign multiple tasks to an owner in one action.

#### 5.3.2 Task Detail View

- Task ID, full description, and SOP/policy reference displayed prominently.
- Assigned owner, role, due date, priority, and current status in sidebar.
- **Evidence section:** list of attached files with upload date, uploader name, and SHA-256 hash.
- **Attestation text box:** owner can type a written statement where a file is not applicable.
- **Status gate:** status can only be set to Complete when at least one evidence item or attestation is present. System shows a blocking error if this rule is violated.
- **Activity log:** full timestamped history of all status changes, uploads, and comments.
- For Domain 2 tasks: persistent amber advisory "SOP-11 and SOP-13 conflict — see IS Officer note" until acknowledged.

#### 5.3.3 Task Editing (IS Officer only)

- Edit task title, description, SOP reference, owner, due date, and priority.
- Reassign task to a different owner; email notifications sent to both old and new owner.
- Add sub-tasks for tasks requiring multiple evidence items (e.g. separate access review reports per system for task 6.2).
- Archive a task (soft delete); archived tasks excluded from completion percentage but retained in audit log.

---

### 5.4 Evidence Management

*Derived from: SOP-03 §2.1–2.4; SOP-05 §1.2.4; SOP-13 §3.6; POL-01 §5.26.4*

- Supported file types: PDF, DOCX, XLSX, PNG, JPG, MSG. Maximum 25 MB per file.
- Each uploaded file stamped with: uploader name, role, timestamp, and SHA-256 hash for integrity verification, aligned with **SOP-03** vital records integrity requirements.
- Evidence stored in a folder hierarchy mirroring the 10 control domains and sub-organised by Task ID.
- Evidence classification tag applied at upload (Public / Internal / Confidential / Strictly Confidential), consistent with **SOP-03 §2.1–2.4** classification levels.
- Evidence can be replaced (new version uploaded) but old version is retained and marked superseded — permanent deletion is prohibited.
- IS Officer can download a full evidence zip archive per domain or across all domains.
- Attestation text stored as a timestamped system record attributed to the attesting user's name and role.

#### Evidence requirements by domain (minimum per task)

| Domain | Typical evidence types |
|--------|----------------------|
| 1. Governance | Signed policy PDF, version history, distribution email |
| 2. Risk Assessment | Completed risk register, ISSC approval email/minutes, signed SoA |
| 3. Management Review | Signed ISSC meeting minutes |
| 4. Internal Audit | Audit report, nonconformity register, corrective action records |
| 5. People Controls | Signed AUP/NDA records, training completion certificates |
| 6. Access Management | Access review report, privileged account log extract |
| 7. Backup & BCM | Backup verification report, encryption config, DR drill report |
| 8. Patch & Change | Quarterly patch report, patch exception register, change log |
| 9. Vital Records | Vital records inventory spreadsheet, classification records |
| 10. Incident Management | Incident log, corrective action register, trend review report |

---

### 5.5 System Advisory — SOP Conflict Flag

*Derived from: ISO 27001 Pre-Certification Audit Readiness Checklist — Domain 2 advisory note*

This is a unique feature requirement with no equivalent in v1. It addresses the specific risk that two live SOPs (SOP-11 and SOP-13) cover the same process.

- On first login by the IS Officer, an interstitial modal displays the advisory in full, requiring a checkbox acknowledgement: *"I confirm that I have reviewed the SOP-11 and SOP-13 conflict and will communicate the operative version to the audit team before the certification audit."*
- Until acknowledged, all Domain 2 task status fields are locked to read-only for all users.
- Once acknowledged, the IS Officer's confirmation is stored with their name, role, and timestamp in the audit log.
- An amber advisory banner remains visible on the Domain 2 task list and on each Domain 2 task detail screen as a persistent reminder.
- The advisory and acknowledgement record are included in the Evidence Pack under Domain 2.

---

### 5.6 Notifications and Reminders

*Derived from: SOP-05 §1.2.2.2; POL-01 §3.3.2*

- Email notification to task owner when a task is assigned (includes Task ID, title, SOP reference, due date, and direct link).
- Email reminder to task owner 7 days before due date.
- Email reminder to task owner 1 day before due date.
- Email alert to IS Officer when any task becomes overdue (sent within 24 hours of due date passing).
- Email alert to IS Officer when a Critical task is marked complete (confirmation loop).
- In-app notification bell showing unread alerts for the logged-in user.
- All email notifications configurable on/off per user in account settings.

---

### 5.7 Evidence Pack Generator

- Triggered by IS Officer via the dashboard button.
- Produces a browser print view (or server-rendered PDF) containing:
  - Cover page: organisation name, ISMS scope statement, report generation date and time, IS Officer name, total tasks complete vs total.
  - Domain-by-domain summary table with completed/total counts.
  - For each completed task: Task ID, title, SOP reference, owner, completion date, evidence file name(s) or attestation text, uploader, and timestamp.
  - Outstanding tasks listed with current status and owner.
  - Domain 2 SOP conflict advisory acknowledgement record.
  - Audit log extract for the preparation period.
- Generated report saved automatically in the application under an **Audit Reports** tab.

---

### 5.8 Risk Register Quick-View

*Derived from: SOP-13 §3.6; OTH-02 ISSC ToR §4*

- Read-only panel (all roles) listing open risks with: Risk ID, description, residual risk level (Very Low / Low / Moderate / High / Very High), treatment action, owner, and treatment status.
- IS Officer can manually create and edit risk entries.
- Risks rated **Very High** (score >20) are highlighted with a red banner and a reminder: *"Top Management sign-off required — SOP-13 Table 6"*, cross-linked to task 2.6.
- Risks rated **High** (score 11–19) display amber highlight with: *"ISSC and IS Officer approval required"*, cross-linked to task 2.5.
- Risk entries link to related tasks in Domains 2 and 4.

---

### 5.9 Audit Log

*Derived from: SOP-04 §5.4.1; POL-01 §2.28; SOP-03 §1.3*

- Every application action logged: login, logout, task status change, evidence upload/download, report generation, SOP advisory acknowledgement, user creation/deactivation.
- Audit log is read-only for all roles including Admin — no record can be edited or deleted.
- Log entries display: timestamp (MVT, UTC+5), user, role, action type, and affected record ID.
- IS Officer can export the audit log as CSV for any specified date range.

---

## 6. User Stories

| ID | As a… I want to… | Acceptance Criteria | Priority |
|----|-------------------|---------------------|----------|
| US-01 | IS Officer: view a live readiness percentage across all 54 tasks and all 10 domains | Dashboard shows weighted percentage ring and per-domain bars; data refreshes without full page reload | Must Have |
| US-02 | IS Officer: assign any of the 54 tasks to a named owner with a due date | Owner receives assignment email; task appears in their list with Task ID, SOP reference, due date, and priority | Must Have |
| US-03 | Task Owner: upload an evidence file against my assigned task | File stored with timestamp, uploader name, and SHA-256 hash; task status moves to In Progress | Must Have |
| US-04 | Task Owner: write an attestation statement where no file evidence exists | Attestation saved as timestamped system record attributed to me; task may then be marked Complete | Must Have |
| US-05 | Task Owner: be blocked from marking a task Complete if no evidence or attestation is present | System shows blocking error; Complete status not applied until evidence rule satisfied | Must Have |
| US-06 | IS Officer: see a persistent SOP-11 vs SOP-13 conflict advisory and formally acknowledge it | Interstitial modal shown on first login; Domain 2 tasks locked until IS Officer acknowledges; acknowledgement stored in audit log | Must Have |
| US-07 | IS Officer: generate a full evidence pack for the auditor in under 60 seconds | Print/PDF view produced with all tasks, evidence references, SOP advisory acknowledgement, and outstanding items listed | Must Have |
| US-08 | ISMSA: review all 54 tasks and all evidence without being able to modify anything | All screens visible in read-only mode; no edit or upload controls rendered for Auditor role | Must Have |
| US-09 | IS Officer: receive an email alert when any task becomes overdue | Alert sent within 24 hours of due date passing; includes Task ID, title, owner, and SOP reference | Must Have |
| US-10 | IS Officer: see Critical tasks in red, High in amber, and Medium in green throughout the UI | Priority colour-coding consistent across dashboard, task list, task detail, and evidence pack | Must Have |
| US-11 | IS Officer: see Very High risks flagged with Top Management approval reminder | Risk register shows red banner on Very High entries; cross-links to task 2.6 | Must Have |
| US-12 | Task Owner: receive reminder emails 7 days and 1 day before my task is due | Two reminder emails sent at correct intervals each containing Task ID, title, link, and due date | Should Have |
| US-13 | IS Officer: filter the task list by domain, priority, and status simultaneously | Combined filters apply in real time; all three filters work correctly together | Should Have |
| US-14 | IS Officer: view the full activity log for any specific task | Task detail shows chronological log of all status changes, uploads, and comments with timestamps | Must Have |
| US-15 | IS Officer: reassign a task to a different owner | Old owner notified; new owner receives assignment email; activity log records the change | Should Have |
| US-16 | ISSC Viewer: see domain readiness summaries without accessing evidence files | Dashboard and domain totals visible; evidence files and task notes not accessible for Viewer role | Should Have |
| US-17 | IS Officer: export the full audit log as CSV for a date range | CSV downloaded with all entries for the range: timestamp, user, role, action, affected record | Should Have |
| US-18 | IS Officer: download all evidence for a single domain as a zip archive | Zip produced containing all attached files for that domain organised by Task ID | Could Have |
| US-19 | Task Owner: add a comment to a task without changing its status | Comment saved in activity log with timestamp; IS Officer receives in-app notification | Could Have |
| US-20 | IS Officer: bulk assign multiple tasks to a single owner in one action | Multi-select checkboxes on task list; Assign action applies owner and notifies once | Could Have |

---

## 7. Screen Inventory

All screens must render correctly on desktop (1280px+), tablet (768px), and mobile (375px) viewports. No native application installation is required.

| Screen | Key Elements | Source Requirement |
|--------|-------------|-------------------|
| **Login** | Email field, password field, forgot-password link. No self-registration — accounts created by IS Officer only. | SOP-04 §4.2; SOP-08 §2.1 |
| **Dashboard** | Weighted readiness ring, 10 domain progress bars, Critical task counter, overdue counter, upcoming-due panel, SOP conflict advisory banner (amber, persistent), Generate Evidence Pack button. | OTH-02 ISSC ToR §4 |
| **Task List** | 10 domain group headers (collapsible), task rows with Task ID / status badge / priority icon / owner / due date / evidence count, filter bar, search field, sort controls, bulk assign. | SOP-05 §1.2; SOP-13 §3.6 |
| **Task Detail** | Task ID, full description, SOP reference, owner sidebar, evidence list with hash display, attestation text box, status selector with gate, activity log, comment box. Domain 2 tasks show amber advisory banner. | SOP-03 §1; SOP-05 §1.2.4 |
| **Evidence Upload Modal** | Drag-and-drop file picker, classification tag selector (SOP-03 §2 levels), file description field, upload button. Accessible from Task Detail. | SOP-03 §2; POL-01 §5.26.4 |
| **SOP Conflict Advisory Modal** | Full advisory text, checkbox acknowledgement, IS Officer name/date display. Shown once on first IS Officer login; blocks Domain 2 tasks until complete. | Domain 2 checklist advisory |
| **Risk Register** | Table: Risk ID, description, residual level (colour-coded), treatment action, owner, status. Red banner on Very High entries. Add/edit for IS Officer; read-only for others. | SOP-13 §3.6; OTH-02 ISSC ToR §4 |
| **Evidence Pack Report** | Print-optimised HTML: cover page, domain summaries, task rows with evidence references, SOP advisory acknowledgement record, outstanding tasks, audit log extract. | SOP-03; ISO 27001 Cl. 9.2 |
| **Audit Log** | Filterable, paginated log of all system events. Date range picker. CSV export. Read-only for all roles. | SOP-04 §5.4.1; POL-01 §2.28 |
| **User Management** | User list with role badges, invite-user form (email + role), deactivate control. IS Officer only. | SOP-04 §4.2; OTH-02 Roles §2 |
| **Account Settings** | Change password, notification preferences toggle. Available to all roles. | SOP-08 §3; POL-01 §3.10 |

---

## 8. Non-Functional Requirements

### 8.1 Performance

- Dashboard load time under 2 seconds on a standard broadband connection.
- Evidence pack generation under 60 seconds for up to 300 evidence files.
- File upload progress indicator shown for uploads exceeding 5 MB.
- Application must remain responsive with up to 50 concurrent users.

### 8.2 Security

- All data in transit encrypted via TLS 1.2 or higher (**POL-01 §5.2**).
- Passwords stored as salted bcrypt hashes; plaintext storage prohibited (**SOP-08 §2.1**).
- File uploads scanned for malware before storage (**POL-01 §5.7**).
- Role enforcement performed server-side; no client-side role bypass possible.
- No sensitive data (file contents, passwords, session tokens) written to browser local storage or URL query parameters.
- HTTP security headers: `Content-Security-Policy`, `X-Frame-Options`, `X-Content-Type-Options`, `Strict-Transport-Security`.
- All default vendor credentials changed before production deployment (**SOP-08 §2.8**).
- Application deployment must follow **SOP-14** (Change and Release Management) and include a security assessment per **POL-01 §5.32.3**.

### 8.3 Availability and Recovery

- Target availability: 99.5% during business hours (07:00–22:00 MVT, UTC+5).
- Automated daily backup of all application data and evidence files, consistent with **SOP-10**.
- Recovery Time Objective (RTO): 4 hours. Recovery Point Objective (RPO): 24 hours, per **SOP-01** (Functional Recovery Procedure).
- Scheduled maintenance communicated to users at least 48 hours in advance.

### 8.4 Accessibility and Browser Support

- WCAG 2.1 Level AA compliance for all screens.
- Supported browsers: Chrome 120+, Edge 120+, Firefox 120+, Safari 17+.
- All form controls keyboard-navigable; all non-text content has descriptive alt text.
- Responsive design: usable at viewport widths from 375px to 2560px.

### 8.5 Data Retention

- Task records and evidence retained for a minimum of **3 years** after the certification audit date, consistent with **SOP-03 §4**.
- Audit log entries retained for a minimum of 3 years.
- Deactivated user accounts retained in read-only form for 3 years.
- Evidence files must not be permanently deleted; only soft archival permitted.

---

## 9. Technical Architecture

Technology choices must be validated by the ICT Division and a change request raised per **SOP-14** before production deployment.

### 9.1 Recommended Stack

| Layer | Recommended Option | Rationale |
|-------|--------------------|-----------|
| Frontend | React or Vue.js (SPA) | Component-based; responsive; works across all target browsers; no native install. |
| Backend API | Node.js (Express) or Python (FastAPI) | Lightweight REST API; widely supported in small ICT teams. |
| Database | PostgreSQL | Relational; strong audit log support; row-level security for role enforcement. |
| File Storage | Local file server or S3-compatible object store | Files stored outside database; referenced by path; encrypted at rest. |
| Authentication | JWT with refresh tokens | Standard; avoids third-party SSO dependency for v1. |
| Email | SMTP relay via existing MACL mail server | Reuses existing infrastructure; no additional vendor. |
| Hosting | Internal server or MACL-controlled private cloud | Keeps evidence data within MACL's security perimeter per **POL-01 §5.2**. |

### 9.2 Data Model (Simplified)

```
users           — id, name, email, password_hash, role, active, created_at, last_login_at
domains         — id, name, description, task_count, sort_order
tasks           — id, domain_id, task_ref (e.g. "2.4"), title, description, sop_reference,
                  priority, status, owner_id, due_date, created_at, updated_at, archived
evidence        — id, task_id, file_name, file_path, file_hash_sha256, file_size,
                  classification, uploaded_by, uploaded_at, superseded_by, attestation_text
comments        — id, task_id, user_id, body, created_at
risks           — id, risk_ref_id, description, residual_level, treatment_action,
                  owner_id, created_at, updated_at
sop_advisories  — id, advisory_key, acknowledged_by, acknowledged_at, note
audit_log       — id, user_id, action_type, entity_type, entity_id, ip_address, timestamp
```

### 9.3 Integration Points

- **SMTP:** outbound email for assignment notifications and reminders via MACL's existing mail relay.
- **Browser Print API:** Evidence Pack uses `window.print()` targeting a print-optimised CSS stylesheet, or a server-side HTML-to-PDF renderer (e.g. Puppeteer/wkhtmltopdf).
- No external third-party API integrations required in v1.

> ⚠️ **Change management requirement:** All deployment activities must follow **SOP-14**. A formal change request must be raised before initial production deployment and before each subsequent release. The IS Officer must conduct and document a security assessment per **POL-01 §5.32.3**.

---

## 10. Delivery Roadmap

Three phases deliver audit-critical capability first. All phases require a **SOP-14** change request before production deployment.

| Phase | Duration | Deliverables | Owner |
|-------|----------|--------------|-------|
| **Phase 1 — MVP** | Weeks 1–4 | User auth and 4 roles; dashboard with 10-domain progress and readiness ring; all 54 tasks pre-loaded with Task IDs and SOP references; task list with filtering and search; task detail with evidence upload, classification tag, attestation, and status gate; SOP conflict advisory modal and banner; email notifications (assignment + overdue alerts). | ICT / IS Officer |
| **Phase 2 — Core** | Weeks 5–7 | Evidence pack generator (print view + PDF); full audit log with CSV export; user management screen; task reassignment with notifications; overdue email alerting; risk register quick-view with Very High / High colour-coding; evidence zip download per domain; in-app notification bell; bulk assign. | ICT / IS Officer |
| **Phase 3 — Polish** | Weeks 8–10 | Sub-tasks; reminder emails (7-day and 1-day); WCAG 2.1 AA audit and remediation; performance optimisation; vulnerability assessment per SOP-07; final SOP-14 change request; production sign-off by IS Officer and ISMSA. | ICT / ISMSA |

**Target go-live:** The application must be live and all Must Have user stories verified before the pre-certification audit preparation window opens. A minimum 2-week parallel run — where staff use the application alongside existing tracking methods — is recommended before full cutover.

---

## 11. Out of Scope — Version 1

- Full ISMS platform functionality (asset register, policy lifecycle management, supplier management).
- Automated import of risk data from external risk management tools.
- SSO or SAML integration (to be evaluated for v2).
- Multi-organisation or multi-site support.
- Native iOS or Android applications. The web application is responsive and fully usable on mobile browsers.
- Automated control testing or continuous compliance monitoring.
- Integration with certification body portals.
- Automated resolution of the SOP-11/SOP-13 conflict — the application flags it; resolution is the IS Officer's responsibility.

---

## 12. Assumptions and Dependencies

### Assumptions

- The 54 tasks from the ISO 27001 Pre-Certification Audit Readiness Checklist are the agreed core task scope for v1. The IS Officer may add tasks post-launch.
- MACL's ICT Division will provide a hosting environment meeting the availability and security requirements in Section 8.
- An SMTP relay is available for outbound email notifications.
- The IS Officer will seed initial user accounts and task owner assignments before go-live.
- The IS Officer will resolve the SOP-11 vs SOP-13 operative version question before Phase 1 go-live, so the advisory can be correctly worded in the application.

### Dependencies

- **SOP-14** change request approval before each production deployment.
- IS Officer sign-off on initial task assignments and user roles before launch.
- ISMSA review of the audit log and evidence storage approach before the application is used to generate the evidence pack for the external certification body.
- Malware scanning capability on the file storage server (**POL-01 §5.7**).
- Resolution of the SOP-11 vs SOP-13 conflict by IS Officer before Domain 2 tasks can be formally progressed.

---

## 13. Open Questions

| # | Question | Owner / Target |
|---|----------|----------------|
| Q1 | **SOP-11 vs SOP-13:** Which is the currently operative risk assessment procedure? The application requires a definitive answer to word the advisory correctly and to display the correct SOP reference on Domain 2 task records. | IS Officer — before Phase 1 start |
| Q2 | **File storage:** Should evidence files be stored inside the application or linked to files already held on MACL's SharePoint or shared drive? Internal storage is simpler but may duplicate existing records. | IS Officer — before Phase 1 start |
| Q3 | **MFA:** Is multi-factor authentication required for v1? POL-01 §2.17 and SOP-04 §4.2.3.3 reference strong authentication. MFA for IS Officer and ISMSA accounts is recommended at minimum. | IS Officer / Head of ICT — before Phase 1 start |
| Q4 | **Vulnerability assessment in Phase 3:** Can the internal VMT conduct this per SOP-07 §1.2.1, or is an external assessor required? | IS Officer — end of Phase 2 |
| Q5 | **Evidence retention period:** Section 8.5 proposes 3 years per SOP-03. This must be validated against any Maldivian statutory or regulatory obligations applicable to MACL. | IS Officer / Legal — before Phase 1 start |
| Q6 | **Weighted readiness percentage:** The dashboard proposes weighting Critical tasks 3×, High 2×, Medium 1×. Should the IS Officer prefer a simple task count percentage instead? | IS Officer — Phase 1 design review |
| Q7 | **DR drill evidence for task 7.5:** The post-drill report must be filed with the BCM Steering Committee (OTH-04 §3). Should the application notify BCM Steering Committee members when this task is marked complete? | IS Officer / BCM Coordinator — Phase 1 |

---

## 14. Document Control

| Version | Date | Changes | Author |
|---------|------|---------|--------|
| 1.0 | April 2026 | Initial release — 32 tasks, 7 domains | Governance Knowledge Assistant |
| 2.0 | April 2026 | Revised: expanded to 54 tasks, 10 domains per ISO 27001 Pre-Certification Audit Readiness Checklist; added SOP-11/SOP-13 conflict advisory feature; added evidence classification per SOP-03 §2; expanded risk register with residual level colour-coding; added weighted readiness metric; revised user stories to 20; added Q6 and Q7 to open questions | Governance Knowledge Assistant |

---

> This document is classified **Confidential — Internal Use Only**. Distribution is restricted to the IS Officer, Head of ICT, ISMSA, and ISSC members. Amendments must be approved by the IS Officer and version-controlled in the table above, consistent with **POL-01 §2.1.2**.

---

*All task data and document references derived from MACL's uploaded Policies, SOPs, and the ISO 27001 Pre-Certification Audit Readiness Checklist.*