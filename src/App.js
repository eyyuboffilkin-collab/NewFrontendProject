import React, { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [studentNumber, setStudentNumber] = useState("");
  const [students, setStudents] = useState([]);

  useEffect(() => {
    fetch("http://localhost:8080/students")
      .then(res => res.json())
      .then(data => setStudents(data));
  }, []);

  const addStudent = async () => {
    if (!firstName || !lastName || !studentNumber) {
      alert("Bütün sahələri doldur!");
      return;
    }
    try {
      const response = await fetch("http://localhost:8080/students/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ firstName, lastName, studentNumber }),
      });
      const data = await response.json();
      setStudents([...students, data]);
      setFirstName(""); setLastName(""); setStudentNumber("");
    } catch (error) {
      console.error(error);
      alert("Xəta baş verdi!");
    }
  };

  return (
    <div className="portal">
      <div className="sidebar">
        <h2>Portal</h2>
        <a href="#">Dashboard</a>
        <a href="#">Students</a>
        <a href="#">Settings</a>
      </div>

      <div className="main">
        <div className="header">
          <h1>Welcome, Ilkin</h1>
          <button>Profile</button>
        </div>

        <div className="stats-card">
          <h3>Total Students</h3>
          <p>{students.length}</p>
        </div>

        <div className="form-card">
          <input
            placeholder="First Name"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
          />
          <input
            placeholder="Last Name"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
          />
          <input
            placeholder="Student Number"
            value={studentNumber}
            onChange={(e) => setStudentNumber(e.target.value)}
          />
          <button onClick={addStudent}>Add Student</button>
        </div>

        <div className="student-list">
          {students.map((s) => (
            <div key={s.id} className="student-card">
              <div className="name">{s.firstName} {s.lastName}</div>
              <div className="number">{s.studentNumber}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default App;