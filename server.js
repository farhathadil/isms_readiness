// ISMS Audit Ready — main server
const express = require('express');
const cookieParser = require('cookie-parser');
const bcrypt = require('bcryptjs');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const { db, logAudit } = require('./lib/db');
const { seed } = require('./lib/seed');
const { requireAuth, requireApi, currentUser, issueToken, validatePassword, SESSION_MS } = require('./lib/auth');
const H = require('./lib/helpers');

seed();

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// Security headers (§8.2)
app.use((req, res, next) => {
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'same-origin');
  res.setHeader('Content-Security-Policy',
    "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; script-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'");
  if (req.secure) res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  next();
});

// Expose user and advisory to all views
app.use((req, res, next) => {
  res.locals.user = currentUser(req);
  res.locals.H = H;
  res.locals.advisory = H.sopAdvisory();
  res.locals.path = req.path;
  next();
});

// ---------- Upload handling ----------
const UPLOAD_DIR = path.join(__dirname, 'data', 'uploads');
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const taskId = req.params.id;
    const t = db.prepare('SELECT domain_id FROM tasks WHERE id=?').get(taskId);
    const dir = path.join(UPLOAD_DIR, `domain-${t?.domain_id || 'x'}`, `task-${taskId}`);
    fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const stamp = Date.now();
    const safe = file.originalname.replace(/[^\w.\-]+/g, '_');
    cb(null, `${stamp}_${safe}`);
  }
});
const ALLOWED_EXT = new Set(['.pdf', '.docx', '.xlsx', '.png', '.jpg', '.jpeg', '.msg']);
const upload = multer({
  storage,
  limits: { fileSize: 25 * 1024 * 1024 }, // 25MB
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_EXT.has(ext)) return cb(new Error('File type not permitted'));
    cb(null, true);
  }
});

// ---------- Public / Auth ----------
app.get('/', (req, res) => {
  if (currentUser(req)) return res.redirect('/dashboard');
  res.redirect('/login');
});

app.get('/login', (req, res) => {
  if (currentUser(req)) return res.redirect('/dashboard');
  res.render('login', { error: null });
});

app.post('/login', (req, res) => {
  const { email, password } = req.body;
  const u = db.prepare('SELECT * FROM users WHERE email=? AND active=1').get((email || '').toLowerCase().trim());
  if (!u || !bcrypt.compareSync(password || '', u.password_hash)) {
    logAudit(null, 'login_failed', 'user', null, `email=${email}`, req.ip);
    return res.render('login', { error: 'Invalid email or password.' });
  }
  db.prepare("UPDATE users SET last_login_at=datetime('now') WHERE id=?").run(u.id);
  logAudit(u, 'login', 'user', u.id, null, req.ip);
  res.cookie('auth', issueToken(u), { httpOnly: true, sameSite: 'lax', maxAge: SESSION_MS });
  res.redirect(u.must_change_pw ? '/account/change-password' : '/dashboard');
});

app.post('/logout', (req, res) => {
  const u = currentUser(req);
  if (u) logAudit(u, 'logout', 'user', u.id, null, req.ip);
  res.clearCookie('auth');
  res.redirect('/login');
});

// ---------- Account ----------
app.get('/account/change-password', requireAuth(), (req, res) => {
  res.render('change_password', { error: null, forced: !!req.user.must_change_pw });
});

app.post('/account/change-password', requireAuth(), (req, res) => {
  const { current, pw1, pw2 } = req.body;
  const u = db.prepare('SELECT * FROM users WHERE id=?').get(req.user.id);
  if (!req.user.must_change_pw && !bcrypt.compareSync(current || '', u.password_hash)) {
    return res.render('change_password', { error: 'Current password incorrect.', forced: false });
  }
  if (pw1 !== pw2) return res.render('change_password', { error: 'New passwords do not match.', forced: !!req.user.must_change_pw });
  const err = validatePassword(pw1);
  if (err) return res.render('change_password', { error: err, forced: !!req.user.must_change_pw });
  db.prepare('UPDATE users SET password_hash=?, must_change_pw=0 WHERE id=?')
    .run(bcrypt.hashSync(pw1, 10), req.user.id);
  logAudit(req.user, 'password_changed', 'user', req.user.id, null, req.ip);
  res.redirect('/dashboard');
});

