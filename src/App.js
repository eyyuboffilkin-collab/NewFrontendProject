import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  BrowserRouter as Router,
  Routes, Route, Link, useLocation,
} from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faThLarge, faUserCircle, faBook, faCog, faPlus,
  faSignOutAlt, faUsers, faTrash, faCheckCircle,
  faPencil, faSearch, faTimes, faFileArrowUp,
  faCloudArrowUp, faUserGraduate, faChartBar,
  faGraduationCap,
} from "@fortawesome/free-solid-svg-icons";
import "./App.css";

const API = "http://localhost:8080/api";

const AVATAR_GRADIENTS = [
  ["#6366f1","#a78bfa"], ["#f43f5e","#fb7185"],
  ["#0ea5e9","#38bdf8"], ["#10b981","#34d399"],
  ["#f59e0b","#fbbf24"], ["#8b5cf6","#d946ef"],
];

const PAGE = {
  initial:  { opacity: 0, y: 12 },
  animate:  { opacity: 1, y: 0,  transition: { duration: 0.26, ease: [0.4,0,0.2,1] } },
  exit:     { opacity: 0, y: -8, transition: { duration: 0.16 } },
};

/* ── TOAST ── */
let _tid = 0;
const ICONS = { success:"✅", error:"❌", info:"ℹ️", warning:"⚠️" };

