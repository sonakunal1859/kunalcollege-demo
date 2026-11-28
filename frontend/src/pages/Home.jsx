import { Link } from 'react-router-dom';

const features = [
  ['Experienced Faculty', 'Learn from qualified and dedicated teachers.'],
  ['Modern Labs', 'Computer labs, library and smart classrooms.'],
  ['Placements', 'Training and placement support with top companies.'],
];

export default function Home() {
  return (
    <>
      <section className="hero">
        <h1>Welcome to Kunal College</h1>
        <p>Quality education for a brighter future. Admissions open for 2026–27.</p>
        <div className="hero-actions">
          <Link to="/admission" className="btn">Apply Now</Link>
          <Link to="/courses" className="btn btn-outline">View Courses</Link>
        </div>
      </section>
      <section className="grid">
        {features.map(([title, text]) => (
          <div key={title} className="card">
            <h3>{title}</h3>
            <p>{text}</p>
          </div>
        ))}
      </section>
    </>
  );
}