app.get('/account/settings', requireAuth(), (req, res) => {
  const u = db.prepare('SELECT id, name, email, role, notify_email FROM users WHERE id=?').get(req.user.id);
  res.render('settings', { u, msg: null });
});

app.post('/account/settings', requireAuth(), (req, res) => {
  const on = req.body.notify_email ? 1 : 0;
  db.prepare('UPDATE users SET notify_email=? WHERE id=?').run(on, req.user.id);
  const u = db.prepare('SELECT id, name, email, role, notify_email FROM users WHERE id=?').get(req.user.id);
  res.render('settings', { u, msg: 'Preferences saved.' });
});

// ---------- SOP Advisory ----------
app.get('/advisory/sop', requireAuth('admin'), (req, res) => {
  res.render('advisory', { advisory: H.sopAdvisory() });
});

app.post('/advisory/sop', requireAuth('admin'), (req, res) => {
  if (!req.body.acknowledge) return res.redirect('/advisory/sop');
  db.prepare("UPDATE sop_advisories SET acknowledged_by=?, acknowledged_at=datetime('now'), note=? WHERE advisory_key='sop11_sop13'")
    .run(req.user.id, req.body.note || 'Acknowledged by IS Officer');
  logAudit(req.user, 'advisory_acknowledged', 'sop_advisory', 'sop11_sop13', req.body.note, req.ip);
  res.redirect('/dashboard');
});

// ---------- Dashboard ----------
app.get('/dashboard', requireAuth(), (req, res) => {
  const r = H.readiness();
  const dp = H.domainProgress();
  const over = H.overdueTasks();
  const up = H.upcomingTasks(7);
  const adv = H.sopAdvisory();
  const openCritical = db.prepare("SELECT COUNT(*) AS c FROM tasks WHERE archived=0 AND priority='critical' AND status != 'complete'").get().c;
  // First-login advisory modal for admin
  const showAdvisoryModal = req.user.role === 'admin' && !adv.acknowledged_by;
  res.render('dashboard', { r, dp, over, up, adv, openCritical, showAdvisoryModal });
});

// ---------- Task list ----------
app.get('/tasks', requireAuth(), (req, res) => {
  const { domain, priority, status, owner, q, sort } = req.query;
  const where = ['t.archived=0'];
  const params = [];
  if (domain) { where.push('t.domain_id=?'); params.push(domain); }
  if (priority) { where.push('t.priority=?'); params.push(priority); }
  if (status === 'overdue') {
    where.push("t.status != 'complete' AND t.due_date IS NOT NULL AND t.due_date < date('now')");
  } else if (status) { where.push('t.status=?'); params.push(status); }
  if (owner) { where.push('t.owner_id=?'); params.push(owner); }
  if (q) {
    where.push('(t.title LIKE ? OR t.sop_reference LIKE ? OR t.task_ref LIKE ?)');
    const like = `%${q}%`; params.push(like, like, like);
  }
  // Owner role: only see own tasks unless filtered
  if (req.user.role === 'owner') { where.push('t.owner_id=?'); params.push(req.user.id); }

  let orderBy = 'd.sort_order, t.task_ref';
  if (sort === 'due') orderBy = "t.due_date IS NULL, t.due_date, t.task_ref";
  else if (sort === 'priority') orderBy = "CASE t.priority WHEN 'critical' THEN 1 WHEN 'high' THEN 2 ELSE 3 END, t.task_ref";
  else if (sort === 'updated') orderBy = 't.updated_at DESC';

  const rows = db.prepare(`SELECT t.*, u.name AS owner_name, d.name AS domain_name, d.sort_order,
    (SELECT COUNT(*) FROM evidence e WHERE e.task_id=t.id AND e.superseded_by IS NULL) AS evidence_count
    FROM tasks t LEFT JOIN users u ON u.id=t.owner_id JOIN domains d ON d.id=t.domain_id
    WHERE ${where.join(' AND ')} ORDER BY ${orderBy}`).all(...params);

  // Group by domain
  const grouped = {};
  rows.forEach(r => {
    (grouped[r.domain_id] ||= { id: r.domain_id, name: r.domain_name, sort: r.sort_order, tasks: [] }).tasks.push(r);
  });
  const domains = Object.values(grouped).sort((a, b) => a.sort - b.sort);

  const owners = db.prepare("SELECT id, name FROM users WHERE role IN ('owner','admin') AND active=1 ORDER BY name").all();
  const allDomains = db.prepare('SELECT id, name FROM domains ORDER BY sort_order').all();

  res.render('tasks', { domains, owners, allDomains, filters: { domain, priority, status, owner, q, sort } });
});

