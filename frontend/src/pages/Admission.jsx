import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import Alert from '../components/Alert.jsx';

export default function Admission() {
  const [params] = useSearchParams();
  const empty = { name: '', email: '', phone: '', course_id: params.get('course') || '', message: '' };
  const [form, setForm] = useState(empty);
  const [courses, setCourses] = useState([]);
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api('/courses').then(setCourses).catch((e) => setStatus({ type: 'error', text: e.message }));
  }, []);

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api('/admissions', { method: 'POST', body: { ...form, course_id: Number(form.course_id) } });
      setStatus({ type: 'success', text: `${res.message} (Application ID: ${res.id})` });
      setForm({ ...empty, course_id: '' });
    } catch (err) {
      setStatus({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="form-wrap">
      <h2>Admission Form</h2>
      <Alert status={status} />
      <form onSubmit={submit} className="form">
        <input name="name" placeholder="Full name" value={form.name} onChange={update} required />
        <input name="email" type="email" placeholder="Email" value={form.email} onChange={update} required />
        <input name="phone" placeholder="Phone (10 digits)" pattern="\d{10}" value={form.phone} onChange={update} required />
        <select name="course_id" value={form.course_id} onChange={update} required>
          <option value="">Select course</option>
          {courses.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <textarea name="message" placeholder="Message (optional)" value={form.message} onChange={update} />
        <button className="btn" disabled={loading}>{loading ? 'Submitting...' : 'Submit Application'}</button>
      </form>
    </div>
  );
}
