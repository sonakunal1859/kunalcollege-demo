import { useState } from 'react';
import { api } from '../api.js';
import Alert from '../components/Alert.jsx';

const empty = { name: '', email: '', subject: '', message: '' };

export default function Contact() {
  const [form, setForm] = useState(empty);
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api('/contact', { method: 'POST', body: form });
      setStatus({ type: 'success', text: res.message });
      setForm(empty);
    } catch (err) {
      setStatus({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="form-wrap">
      <h2>Contact Us</h2>
      <p>Kunal College, Main Road · +91 98765 43210 · info@kunalcollege.edu</p>
      <Alert status={status} />
      <form onSubmit={submit} className="form">
        <input name="name" placeholder="Name" value={form.name} onChange={update} required />
        <input name="email" type="email" placeholder="Email" value={form.email} onChange={update} required />
        <input name="subject" placeholder="Subject" value={form.subject} onChange={update} required />
        <textarea name="message" placeholder="Message" value={form.message} onChange={update} required />
        <button className="btn" disabled={loading}>{loading ? 'Sending...' : 'Send Message'}</button>
      </form>
    </div>
  );
}