// ---------- Task detail ----------
app.get('/tasks/:id', requireAuth(), (req, res) => {
  const t = db.prepare(`SELECT t.*, u.name AS owner_name, u.email AS owner_email, d.name AS domain_name
                        FROM tasks t LEFT JOIN users u ON u.id=t.owner_id
                        JOIN domains d ON d.id=t.domain_id WHERE t.id=?`).get(req.params.id);
  if (!t) return res.status(404).send('Task not found');
  if (req.user.role === 'owner' && t.owner_id !== req.user.id) return res.status(403).send('Forbidden');
  if (req.user.role === 'viewer') return res.redirect('/dashboard');

  const evidence = db.prepare(`SELECT e.*, u.name AS uploader_name, u.role AS uploader_role
                               FROM evidence e LEFT JOIN users u ON u.id=e.uploaded_by
                               WHERE e.task_id=? ORDER BY e.uploaded_at DESC`).all(t.id);
  const activity = db.prepare(`SELECT a.*, u.name AS user_name FROM task_activity a
                               LEFT JOIN users u ON u.id=a.user_id WHERE a.task_id=? ORDER BY a.created_at DESC`).all(t.id);
  const comments = db.prepare(`SELECT c.*, u.name AS user_name FROM comments c
                               LEFT JOIN users u ON u.id=c.user_id WHERE c.task_id=? ORDER BY c.created_at`).all(t.id);
  const owners = db.prepare("SELECT id, name FROM users WHERE role IN ('owner','admin') AND active=1 ORDER BY name").all();
  const adv = H.sopAdvisory();
  const domain2Locked = t.domain_id === 2 && !adv.acknowledged_by;

  res.render('task_detail', { t, evidence, activity, comments, owners, domain2Locked });
});

// ---------- Task actions ----------
function recordActivity(taskId, userId, action, detail) {
  db.prepare('INSERT INTO task_activity (task_id, user_id, action, detail) VALUES (?, ?, ?, ?)')
    .run(taskId, userId || null, action, detail || null);
  db.prepare("UPDATE tasks SET updated_at=datetime('now') WHERE id=?").run(taskId);
}

function canEditTask(user, task) {
  if (user.role === 'admin') return true;
  if (user.role === 'owner' && task.owner_id === user.id) return true;
  return false;
}

