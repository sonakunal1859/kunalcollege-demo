import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';

const db = new Database(process.env.DB_FILE || 'college.db');
db.pragma('journal_mode = WAL');

const isNewDb = !db.prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'courses'").get();

db.exec(`
  CREATE TABLE IF NOT EXISTS courses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    duration TEXT NOT NULL,
    fees INTEGER NOT NULL,
    description TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS admissions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    course_id INTEGER NOT NULL REFERENCES courses(id),
    message TEXT,
    status TEXT NOT NULL DEFAULT 'pending',
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    subject TEXT NOT NULL,
    message TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS admins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL
  );
`);

if (isNewDb) {
  const insert = db.prepare('INSERT INTO courses (name, duration, fees, description) VALUES (?, ?, ?, ?)');
  [
    ['B.Sc Computer Science', '3 Years', 45000, 'Programming, data structures, databases and web development.'],
    ['BCA', '3 Years', 40000, 'Computer applications, software engineering and networking.'],
    ['B.Com', '3 Years', 30000, 'Accounting, finance, taxation and business law.'],
    ['BBA', '3 Years', 50000, 'Management, marketing, HR and entrepreneurship.'],
    ['B.A English', '3 Years', 25000, 'Literature, linguistics and communication skills.'],
    ['MCA', '2 Years', 70000, 'Advanced software development, cloud and AI.'],
  ].forEach((c) => insert.run(...c));
}

const adminUser = process.env.ADMIN_USERNAME || 'admin';
if (process.env.ADMIN_PASSWORD) {
  db.prepare(
    `INSERT INTO admins (username, password_hash) VALUES (?, ?)
     ON CONFLICT(username) DO UPDATE SET password_hash = excluded.password_hash`,
  ).run(adminUser, bcrypt.hashSync(process.env.ADMIN_PASSWORD, 10));
} else if (db.prepare('SELECT COUNT(*) AS c FROM admins').get().c === 0) {
  db.prepare('INSERT INTO admins (username, password_hash) VALUES (?, ?)').run(adminUser, bcrypt.hashSync('admin123', 10));
}

export default db;
