const { db } = require('./db');

const PRIORITY_WEIGHT = { critical: 3, high: 2, medium: 1 };

function readiness() {
  const rows = db.prepare("SELECT priority, status FROM tasks WHERE archived=0").all();
  let totalW = 0, doneW = 0;
  let crit = { total: 0, done: 0 }, high = { total: 0, done: 0 }, med = { total: 0, done: 0 };
  rows.forEach(r => {
    const w = PRIORITY_WEIGHT[r.priority];
    totalW += w;
    if (r.status === 'complete') doneW += w;
    const b = r.priority === 'critical' ? crit : r.priority === 'high' ? high : med;
    b.total++;
    if (r.status === 'complete') b.done++;
  });
  return {
    percent: totalW ? Math.round((doneW / totalW) * 100) : 0,
    totalTasks: rows.length,
    completedTasks: rows.filter(r => r.status === 'complete').length,
    critical: crit, high, medium: med,
  };
}

function domainProgress() {
  return db.prepare(`
    SELECT d.id, d.name, d.sort_order,
      COUNT(t.id) AS total,
      SUM(CASE WHEN t.status='complete' THEN 1 ELSE 0 END) AS done
    FROM domains d LEFT JOIN tasks t ON t.domain_id=d.id AND t.archived=0
    GROUP BY d.id ORDER BY d.sort_order
  `).all().map(d => ({
    ...d,
    percent: d.total ? Math.round((d.done / d.total) * 100) : 0
  }));
}

function overdueTasks() {
  const today = new Date().toISOString().slice(0, 10);
  return db.prepare(`SELECT t.*, u.name AS owner_name, d.name AS domain_name
                     FROM tasks t LEFT JOIN users u ON u.id=t.owner_id
                     LEFT JOIN domains d ON d.id=t.domain_id
                     WHERE t.archived=0 AND t.status != 'complete'
                       AND t.due_date IS NOT NULL AND t.due_date < ?
                     ORDER BY t.due_date`).all(today);
}

function upcomingTasks(days = 7) {
  const today = new Date();
  const limit = new Date(today.getTime() + days * 86400000);
  return db.prepare(`SELECT t.*, u.name AS owner_name, d.name AS domain_name
                     FROM tasks t LEFT JOIN users u ON u.id=t.owner_id
                     LEFT JOIN domains d ON d.id=t.domain_id
                     WHERE t.archived=0 AND t.status != 'complete'
                       AND t.due_date IS NOT NULL
                       AND t.due_date >= ? AND t.due_date <= ?
                     ORDER BY t.due_date`)
    .all(today.toISOString().slice(0, 10), limit.toISOString().slice(0, 10));
}

function sopAdvisory() {
  return db.prepare("SELECT * FROM sop_advisories WHERE advisory_key='sop11_sop13'").get();
}

function priorityBadge(p) {
  return p === 'critical' ? '🔴 Critical' : p === 'high' ? '🟡 High' : '🟢 Medium';
}

function statusBadge(s) {
  return s === 'complete' ? 'Complete' : s === 'in_progress' ? 'In Progress' : 'Not Started';
}

function fmtDate(d) {
  if (!d) return '—';
  return d.length > 10 ? d.slice(0, 16).replace('T', ' ') : d;
}

module.exports = { readiness, domainProgress, overdueTasks, upcomingTasks, sopAdvisory, priorityBadge, statusBadge, fmtDate, PRIORITY_WEIGHT };