app.post('/tasks/:id/status', requireAuth(['admin', 'owner']), (req, res) => {
  const t = db.prepare('SELECT * FROM tasks WHERE id=?').get(req.params.id);
  if (!t) return res.status(404).send('Not found');
  if (!canEditTask(req.user, t)) return res.status(403).send('Forbidden');
  const adv = H.sopAdvisory();
  if (t.domain_id === 2 && !adv.acknowledged_by) {
    return res.status(403).send('Domain 2 tasks are locked until the SOP-11/SOP-13 advisory is acknowledged by the IS Officer.');
  }
  const newStatus = req.body.status;
  if (!['not_started', 'in_progress', 'complete'].includes(newStatus)) return res.status(400).send('bad status');
  if (newStatus === 'complete') {
    const evCount = db.prepare("SELECT COUNT(*) AS c FROM evidence WHERE task_id=? AND (file_path IS NOT NULL OR attestation_text IS NOT NULL)").get(t.id).c;
    if (evCount === 0) return res.status(400).send('Cannot mark complete: at least one evidence file or attestation is required.');
  }
  db.prepare('UPDATE tasks SET status=? WHERE id=?').run(newStatus, t.id);
  recordActivity(t.id, req.user.id, 'status_change', `${t.status} → ${newStatus}`);
  logAudit(req.user, 'task_status_change', 'task', t.id, `${t.status} → ${newStatus}`, req.ip);
  res.redirect(`/tasks/${t.id}`);
});

app.post('/tasks/:id/assign', requireAuth('admin'), (req, res) => {
  const t = db.prepare('SELECT * FROM tasks WHERE id=?').get(req.params.id);
  if (!t) return res.status(404).send('Not found');
  const newOwner = req.body.owner_id ? Number(req.body.owner_id) : null;
  const newDue = req.body.due_date || null;
  const newPriority = req.body.priority || t.priority;
  db.prepare('UPDATE tasks SET owner_id=?, due_date=?, priority=? WHERE id=?')
    .run(newOwner, newDue, newPriority, t.id);
  recordActivity(t.id, req.user.id, 'assigned', `owner=${newOwner}, due=${newDue}, priority=${newPriority}`);
  logAudit(req.user, 'task_assigned', 'task', t.id, `owner=${newOwner}`, req.ip);
  res.redirect(`/tasks/${t.id}`);
});

app.post('/tasks/:id/comment', requireAuth(['admin', 'owner', 'auditor']), (req, res) => {
  const body = (req.body.body || '').trim();
  if (!body) return res.redirect(`/tasks/${req.params.id}`);
  db.prepare('INSERT INTO comments (task_id, user_id, body) VALUES (?, ?, ?)').run(req.params.id, req.user.id, body);
  recordActivity(req.params.id, req.user.id, 'comment', body.slice(0, 200));
  logAudit(req.user, 'comment', 'task', req.params.id, null, req.ip);
  res.redirect(`/tasks/${req.params.id}`);
});

// Evidence upload
app.post('/tasks/:id/evidence', requireAuth(['admin', 'owner']), (req, res, next) => {
  upload.single('file')(req, res, (err) => {
    if (err) return res.status(400).send(`Upload error: ${err.message}`);
    next();
  });
}, (req, res) => {
  const t = db.prepare('SELECT * FROM tasks WHERE id=?').get(req.params.id);
  if (!t) return res.status(404).send('Not found');
  if (!canEditTask(req.user, t)) return res.status(403).send('Forbidden');
  const adv = H.sopAdvisory();
  if (t.domain_id === 2 && !adv.acknowledged_by) return res.status(403).send('Domain 2 locked pending SOP advisory acknowledgement.');

  const classification = req.body.classification || 'internal';
  const description = req.body.description || null;
  const attestation = (req.body.attestation || '').trim() || null;

  if (!req.file && !attestation) return res.status(400).send('Either a file or an attestation statement is required.');

  let file_path = null, file_name = null, file_size = null, file_hash = null;
  if (req.file) {
    file_path = path.relative(path.join(__dirname, 'data'), req.file.path);
    file_name = req.file.originalname;
    file_size = req.file.size;
    const buf = fs.readFileSync(req.file.path);
    file_hash = crypto.createHash('sha256').update(buf).digest('hex');
  }
  const info = db.prepare(`INSERT INTO evidence (task_id, file_name, file_path, file_hash_sha256, file_size, classification, description, attestation_text, uploaded_by)
                           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`)
    .run(t.id, file_name, file_path, file_hash, file_size, classification, description, attestation, req.user.id);
  if (t.status === 'not_started') db.prepare("UPDATE tasks SET status='in_progress' WHERE id=?").run(t.id);
  recordActivity(t.id, req.user.id, 'evidence_added',
    attestation ? `Attestation added` : `File: ${file_name} (${file_size} bytes, sha256:${file_hash.slice(0, 12)}…)`);
  logAudit(req.user, 'evidence_uploaded', 'evidence', info.lastInsertRowid, `task=${t.id} classification=${classification}`, req.ip);
  res.redirect(`/tasks/${t.id}`);
});

