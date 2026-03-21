import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { 
  faThLarge, faUserCircle, faBook, faCog, faPlus, 
  faSignOutAlt, faUsers, faTrash, faGraduationCap, faCheckCircle 
} from "@fortawesome/free-solid-svg-icons";
import "./App.css";

// Page transition variants
const pageVariants = {
  initial: { opacity: 0, x: 10 },
  animate: { opacity: 1, x: 0, transition: { duration: 0.3 } },
};

// --- COMPONENTS ---

const Dashboard = ({ 
  students, firstName, setFirstName, lastName, setLastName, 
  studentNumber, setStudentNumber, handleAddStudent, handleDeleteStudent 
}) => (
  <motion.div variants={pageVariants} initial="initial" animate="animate">
    <section className="stats-card">
      <div className="stats-icon"><FontAwesomeIcon icon={faUsers} /></div>
      <div className="stats-info">
        <h3>Total Enrolled</h3>
        <p>{students.length}</p>
      </div>
    </section>

    <form className="form-card" onSubmit={(e) => { e.preventDefault(); handleAddStudent(); }}>
      <input type="text" placeholder="First Name" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
      <input type="text" placeholder="Last Name" value={lastName} onChange={(e) => setLastName(e.target.value)} />
      <input type="text" placeholder="Student Number" value={studentNumber} onChange={(e) => setStudentNumber(e.target.value)} />
      <button type="submit" className="add-btn"><FontAwesomeIcon icon={faPlus} /> Add Student</button>
    </form>

    <section className="student-list-container">
        <h2>Recent Students</h2>
        <div className="student-list">
          <AnimatePresence mode="popLayout">
            {students.map((student) => (
              <motion.div 
                key={student.id} 
                className="student-card" 
                initial={{ opacity: 0, scale: 0.9 }} 
                animate={{ opacity: 1, scale: 1 }} 
                exit={{ opacity: 0, x: -50 }} 
                layout
              >
                <div className="card-main-info">
                    <div className="avatar">{student.firstName.charAt(0)}{student.lastName.charAt(0)}</div>
                    <div className="info">
                      <div className="name">{student.firstName} {student.lastName}</div>
                      <div className="number">ID: {student.id} | # {student.studentNumber}</div>
                    </div>
                </div>
                <button className="delete-action-btn" onClick={() => handleDeleteStudent(student.id)}>
                  <FontAwesomeIcon icon={faTrash} />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
    </section>
  </motion.div>
);

const Courses = () => {
  const courseList = [
    { id: 1, name: "Java Backend Development", students: 12, color: "#4f46e5" },
    { id: 2, name: "React Frontend Mastery", students: 8, color: "#06b6d4" },
    { id: 3, name: "Cybersecurity Essentials", students: 15, color: "#10b981" }
  ];
  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" className="courses-view">
      <div className="section-header"><h2><FontAwesomeIcon icon={faBook} /> Active Courses</h2></div>
      <div className="courses-grid">
        {courseList.map(c => (
          <div key={c.id} className="course-card">
            <div className="course-icon" style={{backgroundColor: `${c.color}20`, color: c.color}}><FontAwesomeIcon icon={faGraduationCap} /></div>
            <h3>{c.name}</h3>
            <p>{c.students} Students</p>
            <span className="status-tag">Active</span>
          </div>
        ))}
      </div>
    </motion.div>
  );
};

const AdminProfile = () => (
  <motion.div variants={pageVariants} initial="initial" animate="animate" className="profile-view">
    <div className="section-header"><h2><FontAwesomeIcon icon={faUserCircle} /> Profile</h2></div>
    <div className="profile-details-card">
        <div className="profile-header-main">
            <div className="large-avatar">IE</div>
            <div><h3>Ilkin Eyyubov</h3><p>Super Admin</p></div>
        </div>
        <div className="info-item"><span>Status:</span> <strong style={{color: '#10b981'}}><FontAwesomeIcon icon={faCheckCircle} /> Online</strong></div>
    </div>
  </motion.div>
);

const Settings = ({ darkMode, setDarkMode }) => (
  <motion.div variants={pageVariants} initial="initial" animate="animate" className="settings-view">
    <div className="section-header"><h2><FontAwesomeIcon icon={faCog} /> Settings</h2></div>
    <div className="settings-card">
        <div className="setting-item">
            <div className="setting-info"><h4>Dark Mode</h4><p>Enable dark mode to protect your eyes</p></div>
            <div className={`toggle-mock ${darkMode ? 'active' : ''}`} onClick={() => setDarkMode(!darkMode)}></div>
        </div>
        <button className="save-settings-btn">Save Settings</button>
    </div>
  </motion.div>
);

const SidebarLink = ({ to, icon, label }) => {
    const location = useLocation();
    const isActive = location.pathname === to;
    return <Link to={to} className={`sidebar-link ${isActive ? 'active' : ''}`}><FontAwesomeIcon icon={icon} className="link-icon" /> {label}</Link>;
};

// --- MAIN APP ---

function App() {
  const [darkMode, setDarkMode] = useState(localStorage.getItem("theme") === "dark");
  const [students, setStudents] = useState([]);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [studentNumber, setStudentNumber] = useState("");

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [darkMode]);

  // Data gətiriləndə avtomatik ID-yə görə sıralanması
  useEffect(() => {
    fetch("http://localhost:8080/students")
      .then(res => res.json())
      .then(data => {
        // ID-yə görə azalan sıra (Yenilər üstdə)
        const sorted = data.sort((a, b) => b.id - a.id);
        setStudents(sorted);
      })
      .catch(() => console.log("Backend offline"));
  }, []);

  const handleAddStudent = async () => {
    if (!firstName || !lastName || !studentNumber) return alert("Please fill in all fields!");
    const res = await fetch("http://localhost:8080/students/add", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ firstName, lastName, studentNumber }),
    });
    if (res.ok) {
      const data = await res.json();
      // Yeni tələbəni siyahının ən başına əlavə edirik
      setStudents(prev => [data, ...prev]);
      setFirstName(""); setLastName(""); setStudentNumber("");
    }
  };

  const handleDeleteStudent = async (id) => {
    if (window.confirm("Are you sure you want to delete this student?")) {
      const res = await fetch(`http://localhost:8080/students/delete/${id}`, { method: "DELETE" });
      if (res.ok) {
        // State-i filtrləyərək ID-yə görə silirik
        setStudents(prev => prev.filter(s => s.id !== id));
      }
    }
  };

  return (
    <Router>
      <div className="portal">
        <aside className="sidebar">
          <div>
            <h2>STUDENT HUB</h2>
            <nav className="sidebar-nav">
                <SidebarLink to="/" icon={faThLarge} label="Dashboard" />
                <SidebarLink to="/courses" icon={faBook} label="Courses" />
                <SidebarLink to="/profile" icon={faUserCircle} label="Profile" />
                <SidebarLink to="/settings" icon={faCog} label="Settings" />
            </nav>
          </div>
          <button className="logout-btn"><FontAwesomeIcon icon={faSignOutAlt} /> Logout</button>
        </aside>
        <main className="main">
          <header className="header">
            <div><h1>Welcome, Ilkin</h1><p>Student Management System</p></div>
            <Link to="/profile" className="profile-btn">Admin Portal</Link>
          </header>
          <AnimatePresence mode="wait">
              <Routes>
                <Route path="/" element={<Dashboard students={students} firstName={firstName} setFirstName={setFirstName} lastName={lastName} setLastName={setLastName} studentNumber={studentNumber} setStudentNumber={setStudentNumber} handleAddStudent={handleAddStudent} handleDeleteStudent={handleDeleteStudent} />} />
                <Route path="/courses" element={<Courses />} />
                <Route path="/profile" element={<AdminProfile />} />
                <Route path="/settings" element={<Settings darkMode={darkMode} setDarkMode={setDarkMode} />} />
              </Routes>
          </AnimatePresence>
        </main>
      </div>
    </Router>
  );
}

export default App;