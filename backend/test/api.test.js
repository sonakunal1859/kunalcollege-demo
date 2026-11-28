import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

process.env.DB_FILE = 'test.db';
for (const f of ['test.db', 'test.db-wal', 'test.db-shm']) fs.rmSync(f, { force: true });
const { default: app } = await import('../src/app.js');

let server, base;
before(async () => {
  server = app.listen(0);
  await new Promise((r) => server.once('listening', r));
  base = `http://localhost:${server.address().port}/api`;
});
after(() => {
  server.close();
  for (const f of ['test.db', 'test.db-wal', 'test.db-shm']) fs.rmSync(f, { force: true });
});

const post = (url, body, token) =>
  fetch(base + url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: JSON.stringify(body),
  });

test('courses are seeded', async () => {
  const courses = await (await fetch(`${base}/courses`)).json();
  assert.ok(courses.length >= 6);
});

test('admission validation and submit', async () => {
  assert.equal((await post('/admissions', { name: 'A' })).status, 400);
  const res = await post('/admissions', { name: 'Ravi', email: 'r@x.com', phone: '9876543210', course_id: 1 });
  assert.equal(res.status, 201);
});

test('contact submit', async () => {
  const res = await post('/contact', { name: 'Ravi', email: 'r@x.com', subject: 'Hi', message: 'Hello' });
  assert.equal(res.status, 201);
});

test('admin routes require login', async () => {
  assert.equal((await fetch(`${base}/admin/admissions`)).status, 401);
  assert.equal((await post('/auth/login', { username: 'admin', password: 'bad' })).status, 401);
  const { token } = await (await post('/auth/login', { username: 'admin', password: 'admin123' })).json();
  const list = await (await fetch(`${base}/admin/admissions`, { headers: { Authorization: `Bearer ${token}` } })).json();
  assert.equal(list[0].name, 'Ravi');
  assert.equal(list[0].course_name, 'B.Sc Computer Science');
});

test('course fees must be non-negative', async () => {
  const { token } = await (await post('/auth/login', { username: 'admin', password: 'admin123' })).json();
  const res = await post('/admin/courses', { name: 'X', duration: '1 Year', fees: -5, description: 'd' }, token);
  assert.equal(res.status, 400);
});