app.get('/evidence/:id/download', requireAuth(['admin', 'owner', 'auditor']), (req, res) => {
  const e = db.prepare('SELECT e.*, t.owner_id AS task_owner_id FROM evidence e JOIN tasks t ON t.id=e.task_id WHERE e.id=?').get(req.params.id);
  if (!e || !e.file_path) return res.status(404).send('Not found');
  if (req.user.role === 'owner' && e.task_owner_id !== req.user.id) return res.status(403).send('Forbidden');
  const abs = path.join(__dirname, 'data', e.file_path);
  if (!fs.existsSync(abs)) return res.status(404).send('File missing');
  logAudit(req.user, 'evidence_download', 'evidence', e.id, null, req.ip);
  res.download(abs, e.file_name);
});

// ---------- Risk Register ----------
app.get('/risks', requireAuth(), (req, res) => {
  const rows = db.prepare(`SELECT r.*, u.name AS owner_name FROM risks r LEFT JOIN users u ON u.id=r.owner_id ORDER BY
    CASE r.residual_level WHEN 'very_high' THEN 1 WHEN 'high' THEN 2 WHEN 'moderate' THEN 3 WHEN 'low' THEN 4 ELSE 5 END`).all();
  res.render('risks', { rows });
});

app.post('/risks', requireAuth('admin'), (req, res) => {
  const { risk_ref_id, description, residual_level, residual_score, treatment_action, owner_id } = req.body;
  db.prepare(`INSERT INTO risks (risk_ref_id, description, residual_level, residual_score, treatment_action, owner_id)
              VALUES (?, ?, ?, ?, ?, ?)`)
    .run(risk_ref_id, description, residual_level, residual_score ? Number(residual_score) : null, treatment_action || null, owner_id ? Number(owner_id) : null);
  logAudit(req.user, 'risk_created', 'risk', risk_ref_id, null, req.ip);
  res.redirect('/risks');
});

// ---------- User Management ----------
app.get('/users', requireAuth('admin'), (req, res) => {
  const users = db.prepare('SELECT id, name, email, role, active, last_login_at, created_at FROM users ORDER BY name').all();
  res.render('users', { users, error: null, msg: null });
});

app.post('/users', requireAuth('admin'), (req, res) => {
  const { name, email, role } = req.body;
  if (!['admin', 'auditor', 'owner', 'viewer'].includes(role)) return res.status(400).send('bad role');
  try {
    const tempPw = 'Temp#' + crypto.randomBytes(6).toString('base64').replace(/[^A-Za-z0-9]/g, 'X') + '1!';
    const hash = bcrypt.hashSync(tempPw, 10);
    const info = db.prepare('INSERT INTO users (name, email, password_hash, role, must_change_pw) VALUES (?, ?, ?, ?, 1)')
      .run(name, email.toLowerCase().trim(), hash, role);
    logAudit(req.user, 'user_created', 'user', info.lastInsertRowid, `email=${email} role=${role}`, req.ip);
    const users = db.prepare('SELECT id, name, email, role, active, last_login_at, created_at FROM users ORDER BY name').all();
    res.render('users', { users, error: null, msg: `User created. Temporary password: ${tempPw} (share securely; must change on first login).` });
  } catch (e) {
    const users = db.prepare('SELECT id, name, email, role, active, last_login_at, created_at FROM users ORDER BY name').all();
    res.render('users', { users, error: e.message, msg: null });
  }
});

