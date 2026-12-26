import React, { useState, useEffect, useMemo, useCallback } from "react";
import { 
  UserCheck, UserPlus, ArrowLeft, Search, CheckSquare, Square, 
  Calendar, Clock, CheckCircle, AlertCircle, RefreshCw,
  Building2, Users, Save, X, ChevronRight, UserX, FileText, Download, Trash2, Edit
} from "lucide-react";
import API_BASE_URL from "../../config/api";
import "./AttendancePortal.css";

// Attendance Portal Component
function AttendancePortal() {
  // Navigation & Workflow state
  const [activeTab, setActiveTab] = useState("mark_attendance"); // "mark_attendance" | "add_student"
  const [selectedDept, setSelectedDept] = useState(null); // Selected department object

  // Attendance Parameters
  const [sessionDate, setSessionDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [sessionType, setSessionType] = useState("FN"); // "FN" or "AN"

  // Data & List state
  const [departments, setDepartments] = useState([]);
  const [academicYears, setAcademicYears] = useState([]);
  const [students, setStudents] = useState([]);
  const [attendanceState, setAttendanceState] = useState({}); // { [studentId]: boolean }
  const [remarksState, setRemarksState] = useState({}); // { [studentId]: string }
  const [searchQuery, setSearchQuery] = useState("");

  // Loading & Feedback states
  const [loadingDepts, setLoadingDepts] = useState(true);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [savingAttendance, setSavingAttendance] = useState(false);
  const [toastMessage, setToastMessage] = useState(null); // { type: 'success'|'error', text: '' }
  const [isSavedSuccessfully, setIsSavedSuccessfully] = useState(false);

  // Add Student Form State
  const [newStudent, setNewStudent] = useState({
    name: "",
    vh_number: "",
    department_id: "",
    academic_year_id: "",
    email: "",
    project_title: ""
  });
  const [addingStudent, setAddingStudent] = useState(false);
  const [formError, setFormError] = useState("");

  // Edit Student Modal State
  const [editModal, setEditModal] = useState({
    open: false,
    data: {
      student_id: 0,
      name: "",
      vh_number: "",
      department_id: "",
      academic_year_id: "",
      email: "",
      mobile_number: "",
      section: "",
      project_title: ""
    },
    saving: false,
    error: ""
  });

  // Toast Helper
  const showToast = (text, type = "success") => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 4500);
  };

  // 1. Fetch initial Departments list
  const fetchDepartments = useCallback(async () => {
    setLoadingDepts(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/attendance/portal_students.php`);
      const text = await res.text();
      let result;
      try {
        result = JSON.parse(text);
      } catch (parseErr) {
        console.error("Non-JSON response from backend:", text);
        showToast("Server returned invalid response", "error");
        return;
      }
      if (result.status === "success") {
        setDepartments(result.departments || []);
        setAcademicYears(result.academic_years || []);
      } else {
        showToast(result.message || "Failed to load departments", "error");
      }
    } catch (err) {
      console.error("Error loading departments:", err);
      showToast("Failed to connect to backend server", "error");
    } finally {
      setLoadingDepts(false);
    }
  }, []);

  useEffect(() => {
    fetchDepartments();
  }, [fetchDepartments]);

  // 2. Fetch Students for Selected Department, Date & Session
  const fetchDepartmentStudents = useCallback(async (dept) => {
    if (!dept) return;
    setLoadingStudents(true);
    setIsSavedSuccessfully(false);
    try {
      const url = `${API_BASE_URL}/api/attendance/portal_students.php?department_id=${dept.id}&date=${sessionDate}&session=${sessionType}`;
      const res = await fetch(url);
      const text = await res.text();
      let result;
      try {
        result = JSON.parse(text);
      } catch (parseErr) {
        console.error("Non-JSON response from backend:", text);
        showToast("Server error loading students", "error");
        return;
      }
      
      if (result.status === "success") {
        const studentData = result.students || [];
        setStudents(studentData);
        
        // Initialize checkbox state and remarks text state
        const initialAttendance = {};
        const initialRemarks = {};
        studentData.forEach((s) => {
          initialAttendance[s.student_id] = s.attendance_status === "Present";
          initialRemarks[s.student_id] = s.remarks || "";
        });
        setAttendanceState(initialAttendance);
        setRemarksState(initialRemarks);
      } else {
        showToast(result.message || "Failed to load students", "error");
      }
    } catch (err) {
      console.error("Error fetching students:", err);
      showToast("Failed to load student list", "error");
    } finally {
      setLoadingStudents(false);
    }
  }, [sessionDate, sessionType]);

  // Refetch students when Date or Session changes
  useEffect(() => {
    if (selectedDept) {
      fetchDepartmentStudents(selectedDept);
    }
  }, [selectedDept, sessionDate, sessionType, fetchDepartmentStudents]);

  // Department Selection Handler
  const handleSelectDepartment = (dept) => {
    setSelectedDept(dept);
    setSearchQuery("");
  };

  // Filtered Students list by Search Query (Name or VH Number)
  const filteredStudents = useMemo(() => {
    if (!searchQuery.trim()) return students;
    const q = searchQuery.toLowerCase().trim();
    return students.filter(
      (s) => (s.name && s.name.toLowerCase().includes(q)) || (s.vh_number && s.vh_number.toLowerCase().includes(q))
    );
  }, [students, searchQuery]);

  // Checkbox toggle handler
  const toggleAttendance = (studentId) => {
    setAttendanceState((prev) => ({
      ...prev,
      [studentId]: !prev[studentId]
    }));
  };

  // Remarks text change handler (Preserved independently)
  const handleRemarksChange = (studentId, text) => {
    setRemarksState((prev) => ({
      ...prev,
      [studentId]: text
    }));
  };

  // Mark All Present (Does NOT erase entered Status/Remarks)
  const handleMarkAllPresent = () => {
    const next = {};
    students.forEach((s) => {
      next[s.student_id] = true;
    });
    setAttendanceState(next);
  };

  // Clear All (Does NOT erase entered Status/Remarks)
  const handleClearAll = () => {
    const next = {};
    students.forEach((s) => {
      next[s.student_id] = false;
    });
    setAttendanceState(next);
  };

  // Live Summary Calculations
  const totalStudents = students.length;
  const presentCount = Object.values(attendanceState).filter(Boolean).length;
  const absentCount = totalStudents - presentCount;
  const attendancePercentage = totalStudents > 0 ? ((presentCount / totalStudents) * 100).toFixed(2) : "0.00";

  // Save Batch Attendance Handler
  const handleSaveAttendance = async () => {
    if (!selectedDept || students.length === 0) return;
    setSavingAttendance(true);

    const payload = {
      department_id: selectedDept.id,
      department_code: selectedDept.code,
      session_date: sessionDate,
      session_type: sessionType,
      attendance: students.map((s) => ({
        student_id: s.student_id,
        present: !!attendanceState[s.student_id],
        remarks: remarksState[s.student_id] || ""
      }))
    };

    try {
      const res = await fetch(`${API_BASE_URL}/api/attendance/save_batch.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const result = await res.json();

      if (result.status === "success") {
        showToast(`✓ Attendance Saved Successfully for ${selectedDept.code} — ${sessionDate} (${sessionType})`, "success");
        setIsSavedSuccessfully(true);
        fetchDepartments();
      } else {
        showToast(result.message || "Failed to save attendance", "error");
      }
    } catch (err) {
      console.error("Save error:", err);
      showToast("Unable to save attendance. Something went wrong while saving.", "error");
    } finally {
      setSavingAttendance(false);
    }
  };

  // Download PDF Handler
  const handleDownloadPDF = () => {
    if (!selectedDept) return;
    const pdfUrl = `${API_BASE_URL}/api/attendance/export_department_pdf.php?department_id=${selectedDept.id}&date=${sessionDate}&session=${sessionType}`;
    window.open(pdfUrl, "_blank");
  };

  // Delete Student Handler
  const handleDeletePortalStudent = async (studentId, studentName) => {
    if (!window.confirm(`Are you sure you want to delete "${studentName}" from the Attendance Portal?`)) {
      return;
    }
    try {
      const response = await fetch(`${API_BASE_URL}/api/attendance/delete_student.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ student_id: studentId }),
      });
      const data = await response.json();
      if (data.status === "success") {
        showToast(`✓ Student "${studentName}" deleted successfully from Attendance Portal.`, "success");
        setStudents((prev) => prev.filter((s) => s.student_id !== studentId));
        fetchDepartments();
      } else {
        showToast(data.message || "Failed to delete student", "error");
      }
    } catch (err) {
      console.error("Delete student error:", err);
      showToast("Network error while deleting student.", "error");
    }
  };

  // Open Edit Student Modal Handler
  const handleOpenEditModal = (s) => {
    setEditModal({
      open: true,
      data: {
        student_id: s.student_id,
        name: s.name || "",
        vh_number: s.vh_number || "",
        department_id: s.department_id || selectedDept?.id || "",
        academic_year_id: s.academic_year_id || 1,
        email: s.email || "",
        mobile_number: s.mobile_number || "",
        section: s.section || "",
        project_title: s.project_title || ""
      },
      saving: false,
      error: ""
    });
  };

  // Submit Update Student Handler
  const handleUpdateStudentSubmit = async (e) => {
    e.preventDefault();
    setEditModal((prev) => ({ ...prev, error: "", saving: true }));

    const { student_id, name, vh_number, department_id, academic_year_id, email } = editModal.data;

    if (!name || !vh_number || !department_id || !academic_year_id || !email) {
      setEditModal((prev) => ({ ...prev, error: "Name, VH Number, Department, Academic Year, and Email are required.", saving: false }));
      return;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/api/attendance/update_student.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editModal.data)
      });
      const result = await res.json();

      if (result.status === "success") {
        showToast(`✓ Student "${name}" updated successfully!`, "success");
        setEditModal({ open: false, data: {}, saving: false, error: "" });
        if (selectedDept) fetchDepartmentStudents(selectedDept);
        fetchDepartments();
      } else {
        setEditModal((prev) => ({ ...prev, error: result.message || "Failed to update student.", saving: false }));
      }
    } catch (err) {
      console.error("Update Student error:", err);
      setEditModal((prev) => ({ ...prev, error: "Network error while updating student.", saving: false }));
    }
  };

  // Add Student Submission Handler
  const handleAddStudentSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    const { name, vh_number, department_id, academic_year_id, email, project_title } = newStudent;

    if (!name || !vh_number || !department_id || !academic_year_id || !email || !project_title) {
      setFormError("All required fields must be completed.");
      return;
    }

    setAddingStudent(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/attendance/add_student.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newStudent)
      });
      const result = await res.json();

      if (result.status === "success") {
        showToast("✓ Student Added Successfully!", "success");
        setNewStudent({
          name: "",
          vh_number: "",
          department_id: "",
          academic_year_id: "",
          email: "",
          project_title: ""
        });
        fetchDepartments();
      } else {
        setFormError(result.message || "Failed to add student.");
      }
    } catch (err) {
      console.error("Add Student Error:", err);
      setFormError("Server error while adding student.");
    } finally {
      setAddingStudent(false);
    }
  };

  return (
    <div className="attendance-portal-container">
      {/* TOAST NOTIFICATION */}
      {toastMessage && (
        <div className={`portal-toast toast-${toastMessage.type}`}>
          {toastMessage.type === "success" ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
          <span>{toastMessage.text}</span>
        </div>
      )}

      {/* HEADER SECTION */}
      <header className="attendance-portal-header">
        <div className="header-top">
          <div className="portal-brand">
            <span className="portal-badge">IDEA LAB</span>
            <h1>Attendance Portal</h1>
          </div>
          <p className="portal-subtitle">AICTE IDEA Lab — Student Attendance Management System</p>
        </div>

        {/* TABS NAVIGATION */}
        <nav className="portal-tabs-nav">
          <button
            className={`portal-tab ${activeTab === "mark_attendance" ? "active" : ""}`}
            onClick={() => setActiveTab("mark_attendance")}
          >
            <UserCheck size={18} className="tab-icon" />
            <span>Mark Attendance</span>
          </button>

          <button
            className={`portal-tab ${activeTab === "add_student" ? "active" : ""}`}
            onClick={() => setActiveTab("add_student")}
          >
            <UserPlus size={18} className="tab-icon" />
            <span>Add Student</span>
          </button>
        </nav>
      </header>

      {/* MAIN CONTENT AREA */}
      <main className="attendance-portal-main">
        {/* ============================================================ */}
        {/* TAB 1: MARK ATTENDANCE WORKFLOW                              */}
        {/* ============================================================ */}
        {activeTab === "mark_attendance" && (
          <div className="tab-content-panel fade-in">
            {!selectedDept ? (
              /* ---------------- STEP 1: DEPARTMENT SELECTION ---------------- */
              <div className="department-selection-section">
                <div className="section-title-box">
                  <Building2 size={24} className="accent-icon" />
                  <div>
                    <h2>MARK ATTENDANCE</h2>
                    <p>Select Department</p>
                  </div>
                </div>

                {loadingDepts ? (
                  <div className="loading-state-box">
                    <RefreshCw size={32} className="spin-icon" />
                    <p>Loading departments...</p>
                  </div>
                ) : (
                  <div className="department-grid">
                    {departments.map((dept) => (
                      <div
                        key={dept.id}
                        className="department-card"
                        onClick={() => handleSelectDepartment(dept)}
                      >
                        <div className="dept-code-badge">{dept.code}</div>
                        <h3 className="dept-name">{dept.name}</h3>
                        <div className="dept-meta">
                          <Users size={16} />
                          <span>{dept.student_count || 0} Students</span>
                        </div>
                        <div className="dept-select-btn">
                          <span>Select</span>
                          <ChevronRight size={16} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              /* ---------------- STEP 2: ATTENDANCE WORKFLOW TABLE ---------------- */
              <div className="attendance-workflow-section">
                {/* BACK & BREADCRUMB HEADER */}
                <div className="workflow-top-bar">
                  <button className="back-dept-btn" onClick={() => setSelectedDept(null)}>
                    <ArrowLeft size={18} />
                    <span>Back to Departments</span>
                  </button>

                  <div className="selected-dept-title-box">
                    <h2>{selectedDept.name} ({selectedDept.code})</h2>
                    <p>IDEA Lab Attendance</p>
                  </div>

                  <button className="btn-download-pdf-top" onClick={handleDownloadPDF} title="Download Department PDF Report">
                    <FileText size={18} />
                    <span>Download PDF</span>
                  </button>
                </div>

                {/* CONTROLS CARD: DATE + SESSION + SEARCH */}
                <div className="glass-card controls-card">
                  <div className="controls-row">
                    {/* DATE SELECTION */}
                    <div className="control-group">
                      <label className="control-label">
                        <Calendar size={16} />
                        <span>Attendance Date</span>
                      </label>
                      <input
                        type="date"
                        className="portal-input date-picker-input"
                        value={sessionDate}
                        onChange={(e) => setSessionDate(e.target.value)}
                      />
                    </div>

                    {/* SESSION SELECTION */}
                    <div className="control-group">
                      <label className="control-label">
                        <Clock size={16} />
                        <span>Session</span>
                      </label>
                      <div className="session-switch-group">
                        <button
                          type="button"
                          className={`session-btn ${sessionType === "FN" ? "active" : ""}`}
                          onClick={() => setSessionType("FN")}
                        >
                          <span className="sess-type">FN</span>
                          <span className="sess-name">Forenoon</span>
                        </button>
                        <button
                          type="button"
                          className={`session-btn ${sessionType === "AN" ? "active" : ""}`}
                          onClick={() => setSessionType("AN")}
                        >
                          <span className="sess-type">AN</span>
                          <span className="sess-name">Afternoon</span>
                        </button>
                      </div>
                    </div>

                    {/* SEARCH FIELD */}
                    <div className="control-group search-control-group">
                      <label className="control-label">
                        <Search size={16} />
                        <span>Search Students</span>
                      </label>
                      <div className="search-input-wrapper">
                        <Search size={18} className="search-icon-inside" />
                        <input
                          type="text"
                          className="portal-input search-input"
                          placeholder="Search student name or VH number..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                        />
                        {searchQuery && (
                          <button className="clear-search-btn" onClick={() => setSearchQuery("")}>
                            <X size={16} />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* QUICK ACTIONS & LIVE SUMMARY BAR */}
                <div className="glass-card summary-actions-bar">
                  <div className="quick-action-buttons">
                    <button className="action-btn btn-mark-all" onClick={handleMarkAllPresent}>
                      <CheckSquare size={18} />
                      <span>Mark All Present</span>
                    </button>
                    <button className="action-btn btn-clear-all" onClick={handleClearAll}>
                      <Square size={18} />
                      <span>Clear All</span>
                    </button>
                  </div>

                  <div className="live-summary-grid">
                    <div className="summary-stat-box">
                      <span className="stat-label">TOTAL</span>
                      <span className="stat-value">{totalStudents}</span>
                    </div>
                    <div className="summary-stat-box stat-present">
                      <span className="stat-label">PRESENT</span>
                      <span className="stat-value">{presentCount}</span>
                    </div>
                    <div className="summary-stat-box stat-absent">
                      <span className="stat-label">ABSENT</span>
                      <span className="stat-value">{absentCount}</span>
                    </div>
                    <div className="summary-stat-box stat-percent">
                      <span className="stat-label">ATTENDANCE %</span>
                      <span className="stat-value">{attendancePercentage}%</span>
                    </div>
                  </div>
                </div>

                {/* STUDENT ATTENDANCE TABLE */}
                <div className="glass-card table-glass-card">
                  {loadingStudents ? (
                    <div className="loading-state-box">
                      <RefreshCw size={32} className="spin-icon" />
                      <p>Loading students for {selectedDept.code}...</p>
                    </div>
                  ) : students.length === 0 ? (
                    /* EMPTY DEPARTMENT STATE */
                    <div className="empty-state-box">
                      <UserX size={48} />
                      <h3>No Students Found</h3>
                      <p>There are currently no students registered under {selectedDept.name} ({selectedDept.code}).</p>
                      <button
                        className="action-btn btn-mark-all"
                        onClick={() => {
                          setNewStudent((prev) => ({ ...prev, department_id: selectedDept.id }));
                          setActiveTab("add_student");
                        }}
                      >
                        <UserPlus size={18} />
                        <span>Add Student</span>
                      </button>
                    </div>
                  ) : filteredStudents.length === 0 ? (
                    <div className="empty-state-box">
                      <Search size={40} />
                      <h3>No Matching Students</h3>
                      <p>No student found matching "{searchQuery}" in {selectedDept.code}.</p>
                    </div>
                  ) : (
                    <div className="table-responsive">
                      <table className="portal-attendance-table">
                        <thead>
                          <tr>
                            <th style={{ width: "60px", textAlign: "center" }}>S.No</th>
                            <th style={{ width: "200px" }}>Student Name</th>
                            <th style={{ width: "130px" }}>VH Number</th>
                            <th style={{ minWidth: "260px" }}>Project Title</th>
                            <th style={{ width: "85px", textAlign: "center" }}>Year</th>
                            <th style={{ width: "110px", textAlign: "center" }}>Attendance</th>
                            <th style={{ width: "210px" }}>Status / Remarks</th>
                            <th style={{ width: "110px", textAlign: "center" }}>Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredStudents.map((s, index) => {
                            const isPresent = !!attendanceState[s.student_id];
                            return (
                              <tr
                                key={s.student_id}
                                className={`attendance-row ${isPresent ? "row-present" : "row-absent"}`}
                                onClick={() => toggleAttendance(s.student_id)}
                              >
                                <td style={{ textAlign: "center" }} className="col-sno">
                                  {String(index + 1).padStart(2, "0")}
                                </td>
                                <td className="col-name">
                                  <div style={{ fontWeight: 700, color: "#0f172a", fontSize: "0.95rem" }}>{s.name}</div>
                                  {s.email && <div style={{ fontSize: "0.78rem", color: "#64748b", fontWeight: 400, marginTop: "2px" }}>{s.email}</div>}
                                </td>
                                <td className="col-vh">{s.vh_number}</td>
                                <td className="col-project" style={{ fontSize: "0.88rem", color: "#334155", fontWeight: 500, lineHeight: "1.4" }}>
                                  {s.project_title ? (
                                    <span>{s.project_title}</span>
                                  ) : (
                                    <span style={{ color: "#94a3b8", fontStyle: "italic", fontSize: "0.82rem" }}>No project assigned</span>
                                  )}
                                </td>
                                <td style={{ textAlign: "center" }} className="col-year">{s.year || "—"}</td>
                                <td style={{ textAlign: "center" }} className="col-checkbox" onClick={(e) => e.stopPropagation()}>
                                  <label className="checkbox-container">
                                    <input
                                      type="checkbox"
                                      checked={isPresent}
                                      onChange={() => toggleAttendance(s.student_id)}
                                    />
                                    <span className="custom-checkbox">
                                      {isPresent && <CheckSquare size={20} />}
                                    </span>
                                  </label>
                                </td>
                                <td className="col-remarks" onClick={(e) => e.stopPropagation()}>
                                  <textarea
                                    className="remarks-textarea"
                                    placeholder="Enter status / remarks..."
                                    rows="1"
                                    value={remarksState[s.student_id] || ""}
                                    onChange={(e) => handleRemarksChange(s.student_id, e.target.value)}
                                  />
                                </td>
                                <td style={{ textAlign: "center" }} onClick={(e) => e.stopPropagation()}>
                                  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "6px" }}>
                                    <button
                                      className="btn-edit-student"
                                      onClick={() => handleOpenEditModal(s)}
                                      title={`Edit ${s.name}`}
                                      style={{
                                        background: "rgba(59, 130, 246, 0.12)",
                                        color: "#2563eb",
                                        border: "1px solid rgba(37, 99, 235, 0.3)",
                                        borderRadius: "8px",
                                        padding: "7px 10px",
                                        cursor: "pointer",
                                        display: "inline-flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        transition: "all 0.2s ease"
                                      }}
                                    >
                                      <Edit size={16} />
                                    </button>

                                    <button
                                      className="btn-delete-student"
                                      onClick={() => handleDeletePortalStudent(s.student_id, s.name)}
                                      title={`Delete ${s.name}`}
                                      style={{
                                        background: "rgba(239, 68, 68, 0.12)",
                                        color: "#dc2626",
                                        border: "1px solid rgba(239, 68, 68, 0.3)",
                                        borderRadius: "8px",
                                        padding: "7px 10px",
                                        cursor: "pointer",
                                        display: "inline-flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        transition: "all 0.2s ease"
                                      }}
                                    >
                                      <Trash2 size={16} />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {/* BOTTOM SAVE / CANCEL & PDF DOWNLOAD BAR */}
                {students.length > 0 && (
                  <div className="glass-card footer-save-bar">
                    <button className="btn-cancel" onClick={() => setSelectedDept(null)}>
                      Cancel
                    </button>

                    <button className="btn-download-pdf-footer" onClick={handleDownloadPDF}>
                      <Download size={18} />
                      <span>Download PDF</span>
                    </button>

                    <button
                      className="btn-save-attendance"
                      onClick={handleSaveAttendance}
                      disabled={savingAttendance}
                    >
                      {savingAttendance ? (
                        <>
                          <RefreshCw size={18} className="spin-icon" />
                          <span>Saving Attendance...</span>
                        </>
                      ) : (
                        <>
                          <Save size={18} />
                          <span>Save Attendance</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 2: ADD STUDENT FORM SECTION                             */}
        {/* ============================================================ */}
        {activeTab === "add_student" && (
          <div className="tab-content-panel fade-in">
            <div className="glass-card add-student-form-card">
              <div className="form-title-box">
                <UserPlus size={28} className="accent-icon" />
                <div>
                  <h2>ADD IDEA LAB STUDENT</h2>
                  <p>Register a new student into the IDEA Lab attendance system</p>
                </div>
              </div>

              {formError && (
                <div className="form-error-banner">
                  <AlertCircle size={20} />
                  <span>{formError}</span>
                </div>
              )}

              <form onSubmit={handleAddStudentSubmit} className="add-student-form">
                <div className="form-grid">
                  {/* STUDENT NAME */}
                  <div className="form-field">
                    <label>Student Name *</label>
                    <input
                      type="text"
                      className="portal-input"
                      placeholder="Enter full student name"
                      value={newStudent.name}
                      onChange={(e) => setNewStudent({ ...newStudent, name: e.target.value })}
                      required
                    />
                  </div>

                  {/* VH NUMBER */}
                  <div className="form-field">
                    <label>VH Number *</label>
                    <input
                      type="text"
                      className="portal-input"
                      placeholder="e.g. VH12345"
                      value={newStudent.vh_number}
                      onChange={(e) => setNewStudent({ ...newStudent, vh_number: e.target.value })}
                      required
                    />
                  </div>

                  {/* DEPARTMENT */}
                  <div className="form-field">
                    <label>Department *</label>
                    <select
                      className="portal-input portal-select"
                      value={newStudent.department_id}
                      onChange={(e) => setNewStudent({ ...newStudent, department_id: e.target.value })}
                      required
                    >
                      <option value="">Select Department ▼</option>
                      {departments.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.code} — {d.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* YEAR */}
                  <div className="form-field">
                    <label>Year *</label>
                    <select
                      className="portal-input portal-select"
                      value={newStudent.academic_year_id}
                      onChange={(e) => setNewStudent({ ...newStudent, academic_year_id: e.target.value })}
                      required
                    >
                      <option value="">Select Year ▼</option>
                      {academicYears.map((ay) => (
                        <option key={ay.id} value={ay.id}>
                          {ay.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* EMAIL ID */}
                  <div className="form-field">
                    <label>Email ID *</label>
                    <input
                      type="email"
                      className="portal-input"
                      placeholder="student@example.com"
                      value={newStudent.email}
                      onChange={(e) => setNewStudent({ ...newStudent, email: e.target.value })}
                      required
                    />
                  </div>

                  {/* PROJECT TITLE */}
                  <div className="form-field">
                    <label>Project Title *</label>
                    <input
                      type="text"
                      className="portal-input"
                      placeholder="Enter student's project title"
                      value={newStudent.project_title}
                      onChange={(e) => setNewStudent({ ...newStudent, project_title: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="form-actions">
                  <button type="submit" className="btn-add-student" disabled={addingStudent}>
                    {addingStudent ? (
                      <>
                        <RefreshCw size={18} className="spin-icon" />
                        <span>Adding Student...</span>
                      </>
                    ) : (
                      <>
                        <UserPlus size={18} />
                        <span>Add Student</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>

      {/* EDIT STUDENT MODAL DIALOG */}
      {editModal.open && (
        <div className="ongoing-modal-overlay" onClick={() => setEditModal({ open: false, data: {}, saving: false, error: "" })}>
          <div 
            className="ongoing-modal-container" 
            style={{ maxWidth: "680px", padding: "2rem", background: "#ffffff", borderRadius: "24px" }} 
            onClick={(e) => e.stopPropagation()}
          >
            <button 
              className="ongoing-modal-close-btn" 
              onClick={() => setEditModal({ open: false, data: {}, saving: false, error: "" })}
            >
              <X size={20} />
            </button>

            <div style={{ marginBottom: "1.5rem" }}>
              <h2 style={{ fontSize: "1.5rem", fontWeight: 800, color: "#0f172a", margin: "0 0 4px 0" }}>
                Edit Student Details
              </h2>
              <p style={{ color: "#64748b", fontSize: "0.9rem", margin: 0 }}>
                Update information for student <strong>{editModal.data.name}</strong> ({editModal.data.vh_number})
              </p>
            </div>

            {editModal.error && (
              <div className="form-error-alert" style={{ marginBottom: "1.25rem" }}>
                <AlertCircle size={18} />
                <span>{editModal.error}</span>
              </div>
            )}

            <form onSubmit={handleUpdateStudentSubmit}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1.5rem" }}>
                {/* NAME */}
                <div className="form-field">
                  <label>Student Full Name *</label>
                  <input
                    type="text"
                    className="portal-input"
                    value={editModal.data.name}
                    onChange={(e) => setEditModal(prev => ({
                      ...prev,
                      data: { ...prev.data, name: e.target.value.toUpperCase() }
                    }))}
                    required
                  />
                </div>

                {/* VH NUMBER */}
                <div className="form-field">
                  <label>VH Number *</label>
                  <input
                    type="text"
                    className="portal-input"
                    value={editModal.data.vh_number}
                    onChange={(e) => setEditModal(prev => ({
                      ...prev,
                      data: { ...prev.data, vh_number: e.target.value.toUpperCase() }
                    }))}
                    required
                  />
                </div>

                {/* DEPARTMENT */}
                <div className="form-field">
                  <label>Department *</label>
                  <select
                    className="portal-input portal-select"
                    value={editModal.data.department_id}
                    onChange={(e) => setEditModal(prev => ({
                      ...prev,
                      data: { ...prev.data, department_id: e.target.value }
                    }))}
                    required
                  >
                    <option value="">Select Department ▼</option>
                    {departments.map((dept) => (
                      <option key={dept.id} value={dept.id}>
                        {dept.name} ({dept.code})
                      </option>
                    ))}
                  </select>
                </div>

                {/* ACADEMIC YEAR */}
                <div className="form-field">
                  <label>Academic Year *</label>
                  <select
                    className="portal-input portal-select"
                    value={editModal.data.academic_year_id}
                    onChange={(e) => setEditModal(prev => ({
                      ...prev,
                      data: { ...prev.data, academic_year_id: e.target.value }
                    }))}
                    required
                  >
                    <option value="">Select Year ▼</option>
                    {academicYears.map((ay) => (
                      <option key={ay.id} value={ay.id}>
                        {ay.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* EMAIL */}
                <div className="form-field">
                  <label>Email ID *</label>
                  <input
                    type="email"
                    className="portal-input"
                    value={editModal.data.email}
                    onChange={(e) => setEditModal(prev => ({
                      ...prev,
                      data: { ...prev.data, email: e.target.value }
                    }))}
                    required
                  />
                </div>

                {/* MOBILE NUMBER */}
                <div className="form-field">
                  <label>Mobile Number</label>
                  <input
                    type="text"
                    className="portal-input"
                    placeholder="Enter 10-digit mobile number"
                    value={editModal.data.mobile_number}
                    onChange={(e) => setEditModal(prev => ({
                      ...prev,
                      data: { ...prev.data, mobile_number: e.target.value }
                    }))}
                  />
                </div>

                {/* SECTION */}
                <div className="form-field">
                  <label>Section</label>
                  <input
                    type="text"
                    className="portal-input"
                    placeholder="e.g. A, B, C"
                    value={editModal.data.section}
                    onChange={(e) => setEditModal(prev => ({
                      ...prev,
                      data: { ...prev.data, section: e.target.value }
                    }))}
                  />
                </div>

                {/* PROJECT TITLE */}
                <div className="form-field">
                  <label>Project Title</label>
                  <input
                    type="text"
                    className="portal-input"
                    placeholder="Project title"
                    value={editModal.data.project_title}
                    onChange={(e) => setEditModal(prev => ({
                      ...prev,
                      data: { ...prev.data, project_title: e.target.value }
                    }))}
                  />
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "12px", paddingTop: "1rem", borderTop: "1px solid #e2e8f0" }}>
                <button
                  type="button"
                  className="action-btn btn-clear-all"
                  onClick={() => setEditModal({ open: false, data: {}, saving: false, error: "" })}
                  style={{ background: "#f1f5f9", color: "#475569", border: "1px solid #cbd5e1" }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="action-btn btn-mark-all"
                  disabled={editModal.saving}
                  style={{ background: "linear-gradient(135deg, #3b82f6, #2563eb)", color: "#ffffff", border: "none" }}
                >
                  {editModal.saving ? (
                    <>
                      <RefreshCw size={18} className="spin-icon" />
                      <span>Saving Changes...</span>
                    </>
                  ) : (
                    <>
                      <Save size={18} />
                      <span>Save Changes</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AttendancePortal;
