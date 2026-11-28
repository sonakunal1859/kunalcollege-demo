import express from 'express';
import cors from 'cors';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import db from './db.js';

const PLACEHOLDER_SECRETS = ['', 'change-this-secret'];
const JWT_SECRET = PLACEHOLDER_SECRETS.includes(process.env.JWT_SECRET ?? '')
  ? crypto.randomBytes(32).toString('hex')
  : process.env.JWT_SECRET;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const app = express();
app.use(cors());
app.use(express.json());

function requireFields(body, fields) {
  const missing = fields.filter((f) => !String(body[f] ?? '').trim());
  return missing.length ? `Missing fields: ${missing.join(', ')}` : null;
}

function auth(req, res, next) {
  const token = req.headers.authorization?.replace(/^Bearer /, '');
  try {
    req.admin = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Unauthorized' });
  }
}

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.get('/api/courses', (req, res) => {
  res.json(db.prepare('SELECT * FROM courses ORDER BY id').all());
});

app.post('/api/admissions', (req, res) => {
  const { name, email, phone, course_id, message = '' } = req.body;
  const err = requireFields(req.body, ['name', 'email', 'phone', 'course_id']);
  if (err) return res.status(400).json({ error: err });
  if (!EMAIL_RE.test(email)) return res.status(400).json({ error: 'Invalid email' });
  if (!/^\d{10}$/.test(phone)) return res.status(400).json({ error: 'Phone must be 10 digits' });
  if (!db.prepare('SELECT 1 FROM courses WHERE id = ?').get(course_id)) {
    return res.status(400).json({ error: 'Invalid course' });
  }
  const info = db
    .prepare('INSERT INTO admissions (name, email, phone, course_id, message) VALUES (?, ?, ?, ?, ?)')
    .run(name.trim(), email.trim(), phone, course_id, message);
  res.status(201).json({ id: info.lastInsertRowid, message: 'Application submitted successfully' });
});

app.post('/api/contact', (req, res) => {
  const { name, email, subject, message } = req.body;
  const err = requireFields(req.body, ['name', 'email', 'subject', 'message']);
  if (err) return res.status(400).json({ error: err });
  if (!EMAIL_RE.test(email)) return res.status(400).json({ error: 'Invalid email' });
  const info = db
    .prepare('INSERT INTO messages (name, email, subject, message) VALUES (?, ?, ?, ?)')
    .run(name.trim(), email.trim(), subject.trim(), message.trim());
  res.status(201).json({ id: info.lastInsertRowid, message: 'Message sent successfully' });
});

app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;
  const admin = db.prepare('SELECT * FROM admins WHERE username = ?').get(username);
  if (!admin || !bcrypt.compareSync(password || '', admin.password_hash)) {
    return res.status(401).json({ error: 'Invalid username or password' });
  }
  const token = jwt.sign({ id: admin.id, username: admin.username }, JWT_SECRET, { expiresIn: '8h' });
  res.json({ token, username: admin.username });
});

app.get('/api/admin/admissions', auth, (req, res) => {
  res.json(
    db
      .prepare(
        `SELECT a.*, c.name AS course_name FROM admissions a
         JOIN courses c ON c.id = a.course_id ORDER BY a.id DESC`,
      )
      .all(),
  );
});

app.patch('/api/admin/admissions/:id', auth, (req, res) => {
  const { status } = req.body;
  if (!['pending', 'approved', 'rejected'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }
  const info = db.prepare('UPDATE admissions SET status = ? WHERE id = ?').run(status, req.params.id);
  if (!info.changes) return res.status(404).json({ error: 'Not found' });
  res.json({ message: 'Updated' });
});

app.get('/api/admin/messages', auth, (req, res) => {
  res.json(db.prepare('SELECT * FROM messages ORDER BY id DESC').all());
});

app.post('/api/admin/courses', auth, (req, res) => {
  const err = requireFields(req.body, ['name', 'duration', 'fees', 'description']);
  if (err) return res.status(400).json({ error: err });
  const { name, duration, fees, description } = req.body;
  if (!Number.isInteger(Number(fees)) || Number(fees) < 0) {
    return res.status(400).json({ error: 'Fees must be a non-negative whole number' });
  }
  const info = db
    .prepare('INSERT INTO courses (name, duration, fees, description) VALUES (?, ?, ?, ?)')
    .run(name, duration, Number(fees), description);
  res.status(201).json(db.prepare('SELECT * FROM courses WHERE id = ?').get(info.lastInsertRowid));
});

app.delete('/api/admin/courses/:id', auth, (req, res) => {
  if (db.prepare('SELECT 1 FROM admissions WHERE course_id = ?').get(req.params.id)) {
    return res.status(409).json({ error: 'Course has admissions and cannot be deleted' });
  }
  const info = db.prepare('DELETE FROM courses WHERE id = ?').run(req.params.id);
  if (!info.changes) return res.status(404).json({ error: 'Not found' });
  res.json({ message: 'Deleted' });
});

export default app;