function ToastContainer({ toasts, remove }) {
  return (
    <div className="toast-wrap">
      <AnimatePresence>
        {toasts.map(t => (
          <motion.div key={t.id} className={`toast toast-${t.type}`}
            initial={{ opacity:0, x:40, scale:0.94 }}
            animate={{ opacity:1, x:0,  scale:1   }}
            exit   ={{ opacity:0, x:40, scale:0.94 }}
            transition={{ type:"spring", stiffness:320, damping:26 }}
          >
            <span className="toast-ico">{ICONS[t.type]}</span>
            <div className="toast-body">
              <div className="toast-title">{t.title}</div>
              {t.msg && <div className="toast-msg">{t.msg}</div>}
            </div>
            <button className="toast-x" onClick={() => remove(t.id)}>✕</button>
            <div className="toast-bar" />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

/* ── SKELETON ── */
function SkeletonCard() {
  return (
    <div className="student-card" style={{ pointerEvents:"none" }}>
      <div className="card-left">
        <div style={{
          width:42, height:42, borderRadius:12, flexShrink:0,
          background:"var(--bg4)",
          animation:"skeletonPulse 1.4s ease-in-out infinite",
        }} />
        <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
          <div style={{ width:140, height:13, borderRadius:6, background:"var(--bg4)", animation:"skeletonPulse 1.4s ease-in-out infinite" }} />
          <div style={{ width:90,  height:10, borderRadius:6, background:"var(--bg4)", animation:"skeletonPulse 1.4s ease-in-out infinite 0.2s" }} />
        </div>
      </div>
      <div style={{ display:"flex", gap:6 }}>
        {[0,1,2].map(i => (
          <div key={i} style={{ width:32, height:32, borderRadius:8, background:"var(--bg4)", animation:`skeletonPulse 1.4s ease-in-out infinite ${i*0.1}s` }} />
        ))}
      </div>
    </div>
  );
}

/* ── STUDENT DETAIL MODAL ── */
function StudentDetailModal({ student, onClose, idx }) {
  const [c1,c2] = AVATAR_GRADIENTS[idx % AVATAR_GRADIENTS.length];
  return (
    <div className="modal-overlay" onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <motion.div className="modal-card"
        initial={{ opacity:0, scale:0.88, y:20 }}
        animate={{ opacity:1, scale:1,    y:0  }}
        exit   ={{ opacity:0, scale:0.88, y:20 }}
        transition={{ type:"spring", stiffness:300, damping:24 }}
        style={{ maxWidth:420 }}
      >
        <div className="modal-head">
          <h3>Student Profile</h3>
          <button className="modal-x" onClick={onClose}>✕</button>
        </div>

        {/* Avatar + ad */}
        <div style={{ display:"flex", alignItems:"center", gap:16, padding:"4px 0 16px" }}>
          <div style={{
            width:64, height:64, borderRadius:16, flexShrink:0,
            background:`linear-gradient(135deg,${c1},${c2})`,
            boxShadow:`0 8px 24px ${c1}55`,
            display:"flex", alignItems:"center", justifyContent:"center",
            fontFamily:"Sora,sans-serif", fontSize:20, fontWeight:800, color:"#fff",
          }}>
            {student.firstName.charAt(0)}{student.lastName.charAt(0)}
          </div>
          <div>
            <div style={{ fontFamily:"Sora,sans-serif", fontSize:18, fontWeight:700, color:"var(--text)" }}>
              {student.firstName} {student.lastName}
            </div>
            <div style={{ fontSize:12, color:"var(--text3)", marginTop:3 }}>
              Student ID: #{student.studentNumber}
            </div>
          </div>
        </div>

        {/* Info cərgələri */}
        {[
          ["Database ID", `#${student.id}`],
          ["First Name",  student.firstName],
          ["Last Name",   student.lastName],
          ["Student No",  student.studentNumber],
        ].map(([k,v]) => (
          <div key={k} className="info-row">
            <span className="info-key">{k}</span>
            <span className="info-val">{v}</span>
          </div>
        ))}

        {/* Kurslar */}
        <div style={{ borderTop:"1px solid var(--border)", paddingTop:14, marginTop:4 }}>
          <div style={{ fontSize:12, fontWeight:600, color:"var(--text3)", textTransform:"uppercase", letterSpacing:".8px", marginBottom:10 }}>
            Enrolled Courses
          </div>
          {student.courses && student.courses.length > 0 ? (
            <div style={{ display:"flex", flexWrap:"wrap", gap:8 }}>
              {student.courses.map(c => (
                <span key={c.id} style={{
                  fontSize:12, fontWeight:600,
                  padding:"5px 12px", borderRadius:100,
                  background:"rgba(99,102,241,.15)",
                  border:"1px solid rgba(99,102,241,.25)",
                  color:"var(--p)",
                }}>{c.name}</span>
              ))}
            </div>
          ) : (
            <p style={{ fontSize:13, color:"var(--text3)" }}>Not enrolled in any course yet.</p>
          )}
        </div>

        <div className="modal-actions">
          <button className="btn-sec" onClick={onClose}>Close</button>
        </div>
      </motion.div>
    </div>
  );
}

/* ── EDIT MODAL ── */
function EditModal({ student, onClose, onSave }) {
  const [f, setF] = useState({
    firstName: student.firstName,
    lastName:  student.lastName,
    studentNumber: student.studentNumber,
  });
  const upd = k => e => setF(p => ({ ...p, [k]: e.target.value }));

  return (
    <div className="modal-overlay" onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <motion.div className="modal-card"
        initial={{ opacity:0, scale:0.88, y:20 }}
        animate={{ opacity:1, scale:1,    y:0  }}
        exit   ={{ opacity:0, scale:0.88, y:20 }}
        transition={{ type:"spring", stiffness:300, damping:24 }}
      >
        <div className="modal-head">
          <h3>Edit Student</h3>
          <button className="modal-x" onClick={onClose}>✕</button>
        </div>
        {["firstName","lastName","studentNumber"].map(k => (
          <div className="mfield" key={k}>
            <label>{k === "firstName" ? "First Name" : k === "lastName" ? "Last Name" : "Student Number"}</label>
            <input value={f[k]} onChange={upd(k)} />
          </div>
        ))}
        <div className="modal-actions">
          <button className="btn-sec" onClick={onClose}>Cancel</button>
          <button className="btn-pri" onClick={() => {
            if (!f.firstName || !f.lastName || !f.studentNumber) return;
            onSave(student.id, f);
          }}>Save Changes</button>
        </div>
      </motion.div>
    </div>
  );
}

/* ── ENROLL MODAL ── */
function EnrollModal({ student, courses, onClose, onEnroll, onUnenroll }) {
  return (
    <div className="modal-overlay" onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <motion.div className="modal-card"
        initial={{ opacity:0, scale:0.88, y:20 }}
        animate={{ opacity:1, scale:1,    y:0  }}
        exit   ={{ opacity:0, scale:0.88, y:20 }}
        transition={{ type:"spring", stiffness:300, damping:24 }}
      >
        <div className="modal-head">
          <h3>Manage Courses — {student.firstName}</h3>
          <button className="modal-x" onClick={onClose}>✕</button>
        </div>
        <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
          {courses.length === 0 && (
            <p style={{ color:"var(--text3)", fontSize:13 }}>No courses available. Add courses first.</p>
          )}
          {courses.map(c => {
            const alreadyEnrolled = student.courses?.some(sc => sc.id === c.id);
            return (
              <div key={c.id} style={{
                padding:"12px 16px",
                borderRadius:"var(--radius-sm)",
                background: alreadyEnrolled ? "rgba(52,211,153,.1)" : "var(--bg3)",
                border:`1px solid ${alreadyEnrolled ? "rgba(52,211,153,.3)" : "var(--border)"}`,
                display:"flex", justifyContent:"space-between", alignItems:"center",
              }}>
                <span style={{ fontSize:13.5, fontWeight:500, color: alreadyEnrolled ? "var(--success)" : "var(--text)" }}>
                  {alreadyEnrolled ? "✅ " : ""}{c.name}
                </span>
                {alreadyEnrolled ? (
                  <button onClick={() => onUnenroll(student.id, c.id)} style={{
                    fontSize:11, fontWeight:600, padding:"4px 10px", borderRadius:100, cursor:"pointer",
                    background:"rgba(248,113,113,.15)", border:"1px solid rgba(248,113,113,.3)", color:"var(--danger)",
                  }}>Remove</button>
                ) : (
                  <button onClick={() => onEnroll(student.id, c.id)} style={{
                    fontSize:11, fontWeight:600, padding:"4px 10px", borderRadius:100, cursor:"pointer",
                    background:"rgba(99,102,241,.15)", border:"1px solid rgba(99,102,241,.3)", color:"var(--p)",
                  }}>Enroll</button>
                )}
              </div>
            );
          })}
        </div>
        <div className="modal-actions">
          <button className="btn-sec" onClick={onClose}>Close</button>
        </div>
      </motion.div>
    </div>
  );
}

/* ── SIDEBAR LINK ── */
function SidebarLink({ to, icon, label }) {
  const { pathname } = useLocation();
  return (
    <Link to={to} className={`sl${pathname === to ? " active" : ""}`}>
      <FontAwesomeIcon icon={icon} className="sl-ico" />
      {label}
    </Link>
  );
}

/* ── MINI BAR CHART ── */
function MiniBar({ data, color = "var(--p)" }) {
  const max = Math.max(...data.map(d => d.value), 1);
  return (
    <div className="mini-bar-wrap">
      {data.map((d, i) => (
        <div key={i} className="mini-bar-col">
          <div className="mini-bar-fill" style={{
            height: `${Math.round((d.value / max) * 100)}%`,
            background: color,
            animationDelay: `${i * 0.06}s`,
          }} />
          <div className="mini-bar-label">{d.label}</div>
        </div>
      ))}
    </div>
  );
}

/* ── DONUT CHART ── */
function DonutChart({ slices }) {
  const R = 60, CX = 80, CY = 80, STROKE = 22;
  const circ = 2 * Math.PI * R;
  const total = slices.reduce((s, d) => s + d.value, 0) || 1;
  let offset = 0;
  return (
    <svg viewBox="0 0 160 160" className="donut-svg">
      {slices.map((s, i) => {
        const dash = (s.value / total) * circ;
        const el = (
          <circle key={i} cx={CX} cy={CY} r={R}
            fill="none" stroke={s.color} strokeWidth={STROKE}
            strokeDasharray={`${dash} ${circ - dash}`}
            strokeDashoffset={-offset}
            strokeLinecap="butt"
            style={{ transition:"stroke-dasharray 0.6s ease", transformOrigin:`${CX}px ${CY}px`, transform:"rotate(-90deg)" }}
          />
        );
        offset += dash;
        return el;
      })}
      <text x={CX} y={CY - 6} textAnchor="middle" className="donut-big">{total}</text>
      <text x={CX} y={CY + 14} textAnchor="middle" className="donut-sub">total</text>
    </svg>
  );
}

/* ── STATISTICS ── */
const WEEKLY = [
  { label:"Mon", value:3 }, { label:"Tue", value:5 },
  { label:"Wed", value:2 }, { label:"Thu", value:8 },
  { label:"Fri", value:4 }, { label:"Sat", value:1 },
  { label:"Sun", value:0 },
];

function Statistics({ students, courses }) {
  const initialDist = useMemo(() => {
    const counts = {};
    students.forEach(s => {
      const ch = s.firstName.charAt(0).toUpperCase();
      counts[ch] = (counts[ch] || 0) + 1;
    });
    return Object.entries(counts)
      .sort((a,b) => b[1]-a[1]).slice(0,7)
      .map(([label,value]) => ({ label, value }));
  }, [students]);

  const courseSlices = useMemo(() => {
    const colors = ["#6366f1","#0ea5e9","#10b981","#f59e0b","#f43f5e","#8b5cf6"];
    return courses.map((c, i) => ({
      name: c.name,
      value: students.filter(s => s.courses?.some(sc => sc.id === c.id)).length || 0,
      color: colors[i % colors.length],
    }));
  }, [courses, students]);

  const kpis = [
    { label:"Total Students", value: students.length,      icon:"👥", color:"#6366f1" },
    { label:"Active Courses",  value: courses.length,       icon:"📚", color:"#f43f5e" },
    { label:"Avg per Course",  value: courses.length ? Math.round(students.length / courses.length) : 0, icon:"🎓", color:"#0ea5e9" },
  ];

  return (
    <motion.div variants={PAGE} initial="initial" animate="animate" exit="exit">
      <div className="section-header">
        <h2><FontAwesomeIcon icon={faChartBar} /> Statistics</h2>
        <p>Enrollment overview and course distribution</p>
      </div>
      <div className="stats-row">
        {kpis.map((k,i) => (
          <motion.div key={k.label} className="stats-card"
            initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0, transition:{ delay:i*0.07 } }}
          >
            <div className="stats-icon" style={{ background:`linear-gradient(135deg,${k.color}cc,${k.color}88)`, boxShadow:`0 6px 16px ${k.color}44` }}>
              {k.icon}
            </div>
            <div className="stats-info">
              <h3>{k.label}</h3>
              <p className="grad-num">{k.value}</p>
            </div>
          </motion.div>
        ))}
      </div>
      <div className="charts-grid">
        <motion.div className="chart-card" initial={{opacity:0,y:16}} animate={{opacity:1,y:0,transition:{delay:0.1}}}>
          <div className="chart-head"><h3>Weekly Enrollments</h3><span className="cbadge">This week</span></div>
          <MiniBar data={WEEKLY} color="linear-gradient(180deg,#6366f1,#a78bfa)" />
        </motion.div>
        <motion.div className="chart-card" initial={{opacity:0,y:16}} animate={{opacity:1,y:0,transition:{delay:0.16}}}>
          <div className="chart-head"><h3>Course Distribution</h3><span className="cbadge">By students</span></div>
          <div className="donut-wrap">
            <DonutChart slices={courseSlices.length ? courseSlices : [{name:"No data",value:1,color:"#333"}]} />
            <div className="donut-legend">
              {courseSlices.map(s => (
                <div key={s.name} className="dleg-row">
                  <span className="dleg-dot" style={{ background:s.color }} />
                  <span className="dleg-name">{s.name}</span>
                  <span className="dleg-val">{s.value}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
        <motion.div className="chart-card wide" initial={{opacity:0,y:16}} animate={{opacity:1,y:0,transition:{delay:0.22}}}>
          <div className="chart-head"><h3>First Name Initials</h3><span className="cbadge">Live data</span></div>
          {initialDist.length === 0
            ? <div className="chart-empty">🔌 No students yet</div>
            : <MiniBar data={initialDist} color="linear-gradient(180deg,#f43f5e,#f59e0b)" />
          }
        </motion.div>
      </div>
    </motion.div>
  );
}

/* ── DASHBOARD ── */
function Dashboard({
  students, loading, courses, firstName, setFirstName, lastName, setLastName,
  studentNumber, setStudentNumber, handleAddStudent,
  handleDeleteStudent, handleEditStudent, handleEnroll, handleUnenroll, showToast,
}) {
  const [search, setSearch]             = useState("");
  const [editTarget, setEditTarget]     = useState(null);
  const [enrollTarget, setEnrollTarget] = useState(null);
  const [detailTarget, setDetailTarget] = useState(null);
  const [detailIdx, setDetailIdx]       = useState(0);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return students.filter(s =>
      s.firstName.toLowerCase().includes(q) ||
      s.lastName.toLowerCase().includes(q)  ||
      String(s.studentNumber).includes(q)
    );
  }, [students, search]);

  return (
    <motion.div variants={PAGE} initial="initial" animate="animate" exit="exit">
      <div className="stats-row">
        {[
          { label:"Total Enrolled", value:students.length,              ico:faUsers,        cls:"indigo" },
          { label:"This Session",   value:Math.min(students.length,10), ico:faUserGraduate, cls:"rose"   },
          { label:"Active Courses", value:courses.length,               ico:faBook,         cls:"sky"    },
        ].map((s,i) => (
          <motion.div key={s.label} className="stats-card"
            initial={{ opacity:0, y:14 }} animate={{ opacity:1, y:0, transition:{ delay:i*0.07 } }}
          >
            <div className={`stats-icon ${s.cls}`}><FontAwesomeIcon icon={s.ico} /></div>
            <div className="stats-info">
              <h3>{s.label}</h3>
              <p className="grad-num">{s.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <form className="form-card" onSubmit={e => { e.preventDefault(); handleAddStudent(); }}>
        <input placeholder="First Name"     value={firstName}     onChange={e => setFirstName(e.target.value)} />
        <input placeholder="Last Name"      value={lastName}      onChange={e => setLastName(e.target.value)} />
        <input placeholder="Student Number" value={studentNumber} onChange={e => setStudentNumber(e.target.value)} />
        <button type="submit" className="add-btn">
          <FontAwesomeIcon icon={faPlus} /> Add Student
        </button>
      </form>

      <div className="search-bar">
        <FontAwesomeIcon icon={faSearch} className="search-ico" />
        <input
          placeholder="Search by name or number…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        {search && (
          <button className="search-clear" onClick={() => setSearch("")}>
            <FontAwesomeIcon icon={faTimes} />
          </button>
        )}
      </div>

      <div className="list-head">
        <h2>Students</h2>
        <span className="count-badge">{filtered.length} {search ? "found" : "total"}</span>
      </div>

      <div className="student-list">
        {/* SKELETON */}
        {loading && Array.from({length:5}).map((_,i) => <SkeletonCard key={i} />)}

        <AnimatePresence mode="popLayout">
          {!loading && filtered.length === 0 ? (
            <motion.div key="empty" className="empty-state"
              initial={{ opacity:0 }} animate={{ opacity:1 }}>
              <div className="empty-ico">🔍</div>
              <p>{search ? `No results for "${search}"` : "No students yet — add one above!"}</p>
            </motion.div>
          ) : !loading && filtered.map((s, idx) => {
            const [c1,c2] = AVATAR_GRADIENTS[idx % AVATAR_GRADIENTS.length];
            return (
              <motion.div key={s.id} className="student-card" layout
                initial={{ opacity:0, scale:0.92 }}
                animate={{ opacity:1, scale:1, transition:{ delay: idx < 8 ? idx*0.04 : 0 } }}
                exit   ={{ opacity:0, x:-40 }}
                onClick={() => { setDetailTarget(s); setDetailIdx(idx); }}
                style={{ cursor:"pointer" }}
              >
                <div className="card-left">
                  <div className="avatar" style={{ background:`linear-gradient(135deg,${c1},${c2})`, boxShadow:`0 4px 12px ${c1}55` }}>
                    {s.firstName.charAt(0)}{s.lastName.charAt(0)}
                  </div>
                  <div className="card-info">
                    <div className="cname">{s.firstName} {s.lastName}</div>
                    <div className="cnumber">ID {s.id} · #{s.studentNumber}</div>
                    {s.courses && s.courses.length > 0 && (
                      <div style={{ display:"flex", gap:5, flexWrap:"wrap", marginTop:5 }}>
                        {s.courses.map(c => (
                          <span key={c.id} style={{
                            fontSize:11, fontWeight:600,
                            padding:"2px 8px", borderRadius:100,
                            background:"rgba(99,102,241,.15)",
                            border:"1px solid rgba(99,102,241,.25)",
                            color:"var(--p)",
                          }}>{c.name}</span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                <div className="card-actions" onClick={e => e.stopPropagation()}>
                  <button className="act-btn edit" title="Manage courses" onClick={() => setEnrollTarget(s)}>
                    <FontAwesomeIcon icon={faGraduationCap} />
                  </button>
                  <button className="act-btn edit" title="Edit" onClick={() => setEditTarget(s)}>
                    <FontAwesomeIcon icon={faPencil} />
                  </button>
                  <button className="act-btn del" title="Delete" onClick={() => handleDeleteStudent(s.id, showToast)}>
                    <FontAwesomeIcon icon={faTrash} />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {detailTarget && (
          <StudentDetailModal
            student={detailTarget}
            idx={detailIdx}
            onClose={() => setDetailTarget(null)}
          />
        )}
        {editTarget && (
          <EditModal
            student={editTarget}
            onClose={() => setEditTarget(null)}
            onSave={(id, data) => { handleEditStudent(id, data, showToast); setEditTarget(null); }}
          />
        )}
        {enrollTarget && (
          <EnrollModal
            student={enrollTarget}
            courses={courses}
            onClose={() => setEnrollTarget(null)}
            onEnroll={async (studentId, courseId) => {
              await handleEnroll(studentId, courseId, showToast);
              setEnrollTarget(null);
            }}
            onUnenroll={async (studentId, courseId) => {
              await handleUnenroll(studentId, courseId, showToast);
              setEnrollTarget(null);
            }}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}

/* ── COURSES PAGE ── */
function Courses({ courses, students, showToast, fetchCourses }) {
  const [name, setName] = useState("");
  const [selectedCourse, setSelectedCourse] = useState(null);
  const COLORS = ["#6366f1","#0ea5e9","#10b981","#f59e0b","#f43f5e","#8b5cf6"];
  const EMOJIS = ["☕","⚛️","🔐","📊","🧠","🚀","🎯","💡"];

  const handleAdd = async () => {
    if (!name.trim()) { showToast("warning","Missing name","Please enter a course name."); return; }
    try {
      const res = await fetch(`${API}/courses`, {
        method:"POST", headers:{"Content-Type":"application/json"},
        body: JSON.stringify({ name }),
      });
      if (res.ok) {
        showToast("success","Course added",`"${name}" created.`);
        setName(""); fetchCourses();
      } else { showToast("error","Failed","Could not add course."); }
    } catch { showToast("error","Offline","Backend is unreachable."); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this course?")) return;
    try {
      const res = await fetch(`${API}/courses/${id}`, { method:"DELETE" });
      if (res.ok) {
        showToast("success","Deleted","Course removed.");
        if (selectedCourse?.id === id) setSelectedCourse(null);
        fetchCourses();
      }
    } catch { showToast("error","Offline","Backend is unreachable."); }
  };

  const enrolledStudents = selectedCourse
    ? students.filter(s => s.courses?.some(c => c.id === selectedCourse.id))
    : [];

  return (
    <motion.div variants={PAGE} initial="initial" animate="animate" exit="exit">
      <div className="section-header">
        <h2><FontAwesomeIcon icon={faBook} /> Active Courses</h2>
        <p>Click on a course to see enrolled students</p>
      </div>
      <form className="form-card" style={{ marginBottom:28 }} onSubmit={e => { e.preventDefault(); handleAdd(); }}>
        <input placeholder="Course name (e.g. Java Backend)" value={name} onChange={e => setName(e.target.value)} style={{ flex:1 }} />
        <button type="submit" className="add-btn"><FontAwesomeIcon icon={faPlus} /> Add Course</button>
      </form>
      <div style={{ display:"flex", gap:20, alignItems:"flex-start" }}>
        <div className="courses-grid" style={{ flex:1 }}>
          {courses.length === 0 && (
            <div className="empty-state" style={{ gridColumn:"1/-1" }}>
              <div className="empty-ico">📚</div>
              <p>No courses yet — add one above!</p>
            </div>
          )}
          {courses.map((c,i) => {
            const isSelected = selectedCourse?.id === c.id;
            const count = students.filter(s => s.courses?.some(sc => sc.id === c.id)).length;
            return (
              <motion.div key={c.id} className="course-card"
                initial={{ opacity:0, y:18 }} animate={{ opacity:1, y:0, transition:{ delay:i*0.07 } }}
                onClick={() => setSelectedCourse(isSelected ? null : c)}
                style={{
                  cursor:"pointer",
                  border: isSelected ? `1px solid ${COLORS[i%COLORS.length]}` : undefined,
                  boxShadow: isSelected ? `0 0 0 3px ${COLORS[i%COLORS.length]}33` : undefined,
                }}
              >
                <div className="course-icon" style={{ background:`${COLORS[i%COLORS.length]}18`, color:COLORS[i%COLORS.length] }}>
                  <span style={{ fontSize:26 }}>{EMOJIS[i%EMOJIS.length]}</span>
                </div>
                <h3>{c.name}</h3>
                <p>{count} Students</p>
                <span className="status-tag">Active</span>
                <button className="act-btn del" style={{ marginTop:12 }}
                  onClick={e => { e.stopPropagation(); handleDelete(c.id); }}>
                  <FontAwesomeIcon icon={faTrash} />
                </button>
              </motion.div>
            );
          })}
        </div>
        <AnimatePresence>
          {selectedCourse && (
            <motion.div
              initial={{ opacity:0, x:30 }} animate={{ opacity:1, x:0 }} exit={{ opacity:0, x:30 }}
              style={{
                width:300, flexShrink:0, background:"var(--bg2)",
                border:"1px solid var(--border2)", borderRadius:"var(--radius)",
                padding:20, position:"sticky", top:20,
              }}
            >
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
                <h3 style={{ fontFamily:"Sora,sans-serif", fontSize:15, fontWeight:700, color:"var(--text)" }}>
                  {selectedCourse.name}
                </h3>
                <button className="modal-x" onClick={() => setSelectedCourse(null)}>✕</button>
              </div>
              <p style={{ fontSize:12, color:"var(--text3)", marginBottom:14 }}>
                {enrolledStudents.length} student{enrolledStudents.length !== 1 ? "s" : ""} enrolled
              </p>
              {enrolledStudents.length === 0 ? (
                <div style={{ textAlign:"center", padding:"30px 0", color:"var(--text3)", fontSize:13 }}>
                  😕 No students enrolled yet
                </div>
              ) : (
                <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
                  {enrolledStudents.map((s, idx) => {
                    const [c1,c2] = AVATAR_GRADIENTS[idx % AVATAR_GRADIENTS.length];
                    return (
                      <div key={s.id} style={{
                        display:"flex", alignItems:"center", gap:10, padding:"8px 10px",
                        background:"var(--bg3)", borderRadius:"var(--radius-sm)", border:"1px solid var(--border)",
                      }}>
                        <div style={{
                          width:32, height:32, borderRadius:8, flexShrink:0,
                          background:`linear-gradient(135deg,${c1},${c2})`,
                          display:"flex", alignItems:"center", justifyContent:"center",
                          fontSize:11, fontWeight:700, color:"#fff",
                        }}>
                          {s.firstName.charAt(0)}{s.lastName.charAt(0)}
                        </div>
                        <div>
                          <div style={{ fontSize:13, fontWeight:600, color:"var(--text)" }}>{s.firstName} {s.lastName}</div>
                          <div style={{ fontSize:11, color:"var(--text3)" }}>#{s.studentNumber}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

/* ── PROFILE ── */
function AdminProfile() {
  return (
    <motion.div variants={PAGE} initial="initial" animate="animate" exit="exit">
      <div className="section-header">
        <h2><FontAwesomeIcon icon={faUserCircle} /> Profile</h2>
      </div>
      <div className="profile-card">
        <div className="profile-top">
          <div className="large-avatar">IE</div>
          <div>
            <h3 className="profile-name">Ilkin Eyyubov</h3>
            <p className="profile-role">Super Admin</p>
          </div>
        </div>
        {[["Role","Super Admin"],["Email","eyyuboffilkin@gmail.com"],["Member Since","2026"]].map(([k,v]) => (
          <div key={k} className="info-row">
            <span className="info-key">{k}</span>
            <span className="info-val">{v}</span>
          </div>
        ))}
        <div className="info-row">
          <span className="info-key">Status</span>
          <span style={{ color:"var(--success)", fontWeight:600, fontSize:13, display:"flex", alignItems:"center", gap:6 }}>
            <FontAwesomeIcon icon={faCheckCircle} /> Online
          </span>
        </div>
      </div>
    </motion.div>
  );
}

/* ── SETTINGS ── */
function Settings({ darkMode, setDarkMode, showToast }) {
  const [notif, setNotif]       = useState(false);
  const [autosave, setAutosave] = useState(true);
  return (
    <motion.div variants={PAGE} initial="initial" animate="animate" exit="exit">
      <div className="section-header">
        <h2><FontAwesomeIcon icon={faCog} /> Settings</h2>
      </div>
      <div className="settings-card">
        {[
          { label:"Dark Mode",           desc:"Switch to dark theme for low-light use",   val:darkMode, set:setDarkMode  },
          { label:"Email Notifications", desc:"Get alerts when new students enroll",       val:notif,    set:setNotif     },
          { label:"Auto-save",           desc:"Save changes automatically without prompt", val:autosave, set:setAutosave  },
        ].map(item => (
          <div key={item.label} className="setting-row">
            <div className="setting-info"><h4>{item.label}</h4><p>{item.desc}</p></div>
            <div className={`toggle${item.val ? " on" : ""}`} onClick={() => item.set(v => !v)} />
          </div>
        ))}
        <button className="save-btn" onClick={() => showToast("success","Saved!","Settings saved successfully.")}>
          Save Settings
        </button>
      </div>
    </motion.div>
  );
}

/* ── CSV UPLOAD ── */
function CsvUpload({ onUploadSuccess, showToast }) {
  const [file, setFile]         = useState(null);
  const [loading, setLoading]   = useState(false);
  const [dragover, setDragover] = useState(false);

  const handleUpload = async () => {
    if (!file) { showToast("warning","No file","Please choose a CSV file first."); return; }
    if (!file.name.toLowerCase().endsWith(".csv")) { showToast("error","Wrong type","Only .csv files allowed."); return; }
    const fd = new FormData();
    fd.append("file", file);
    setLoading(true);
    try {
      const res  = await fetch(`${API}/csv/upload`, { method:"POST", body:fd });
      const text = await res.text();
      if (res.ok) { showToast("success","Upload successful",text); onUploadSuccess(); setFile(null); }
      else        { showToast("error","Upload failed",text); }
    } catch { showToast("error","Connection failed","Could not reach the server."); }
    finally { setLoading(false); }
  };

  return (
    <motion.div variants={PAGE} initial="initial" animate="animate" exit="exit">
      <div className="section-header">
        <h2><FontAwesomeIcon icon={faFileArrowUp} /> Upload CSV</h2>
        <p>Bulk-import students from a CSV file</p>
      </div>
      <div className="csv-card">
        <div
          className={`drop-zone${dragover ? " over" : ""}`}
          onDragOver={e => { e.preventDefault(); setDragover(true); }}
          onDragLeave={() => setDragover(false)}
          onDrop={e => { e.preventDefault(); setDragover(false); const f=e.dataTransfer.files[0]; if(f) setFile(f); }}
        >
          <input type="file" accept=".csv" onChange={e => setFile(e.target.files[0])} />
          <div className="drop-ico">📂</div>
          <div className="drop-txt"><strong>Click to browse</strong> or drag &amp; drop</div>
          <div className="drop-hint">.csv files only</div>
        </div>
        {file && (
          <div className="file-pill">
            <span>📄 {file.name}</span>
            <button onClick={() => setFile(null)}><FontAwesomeIcon icon={faTimes} /></button>
          </div>
        )}
        <button className="add-btn" onClick={handleUpload} disabled={loading} style={{ alignSelf:"flex-start" }}>
          <FontAwesomeIcon icon={faCloudArrowUp} />
          {loading ? " Uploading…" : " Upload to DB"}
        </button>
      </div>
    </motion.div>
  );
}

/* ── APP ── */
export default function App() {
  const [dark, setDark]         = useState(() => localStorage.getItem("theme") === "dark");
  const [students, setStudents] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [courses, setCourses]   = useState([]);
  const [firstName, setFirstName]         = useState("");
  const [lastName, setLastName]           = useState("");
  const [studentNumber, setStudentNumber] = useState("");
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("theme", dark ? "dark" : "light");
  }, [dark]);

  const removeToast = useCallback(id => setToasts(p => p.filter(t => t.id !== id)), []);
  const showToast   = useCallback((type, title, msg) => {
    const id = ++_tid;
    setToasts(p => [...p, { id, type, title, msg }]);
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 3400);
  }, []);

  const fetchStudents = useCallback(() => {
    setLoading(true);
    fetch(`${API}/students`)
      .then(r => r.json())
      .then(d => { setStudents(d.sort((a,b) => b.id - a.id)); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const fetchCourses = useCallback(() => {
    fetch(`${API}/courses`)
      .then(r => r.json())
      .then(d => setCourses(d))
      .catch(() => {});
  }, []);

  useEffect(() => { fetchStudents(); fetchCourses(); }, [fetchStudents, fetchCourses]);

  const handleAddStudent = useCallback(async () => {
    if (!firstName.trim() || !lastName.trim() || !studentNumber.trim()) {
      showToast("warning","Missing fields","Fill in all fields before adding."); return;
    }
    try {
      const res = await fetch(`${API}/students`, {
        method:"POST", headers:{"Content-Type":"application/json"},
        body: JSON.stringify({ firstName, lastName, studentNumber }),
      });
      if (res.ok) {
        const d = await res.json();
        setStudents(p => [d, ...p]);
        setFirstName(""); setLastName(""); setStudentNumber("");
        showToast("success","Student added",`${firstName} ${lastName} enrolled.`);
      } else { showToast("error","Failed","Could not add student."); }
    } catch { showToast("error","Offline","Backend is unreachable."); }
  }, [firstName, lastName, studentNumber, showToast]);

  const handleEditStudent = useCallback(async (id, form, toast) => {
    try {
      const res = await fetch(`${API}/students/${id}`, {
        method:"PUT", headers:{"Content-Type":"application/json"},
        body: JSON.stringify(form),
      });
      if (res.ok) {
        const updated = await res.json();
        setStudents(p => p.map(s => s.id === id ? updated : s));
        toast("success","Updated",`${form.firstName} ${form.lastName} saved.`);
      } else { toast("error","Failed","Could not save changes."); }
    } catch {
      setStudents(p => p.map(s => s.id === id ? { ...s, ...form } : s));
      toast("info","Saved locally","Backend offline — changes saved locally.");
    }
  }, []);

  const handleDeleteStudent = useCallback(async (id, toast) => {
    const s = students.find(x => x.id === id);
    if (!window.confirm(`Delete ${s?.firstName} ${s?.lastName}?`)) return;
    try {
      const res = await fetch(`${API}/students/${id}`, { method:"DELETE" });
      if (res.ok) {
        setStudents(p => p.filter(x => x.id !== id));
        toast("success","Deleted",`${s?.firstName} ${s?.lastName} removed.`);
      }
    } catch { showToast("error","Offline","Backend is unreachable."); }
  }, [students, showToast]);

  const handleEnroll = useCallback(async (studentId, courseId, toast) => {
    try {
      const res = await fetch(`${API}/students/${studentId}/enroll/${courseId}`, { method:"POST" });
      if (res.ok) { toast("success","Enrolled!","Student added to course."); fetchStudents(); }
      else { toast("error","Failed","Could not enroll student."); }
    } catch { toast("error","Offline","Backend is unreachable."); }
  }, [fetchStudents]);

  const handleUnenroll = useCallback(async (studentId, courseId, toast) => {
    try {
      const res = await fetch(`${API}/students/${studentId}/unenroll/${courseId}`, { method:"DELETE" });
      if (res.ok) { toast("success","Removed!","Student removed from course."); fetchStudents(); }
      else { toast("error","Failed","Could not remove student."); }
    } catch { toast("error","Offline","Backend is unreachable."); }
  }, [fetchStudents]);

  return (
    <Router>
      <ToastContainer toasts={toasts} remove={removeToast} />
      <div className="portal">
        <aside className="sidebar">
          <div>
            <div className="brand">Student Hub</div>
            <nav className="snav">
              <div className="snav-label">Main</div>
              <SidebarLink to="/"        icon={faThLarge}     label="Dashboard"  />
              <SidebarLink to="/stats"   icon={faChartBar}    label="Statistics" />
              <SidebarLink to="/courses" icon={faBook}        label="Courses"    />
              <SidebarLink to="/csv"     icon={faFileArrowUp} label="CSV Upload" />
              <div className="snav-label">Account</div>
              <SidebarLink to="/profile"  icon={faUserCircle} label="Profile"   />
              <SidebarLink to="/settings" icon={faCog}        label="Settings"  />
            </nav>
          </div>
          <div className="sidebar-footer">
            <button className="logout-btn">
              <FontAwesomeIcon icon={faSignOutAlt} /> Logout
            </button>
          </div>
        </aside>

        <main className="main">
          <header className="page-header">
            <div>
              <h1>Welcome, Ilkin 👋</h1>
              <p>Student Management System</p>
            </div>
            <Link to="/profile" className="profile-pill">
              <span className="pill-avatar">IE</span>
              Admin Portal
            </Link>
          </header>

          <AnimatePresence mode="wait">
            <Routes>
              <Route path="/" element={
                <Dashboard
                  students={students}
                  loading={loading}
                  courses={courses}
                  firstName={firstName}         setFirstName={setFirstName}
                  lastName={lastName}           setLastName={setLastName}
                  studentNumber={studentNumber} setStudentNumber={setStudentNumber}
                  handleAddStudent={handleAddStudent}
                  handleDeleteStudent={handleDeleteStudent}
                  handleEditStudent={handleEditStudent}
                  handleEnroll={handleEnroll}
                  handleUnenroll={handleUnenroll}
                  showToast={showToast}
                />
              }/>
              <Route path="/stats"   element={<Statistics students={students} courses={courses} />} />
              <Route path="/courses" element={
                <Courses courses={courses} students={students} showToast={showToast} fetchCourses={fetchCourses} />
              }/>
              <Route path="/csv"      element={<CsvUpload onUploadSuccess={fetchStudents} showToast={showToast} />} />
              <Route path="/profile"  element={<AdminProfile />} />
              <Route path="/settings" element={<Settings darkMode={dark} setDarkMode={setDark} showToast={showToast} />} />
            </Routes>
          </AnimatePresence>
        </main>
      </div>
    </Router>
  );
}