app.post('/users/:id/toggle', requireAuth('admin'), (req, res) => {
  const u = db.prepare('SELECT * FROM users WHERE id=?').get(req.params.id);
  if (!u) return res.status(404).send('Not found');
  const newActive = u.active ? 0 : 1;
  db.prepare('UPDATE users SET active=? WHERE id=?').run(newActive, u.id);
  logAudit(req.user, newActive ? 'user_activated' : 'user_deactivated', 'user', u.id, null, req.ip);
  res.redirect('/users');
});

// ---------- Audit log ----------
app.get('/audit', requireAuth(['admin', 'auditor']), (req, res) => {
  const { from, to, user, action } = req.query;
  const where = []; const params = [];
  if (from) { where.push('timestamp >= ?'); params.push(from); }
  if (to) { where.push('timestamp <= ?'); params.push(to + ' 23:59:59'); }
  if (user) { where.push('user_email LIKE ?'); params.push(`%${user}%`); }
  if (action) { where.push('action_type=?'); params.push(action); }
  const page = Math.max(1, Number(req.query.page) || 1);
  const pageSize = 100;
  const total = db.prepare(`SELECT COUNT(*) AS c FROM audit_log ${where.length ? 'WHERE ' + where.join(' AND ') : ''}`).get(...params).c;
  const rows = db.prepare(`SELECT * FROM audit_log ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
                           ORDER BY id DESC LIMIT ? OFFSET ?`).all(...params, pageSize, (page - 1) * pageSize);
  res.render('audit', { rows, total, page, pageSize, filters: { from, to, user, action } });
});

app.get('/audit.csv', requireAuth(['admin', 'auditor']), (req, res) => {
  const { from, to } = req.query;
  const where = []; const params = [];
  if (from) { where.push('timestamp >= ?'); params.push(from); }
  if (to) { where.push('timestamp <= ?'); params.push(to + ' 23:59:59'); }
  const rows = db.prepare(`SELECT * FROM audit_log ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY id`).all(...params);
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="audit_log.csv"');
  const esc = v => v == null ? '' : `"${String(v).replace(/"/g, '""')}"`;
  res.write('timestamp,user_email,user_role,action_type,entity_type,entity_id,detail,ip_address\n');
  rows.forEach(r => {
    res.write([r.timestamp, r.user_email, r.user_role, r.action_type, r.entity_type, r.entity_id, r.detail, r.ip_address].map(esc).join(',') + '\n');
  });
  logAudit(req.user, 'audit_export', 'audit_log', null, `rows=${rows.length}`, req.ip);
  res.end();
});

// ---------- Evidence Pack ----------
app.get('/evidence-pack', requireAuth(['admin', 'auditor']), (req, res) => {
  const tasks = db.prepare(`SELECT t.*, d.name AS domain_name, u.name AS owner_name
                            FROM tasks t JOIN domains d ON d.id=t.domain_id
                            LEFT JOIN users u ON u.id=t.owner_id WHERE t.archived=0
                            ORDER BY d.sort_order, t.task_ref`).all();
  const evByTask = {};
  db.prepare(`SELECT e.*, u.name AS uploader_name FROM evidence e LEFT JOIN users u ON u.id=e.uploaded_by
              WHERE e.superseded_by IS NULL`).all().forEach(e => {
    (evByTask[e.task_id] ||= []).push(e);
  });
  const readiness = H.readiness();
  const domains = H.domainProgress();
  const adv = H.sopAdvisory();
  const auditTail = db.prepare('SELECT * FROM audit_log ORDER BY id DESC LIMIT 200').all().reverse();
  logAudit(req.user, 'evidence_pack_generated', 'report', null, null, req.ip);
  res.render('evidence_pack', { tasks, evByTask, readiness, domains, adv, auditTail, now: new Date() });
});

// ---------- Error handler ----------
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).send('Internal error');
});

app.listen(PORT, () => {
  console.log(`ISMS Audit Ready listening on http://localhost:${PORT}`);
});
