import { useCallback, useEffect, useState } from 'react';
import { api } from '../api.js';
import Alert from '../components/Alert.jsx';

export default function Admin() {
  const [token, setToken] = useState(() => localStorage.getItem('token') || '');
  return token ? (
    <Dashboard token={token} onLogout={() => { localStorage.removeItem('token'); setToken(''); }} />
  ) : (
    <Login onLogin={(t) => { localStorage.setItem('token', t); setToken(t); }} />
  );
}

function Login({ onLogin }) {
  const [form, setForm] = useState({ username: '', password: '' });
  const [status, setStatus] = useState(null);

  async function submit(e) {
    e.preventDefault();
    try {
      const { token } = await api('/auth/login', { method: 'POST', body: form });
      onLogin(token);
    } catch (err) {
      setStatus({ type: 'error', text: err.message });
    }
  }

  return (
    <div className="form-wrap">
      <h2>Admin Login</h2>
      <Alert status={status} />
      <form onSubmit={submit} className="form">
        <input placeholder="Username" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required />
        <input type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
        <button className="btn">Login</button>
      </form>
    </div>
  );
}

function Dashboard({ token, onLogout }) {
  const [tab, setTab] = useState('admissions');
  const [admissions, setAdmissions] = useState([]);
  const [messages, setMessages] = useState([]);
  const [courses, setCourses] = useState([]);
  const [course, setCourse] = useState({ name: '', duration: '', fees: '', description: '' });
  const [status, setStatus] = useState(null);

  const handleError = useCallback((err) => {
    if (err.message === 'Unauthorized') onLogout();
    else setStatus({ type: 'error', text: err.message });
  }, [onLogout]);

  const load = useCallback(() => {
    Promise.all([
      api('/admin/admissions', { token }),
      api('/admin/messages', { token }),
      api('/courses'),
    ])
      .then(([a, m, c]) => { setAdmissions(a); setMessages(m); setCourses(c); })
      .catch(handleError);
  }, [token, handleError]);

  useEffect(load, [load]);

  const setAdmissionStatus = (id, s) =>
    api(`/admin/admissions/${id}`, { method: 'PATCH', body: { status: s }, token }).then(load).catch(handleError);

  async function addCourse(e) {
    e.preventDefault();
    try {
      await api('/admin/courses', { method: 'POST', body: course, token });
      setCourse({ name: '', duration: '', fees: '', description: '' });
      setStatus({ type: 'success', text: 'Course added' });
      load();
    } catch (err) {
      handleError(err);
    }
  }

  const deleteCourse = (id) =>
    api(`/admin/courses/${id}`, { method: 'DELETE', token }).then(load).catch(handleError);

  return (
    <>
      <div className="dash-head">
        <h2>Admin Dashboard</h2>
        <button className="btn btn-outline btn-sm" onClick={onLogout}>Logout</button>
      </div>
      <div className="tabs">
        {[['admissions', `Admissions (${admissions.length})`], ['messages', `Messages (${messages.length})`], ['courses', `Courses (${courses.length})`]].map(([k, label]) => (
          <button key={k} className={tab === k ? 'active' : ''} onClick={() => setTab(k)}>{label}</button>
        ))}
      </div>
      <Alert status={status} />

      {tab === 'admissions' && (
        <table>
          <thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Phone</th><th>Course</th><th>Message</th><th>Date</th><th>Status</th></tr></thead>
          <tbody>
            {admissions.map((a) => (
              <tr key={a.id}>
                <td>{a.id}</td><td>{a.name}</td><td>{a.email}</td><td>{a.phone}</td><td>{a.course_name}</td><td>{a.message}</td><td>{a.created_at}</td>
                <td>
                  <select value={a.status} onChange={(e) => setAdmissionStatus(a.id, e.target.value)}>
                    <option value="pending">pending</option>
                    <option value="approved">approved</option>
                    <option value="rejected">rejected</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {tab === 'messages' && (
        <table>
          <thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Subject</th><th>Message</th><th>Date</th></tr></thead>
          <tbody>
            {messages.map((m) => (
              <tr key={m.id}><td>{m.id}</td><td>{m.name}</td><td>{m.email}</td><td>{m.subject}</td><td>{m.message}</td><td>{m.created_at}</td></tr>
            ))}
          </tbody>
        </table>
      )}

      {tab === 'courses' && (
        <>
          <form onSubmit={addCourse} className="form inline-form">
            <input placeholder="Course name" value={course.name} onChange={(e) => setCourse({ ...course, name: e.target.value })} required />
            <input placeholder="Duration" value={course.duration} onChange={(e) => setCourse({ ...course, duration: e.target.value })} required />
            <input type="number" placeholder="Fees" value={course.fees} onChange={(e) => setCourse({ ...course, fees: e.target.value })} required />
            <input placeholder="Description" value={course.description} onChange={(e) => setCourse({ ...course, description: e.target.value })} required />
            <button className="btn">Add Course</button>
          </form>
          <table>
            <thead><tr><th>ID</th><th>Name</th><th>Duration</th><th>Fees</th><th></th></tr></thead>
            <tbody>
              {courses.map((c) => (
                <tr key={c.id}>
                  <td>{c.id}</td><td>{c.name}</td><td>{c.duration}</td><td>₹{c.fees}</td>
                  <td><button className="btn btn-sm btn-danger" onClick={() => deleteCourse(c.id)}>Delete</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </>
  );
}
