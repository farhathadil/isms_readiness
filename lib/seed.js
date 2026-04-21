// Seeds 10 domains, 54 tasks, default admin, SOP advisory record, sample risks.
const bcrypt = require('bcryptjs');
const { db } = require('./db');

const DOMAINS = [
  [1, 'Governance & Documentation', 'Policies, SOPs, ISMS scope, roles'],
  [2, 'Risk Assessment & Treatment', 'Risk register, treatment, SoA'],
  [3, 'Management Review (ISSC)', 'ISSC meetings, minutes, inputs/outputs'],
  [4, 'Internal Audit', 'ISMS internal audit, NCs, CAPAs'],
  [5, 'People Controls & HR', 'AUP, training, screening, contracts'],
  [6, 'Access & Identity Management', 'Provisioning, reviews, passwords'],
  [7, 'Backup, Recovery & Business Continuity', 'Backups, DR drill, RTO/RPO'],
  [8, 'Patch, Change & Configuration Management', 'Patching, hardening, change mgmt'],
  [9, 'Vital Records & Asset Management', 'Vital records inventory, logs'],
  [10, 'Incident Management & Corrective Actions', 'Incident log, CAPA register'],
];

const TASKS = [
  // Domain 1
  ['1.1', 1, 'Confirm ISMS scope document is finalised and approved', 'critical', 'POL-01 §0.3'],
  ['1.2', 1, 'Ensure Information Security Policy is Board-approved and current', 'critical', 'POL-01 §0.6(a)'],
  ['1.3', 1, 'Confirm AUP is published and distributed to all staff', 'critical', 'POL-02; OTH-02 §5'],
  ['1.4', 1, 'Verify all SOPs are version-controlled and approved by section heads', 'high', 'POL-01 §2.37'],
  ['1.5', 1, 'Confirm ISSC Terms of Reference are signed and all roles populated', 'high', 'OTH-02 ISSC ToR §1'],
  ['1.6', 1, 'Confirm Roles & Responsibilities document is published and accepted', 'high', 'OTH-02 IS Roles'],
  // Domain 2
  ['2.1', 2, 'Complete formal information security risk assessment covering all assets', 'critical', 'SOP-13 §1 / SOP-11 §1'],
  ['2.2', 2, 'Document inherent risk ratings (impact × likelihood) for all identified risks', 'critical', 'SOP-13 §2.2–2.3'],
  ['2.3', 2, 'Apply existing controls and calculate residual risk ratings for each risk', 'critical', 'SOP-13 §2'],
  ['2.4', 2, 'Produce a Risk Treatment Plan for all Moderate, High, and Very High residual risks', 'critical', 'SOP-13 §3.2'],
  ['2.5', 2, 'Obtain ISSC approval for all risk treatment plans', 'critical', 'SOP-13 §3.3.1'],
  ['2.6', 2, 'Obtain Top Management sign-off for any residual risks rated Very High (>20)', 'critical', 'SOP-13 Table 6'],
  ['2.7', 2, 'Produce Statement of Applicability (SoA) referencing ISO 27001:2022 Annex A controls', 'critical', 'SOP-13 §3.1.2'],
  ['2.8', 2, 'Document all risk acceptance decisions with required authorisation signatures', 'high', 'SOP-13 §3.5'],
  // Domain 3
  ['3.1', 3, 'Hold at least one formal ISSC meeting with documented, signed minutes', 'critical', 'OTH-02 ISSC ToR §3'],
  ['3.2', 3, 'Ensure ISSC agenda covers all ISO 27001 management review inputs', 'critical', 'OTH-02 ISSC ToR §4'],
  ['3.3', 3, 'Record and file ISSC outputs including decisions and improvement actions', 'critical', 'OTH-02 ISSC ToR §5'],
  ['3.4', 3, 'Have minutes signed by ISSC Chairperson (Head of ICT)', 'high', 'OTH-02 ISSC ToR §7'],
  // Domain 4
  ['4.1', 4, 'Conduct at least one full ISMS internal audit before certification', 'critical', 'OTH-02 IS Roles §4'],
  ['4.2', 4, 'Ensure ISMSA is independent and not involved in implementing controls', 'critical', 'OTH-02 IS Roles §4'],
  ['4.3', 4, 'Document all internal audit findings, nonconformities, and observations', 'critical', 'SOP-05 §1.2'],
  ['4.4', 4, 'Issue corrective actions for all nonconformities found in the internal audit', 'critical', 'SOP-05 §1.2'],
  ['4.5', 4, 'Verify corrective actions are closed or in progress with evidence within 30 days', 'high', 'SOP-05 §1.3.1'],
  // Domain 5
  ['5.1', 5, 'Ensure all employees have signed the AUP and confidentiality/NDA agreements', 'critical', 'OTH-02 IS Roles §6; POL-01 §3.6'],
  ['5.2', 5, 'Deliver mandatory IS awareness training to all staff', 'critical', 'POL-01 §3.3'],
  ['5.3', 5, 'Confirm employment contracts contain information security obligations', 'high', 'POL-01 §3.2'],
  ['5.4', 5, 'Verify background checks performed on all staff per screening policy', 'high', 'POL-01 §3.1'],
  ['5.5', 5, 'Confirm role-based IS training delivered to all privileged access users', 'high', 'POL-01 §3.15'],
  ['5.6', 5, 'Confirm formal disciplinary procedure for IS violations is documented', 'medium', 'POL-01 §3.4'],
  // Domain 6
  ['6.1', 6, 'Confirm user access provisioning follows least-privilege process with documented approvals', 'critical', 'SOP-04 §7.4'],
  ['6.2', 6, 'Conduct periodic access review and document results', 'critical', 'SOP-04'],
  ['6.3', 6, 'Ensure privileged account usage is logged and reviewed by IS Officer', 'critical', 'POL-01 §3.15.3'],
  ['6.4', 6, 'Verify password policy is configured on all systems per SOP-08', 'high', 'SOP-04 §8'],
  ['6.5', 6, 'Confirm all third-party access accounts have defined expiry dates', 'high', 'SOP-04 §6.1'],
  ['6.6', 6, 'Document audit access request process and confirm post-audit sanitisation is recorded', 'medium', 'SOP-04 §7'],
  // Domain 7
  ['7.1', 7, 'Verify backup schedule is in place and backups completing successfully', 'critical', 'SOP-10 §3.3'],
  ['7.2', 7, 'Confirm off-site backup copies exist with secure transport and courier log', 'critical', 'SOP-10 §4.7–4.9'],
  ['7.3', 7, 'Confirm critical backup data is encrypted with strong encryption algorithms', 'critical', 'SOP-10 §4.5'],
  ['7.4', 7, 'Conduct a restoration test and document results', 'critical', 'SOP-10 §5.1'],
  ['7.5', 7, 'Complete at least one DR drill and file a post-drill report with BCM Steering Committee', 'critical', 'OTH-04 §3'],
  ['7.6', 7, 'Validate that RTO and RPO objectives are met and recorded during the drill', 'high', 'OTH-04 §4'],
  ['7.7', 7, 'Confirm Recovery Strategy Document is current with all service provider contacts populated', 'high', 'OTH-01'],
  ['7.8', 7, 'Confirm Call Tree has been tested and all contact information is up to date', 'high', 'SOP-02'],
  // Domain 8
  ['8.1', 8, 'Confirm quarterly patch status review has been conducted and documented by IS Officer', 'critical', 'SOP-07 §2.8.1'],
  ['8.2', 8, 'Document all patches not deployed with justification and Head of IT approval', 'high', 'SOP-07 §2.7.4'],
  ['8.3', 8, 'Confirm system hardening baselines applied to all servers and network devices', 'high', 'SOP-07 §3.1–3.2'],
  ['8.4', 8, 'Verify change management procedure followed for all recent changes', 'high', 'SOP-14'],
  // Domain 9
  ['9.1', 9, 'Confirm vital records inventory is complete and all records correctly classified', 'critical', 'SOP-03 §2'],
  ['9.2', 9, 'Verify inventory includes risk assessments, audit logs, licences, policies, and system configs', 'high', 'SOP-03 §1'],
  ['9.3', 9, 'Confirm access logs and authentication records are retained and accessible', 'high', 'SOP-03 §1.9'],
  // Domain 10
  ['10.1', 10, 'Confirm incident reporting procedure is documented and communicated to all staff', 'critical', 'POL-01 §3.8'],
  ['10.2', 10, 'Verify an incident log exists with at least one documented incident or near-miss', 'high', 'SOP-03 §1.3'],
  ['10.3', 10, 'Confirm IS Officer maintains a centralised corrective/preventive action register', 'high', 'SOP-05 §1.2.4'],
  ['10.4', 10, 'Confirm bi-annual trend review of corrective actions is completed and documented', 'medium', 'SOP-05 §1.1.3'],
];

