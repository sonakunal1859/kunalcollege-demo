import { NavLink, Route, Routes } from 'react-router-dom';
import Home from './pages/Home.jsx';
import Courses from './pages/Courses.jsx';
import Admission from './pages/Admission.jsx';
import Contact from './pages/Contact.jsx';
import Admin from './pages/Admin.jsx';

export default function App() {
  return (
    <>
      <header className="navbar">
        <div className="container nav-inner">
          <NavLink to="/" className="brand">Kunal College</NavLink>
          <nav>
            <NavLink to="/" end>Home</NavLink>
            <NavLink to="/courses">Courses</NavLink>
            <NavLink to="/admission">Admission</NavLink>
            <NavLink to="/contact">Contact</NavLink>
            <NavLink to="/admin">Admin</NavLink>
          </nav>
        </div>
      </header>
      <main className="container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/admission" element={<Admission />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="*" element={<h2>Page not found</h2>} />
        </Routes>
      </main>
      <footer className="footer">© {new Date().getFullYear()} Kunal College. All rights reserved.</footer>
    </>
  );
}
