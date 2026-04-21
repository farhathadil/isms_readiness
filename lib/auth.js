const jwt = require('jsonwebtoken');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { db, logAudit } = require('./db');

const SECRET_FILE = path.join(__dirname, '..', 'data', '.jwt_secret');
let SECRET;
if (fs.existsSync(SECRET_FILE)) {
  SECRET = fs.readFileSync(SECRET_FILE, 'utf8').trim();
} else {
  SECRET = crypto.randomBytes(48).toString('hex');
  fs.writeFileSync(SECRET_FILE, SECRET, { mode: 0o600 });
}

const SESSION_MS = 15 * 60 * 1000; // 15-min idle per SOP-04 §5.2.3

function issueToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role, name: user.name },
    SECRET,
    { expiresIn: '15m' }
  );
}

function verifyToken(token) {
  try { return jwt.verify(token, SECRET); } catch { return null; }
}

function currentUser(req) {
  const token = req.cookies?.auth;
  if (!token) return null;
  const data = verifyToken(token);
  if (!data) return null;
  const u = db.prepare('SELECT id, name, email, role, active, must_change_pw FROM users WHERE id = ?').get(data.id);
  if (!u || !u.active) return null;
  return u;
}

function requireAuth(roles) {
  const allow = roles ? (Array.isArray(roles) ? roles : [roles]) : null;
  return (req, res, next) => {
    const u = currentUser(req);
    if (!u) return res.redirect('/login');
    if (u.must_change_pw && req.path !== '/account/change-password' && req.method === 'GET') {
      return res.redirect('/account/change-password');
    }
    if (allow && !allow.includes(u.role)) {
      return res.status(403).send('Forbidden: role not permitted.');
    }
    req.user = u;
    // Slide cookie to refresh idle timer
    res.cookie('auth', issueToken(u), { httpOnly: true, sameSite: 'lax', maxAge: SESSION_MS });
    next();
  };
}

function requireApi(roles) {
  const allow = roles ? (Array.isArray(roles) ? roles : [roles]) : null;
  return (req, res, next) => {
    const u = currentUser(req);
    if (!u) return res.status(401).json({ error: 'unauthenticated' });
    if (allow && !allow.includes(u.role)) return res.status(403).json({ error: 'forbidden' });
    req.user = u;
    res.cookie('auth', issueToken(u), { httpOnly: true, sameSite: 'lax', maxAge: SESSION_MS });
    next();
  };
}

// Password policy (SOP-08 §2.1–2.6): >=12 chars, upper+lower+digit+special
function validatePassword(pw) {
  if (!pw || pw.length < 12) return 'Password must be at least 12 characters.';
  if (!/[A-Z]/.test(pw)) return 'Password must contain an uppercase letter.';
  if (!/[a-z]/.test(pw)) return 'Password must contain a lowercase letter.';
  if (!/[0-9]/.test(pw)) return 'Password must contain a digit.';
  if (!/[^A-Za-z0-9]/.test(pw)) return 'Password must contain a special character.';
  return null;
}

module.exports = { issueToken, verifyToken, currentUser, requireAuth, requireApi, validatePassword, SESSION_MS };