function seed() {
  const domCount = db.prepare('SELECT COUNT(*) AS c FROM domains').get().c;
  if (domCount === 0) {
    const ins = db.prepare('INSERT INTO domains (id, name, description, sort_order) VALUES (?, ?, ?, ?)');
    DOMAINS.forEach(([id, name, desc]) => ins.run(id, name, desc, id));
  }
  const taskCount = db.prepare('SELECT COUNT(*) AS c FROM tasks').get().c;
  if (taskCount === 0) {
    const ins = db.prepare(`INSERT INTO tasks (task_ref, domain_id, title, priority, sop_reference)
                            VALUES (?, ?, ?, ?, ?)`);
    const tx = db.transaction(() => TASKS.forEach(r => ins.run(...r)));
    tx();
  }
  const userCount = db.prepare('SELECT COUNT(*) AS c FROM users').get().c;
  if (userCount === 0) {
    const hash = bcrypt.hashSync('ChangeMe#2026', 10);
    const insU = db.prepare(`INSERT INTO users (name, email, password_hash, role, must_change_pw)
                             VALUES (?, ?, ?, ?, ?)`);
    insU.run('IS Officer (Admin)', 'admin@macl.local', hash, 'admin', 1);
    insU.run('ISMSA Auditor', 'auditor@macl.local', hash, 'auditor', 1);
    insU.run('Task Owner (Demo)', 'owner@macl.local', hash, 'owner', 1);
    insU.run('ISSC Viewer', 'viewer@macl.local', hash, 'viewer', 1);
  }
  const advCount = db.prepare("SELECT COUNT(*) AS c FROM sop_advisories WHERE advisory_key='sop11_sop13'").get().c;
  if (advCount === 0) {
    db.prepare("INSERT INTO sop_advisories (advisory_key, note) VALUES ('sop11_sop13', 'SOP-11 vs SOP-13 risk assessment conflict — awaiting IS Officer acknowledgement')").run();
  }
  const riskCount = db.prepare('SELECT COUNT(*) AS c FROM risks').get().c;
  if (riskCount === 0) {
    const ir = db.prepare(`INSERT INTO risks (risk_ref_id, description, residual_level, residual_score, treatment_action, status)
                           VALUES (?, ?, ?, ?, ?, 'open')`);
    ir.run('R-001', 'Dual live SOPs for risk assessment (SOP-11 and SOP-13) may cause auditor nonconformity', 'high', 15, 'Formally retire one SOP; communicate operative version to audit team');
    ir.run('R-002', 'Untested DR drill may cause RTO/RPO miss during real incident', 'moderate', 9, 'Schedule and execute DR drill; file post-drill report with BCM Steering Committee');
    ir.run('R-003', 'Privileged account activity not reviewed on documented cadence', 'high', 12, 'Implement monthly privileged access review by IS Officer');
  }
}

if (require.main === module) {
  seed();
  console.log('Seed complete.');
}
module.exports = { seed };
