import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';

export default function Courses() {
  const [courses, setCourses] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/courses').then(setCourses).catch((e) => setError(e.message));
  }, []);

  return (
    <>
      <h2>Our Courses</h2>
      {error && <div className="alert error">{error}</div>}
      <div className="grid">
        {courses.map((c) => (
          <div key={c.id} className="card">
            <h3>{c.name}</h3>
            <p>{c.description}</p>
            <p className="meta">{c.duration} · ₹{c.fees.toLocaleString('en-IN')}/year</p>
            <Link to={`/admission?course=${c.id}`} className="btn btn-sm">Apply</Link>
          </div>
        ))}
      </div>
    </>
  );
}
