import { useState, useEffect, useCallback, useRef } from "react";
import { 
  Calendar, Users, FileCheck, QrCode, ClipboardList, 
  Download, Shield, ShieldAlert, RefreshCcw, Search, 
  Filter, CheckCircle, Clock, XCircle, FileText, ChevronDown
} from 'lucide-react';
import API_BASE_URL from "../../config/api";
import './AdminFeedback.css';

function AdminFeedback() {
  const [events, setEvents] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState("");
  const [feedbackList, setFeedbackList] = useState([]);
  
  // Frontend Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [qrVisible, setQrVisible] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [detailedFeedback, setDetailedFeedback] = useState([]);
  const [loadingDetails, setLoadingDetails] = useState(false);

  const [isEventDropdownOpen, setIsEventDropdownOpen] = useState(false);
  const eventDropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (eventDropdownRef.current && !eventDropdownRef.current.contains(event.target)) {
        setIsEventDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // --- ADVANCED LOGIC: ROTATING QR ---
  const [advancedSecurity, setAdvancedSecurity] = useState(false);
  const [qrToken, setQrToken] = useState("");
  const tokenIntervalRef = useRef(null);

  /* ================= FETCH EVENTS ================= */
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/events/list.php`);
        const result = await res.json();
        if (result.status === "success") {
          setEvents(result.data);
        }
      } catch (err) {
        console.error("Error fetching events:", err);
      }
    };
    fetchEvents();

    // Fetch initial security setting (Feedback specific)
    const fetchSecurityStatus = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/utils/system_settings.php?key=feedback_security`);
        const data = await res.json();
        setAdvancedSecurity(data.enabled);
      } catch (e) {
        console.error("Security fetch error:", e);
      }
    };
    fetchSecurityStatus();
  }, []);

  const toggleAdvancedSecurity = async () => {
    const newState = !advancedSecurity;
    try {
      const res = await fetch(`${API_BASE_URL}/api/utils/system_settings.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: 'feedback_security', enabled: newState })
      });
      const data = await res.json();
      if (data.status === "success") {
        setAdvancedSecurity(data.enabled);
        if (!data.enabled) {
          setQrToken("");
          if (tokenIntervalRef.current) clearInterval(tokenIntervalRef.current);
        }
      }
    } catch (err) {
      alert("Failed to update security logic.");
    }
  };

  const fetchToken = useCallback(async () => {
    if (!selectedEventId) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/attendance/get_qr_token.php?event_id=${selectedEventId}`);
      const data = await res.json();
      if (data.status === "success") {
        setQrToken(data.token);
      }
    } catch (e) {
      console.error("Feedback Token fetch fail");
    }
  }, [selectedEventId]);

  // Handle Token Rotation
  useEffect(() => {
    if (advancedSecurity && qrVisible && selectedEventId) {
      fetchToken();
      tokenIntervalRef.current = setInterval(fetchToken, 5000);
    } else {
      if (tokenIntervalRef.current) clearInterval(tokenIntervalRef.current);
    }
    return () => {
      if (tokenIntervalRef.current) clearInterval(tokenIntervalRef.current);
    };
  }, [advancedSecurity, qrVisible, selectedEventId, fetchToken]);


  const FEEDBACK_FORM_URL = `${API_BASE_URL}/feedback_form.php`;

  /* ================= FETCH FEEDBACK LIST ================= */
  const fetchFeedback = async (eventId) => {
    if (!eventId) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/feedback/list.php?event_id=${eventId}`);
      const result = await res.json();
      if (result.status === "success") {
        setFeedbackList(result.data);
        setLastSyncedAt(new Date().toLocaleString());
      }
    } catch (err) {
      console.error("Error fetching feedback:", err);
    }
  };

  useEffect(() => {
    if (selectedEventId) {
      fetchFeedback(selectedEventId);
      setSearchQuery("");
      setStatusFilter("all");
    } else {
      setFeedbackList([]);
    }
  }, [selectedEventId]);

  const fetchDetailedFeedback = async () => {
    if (!selectedEventId) return;
    setLoadingDetails(true);
    setIsModalOpen(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/feedback/details.php?event_id=${selectedEventId}`);
      const result = await res.json();
      if (result.status === "success") {
        setDetailedFeedback(result.data);
      }
    } catch (err) {
      console.error("Error fetching detailed feedback:", err);
    } finally {
      setLoadingDetails(false);
    }
  };

  const selectedEvent = events.find(
    (event) => event.id == selectedEventId
  );

  const feedbackSubmittedCount = feedbackList.filter(f => f.submitted == 1).length;
  const approvedTotal = feedbackList.length;

  const completionPercent =
    approvedTotal > 0
      ? Math.round((feedbackSubmittedCount / approvedTotal) * 100)
      : 0;

  // Filter Logic
  const filteredFeedback = feedbackList.filter((row) => {
    const matchesSearch = row.roll.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          row.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || 
                          (statusFilter === "submitted" && row.submitted == 1) ||
                          (statusFilter === "pending" && row.submitted != 1);
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="fb-container">
      {/* ================= HEADER SECTION ================= */}
      <div className="fb-header-wrapper">
        <div className="fb-header-content">
          <h1 className="fb-title">Feedback Management</h1>
          <p className="fb-subtitle">Monitor, manage, and analyze student feedback in real time.</p>
        </div>

        <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
          <div className="custom-select-container" ref={eventDropdownRef}>
            <div 
              className="custom-select-trigger"
              onClick={() => setIsEventDropdownOpen(!isEventDropdownOpen)}
            >
              <div style={{ display: "flex", alignItems: "center" }}>
                <Calendar size={16} style={{ color: "var(--fb-text-secondary)", marginRight: "8px" }} />
                <span>{selectedEvent ? selectedEvent.event_name : "Select Event..."}</span>
              </div>
              <ChevronDown size={16} style={{ color: "var(--fb-text-secondary)" }} />
            </div>
            {isEventDropdownOpen && (
              <div className="custom-select-menu">
                <div 
                  className="custom-select-item"
                  onClick={() => {
                    setSelectedEventId("");
                    setQrVisible(false);
                    setIsEventDropdownOpen(false);
                  }}
                >
                  Select Event...
                </div>
                {events.map((event) => (
                  <div 
                    key={event.id}
                    className={`custom-select-item ${selectedEventId == event.id ? 'active' : ''}`}
                    onClick={() => {
                      setSelectedEventId(event.id);
                      setQrVisible(false);
                      setIsEventDropdownOpen(false);
                    }}
                  >
                    {event.event_name}
                  </div>
                ))}
              </div>
            )}
          </div>

          {selectedEvent && (
            <div className={`fb-badge ${selectedEvent.status === "LIVE" ? "fb-badge-live" : selectedEvent.status === "Completed" ? "fb-badge-completed" : "fb-badge-default"}`}>
              {selectedEvent.status === "LIVE" && <div className="pulse-dot"></div>}
              {selectedEvent.status}
            </div>
          )}
        </div>
      </div>

      {selectedEvent ? (
        <>
          {/* ================= EVENT OVERVIEW CARD ================= */}
          <div className="fb-card">
            <div className="fb-overview-grid">
              <div className="fb-metric-item">
                <span className="label"><Calendar size={14} /> Event</span>
                <span className="value" style={{ color: "var(--fb-accent)" }}>{selectedEvent.event_name}</span>
              </div>
              <div className="fb-metric-item">
                <span className="label"><Clock size={14} /> Dates</span>
                <span className="value">{selectedEvent.start_date} to {selectedEvent.end_date}</span>
              </div>
              <div className="fb-metric-item">
                <span className="label"><Users size={14} /> Approved Students</span>
                <span className="value">{approvedTotal}</span>
              </div>
              <div className="fb-metric-item">
                <span className="label"><FileCheck size={14} /> Feedback Submitted</span>
                <span className="value">{feedbackSubmittedCount}</span>
              </div>
            </div>
          </div>

          {/* ================= SPLIT SECTION: OPERATIONS & METRICS ================= */}
          <div className="fb-split-grid">
            
            {/* Feedback Operations Center */}
            <div className="fb-card">
              <div className="fb-header-wrapper" style={{ marginBottom: "20px" }}>
                <h3 className="fb-section-title" style={{ margin: 0 }}><QrCode size={18} /> Feedback Tools</h3>
                <div style={{ display: "flex", gap: "8px" }}>
                  <button 
                    className={`fb-btn ${advancedSecurity ? "fb-btn-danger" : "fb-btn-secondary"}`}
                    onClick={toggleAdvancedSecurity}
                    style={{ height: "32px", fontSize: "12px" }}
                  >
                    {advancedSecurity ? <ShieldAlert size={14} /> : <Shield size={14} />}
                    {advancedSecurity ? "Stop Feedback Logic" : "Start Feedback Logic"}
                  </button>
                  <div className={`fb-badge ${advancedSecurity ? "fb-badge-live" : "fb-badge-default"}`}>
                    {advancedSecurity ? "Dynamic QR" : "Static QR"}
                  </div>
                </div>
              </div>

              <div className="fb-tools-grid">
                <div className="fb-tool-card" onClick={() => setQrVisible(true)}>
                  <div className="fb-tool-icon"><QrCode size={20} /></div>
                  <div>
                    <h4>{qrVisible ? "Refresh QR" : "Generate Event QR"}</h4>
                    <p>Create QR for this event</p>
                  </div>
                </div>
                
                <div className="fb-tool-card" onClick={fetchDetailedFeedback}>
                  <div className="fb-tool-icon"><ClipboardList size={20} /></div>
                  <div>
                    <h4>View Feedbacks</h4>
                    <p>View all submitted feedback</p>
                  </div>
                </div>

                <div className="fb-tool-card" onClick={() => window.open(`${API_BASE_URL}/api/feedback/report.php?event_id=${selectedEventId}`, '_blank')}>
                  <div className="fb-tool-icon" style={{ color: "var(--fb-success)", background: "rgba(16, 185, 129, 0.1)" }}>
                    <Download size={20} />
                  </div>
                  <div>
                    <h4>Download PDF Report</h4>
                    <p>Export feedback report</p>
                  </div>
                </div>
              </div>

              {/* QR Display Area */}
              {qrVisible && (
                <div style={{ marginTop: "24px", display: "flex", justifyContent: "center" }}>
                  <div style={{
                    padding: "20px", background: "#fff", borderRadius: "16px",
                    display: "flex", flexDirection: "column", alignItems: "center", gap: "12px",
                    boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.2)", maxWidth: "300px", animation: "fadeIn 0.3s ease-out"
                  }}>
                    {(() => {
                      const apiPath = API_BASE_URL.replace('/api', '');
                      let qrData = `${window.location.origin}${apiPath}/feedback_form.php?event_id=${selectedEventId}`;
                      if (advancedSecurity && qrToken) qrData += `&token=${qrToken}`;
                      return (
                        <>
                          <img src={`${API_BASE_URL}/api/utils/generate_qr.php?size=6&data=${encodeURIComponent(qrData)}`} alt="Feedback QR" style={{ borderRadius: "8px", width: "100%" }} />
                          {advancedSecurity && (
                            <div style={{ fontSize: "11px", color: "#7c3aed", fontWeight: "800", animation: "pulse-animation 1.5s infinite" }}>
                              ROTATING TOKEN ACTIVE
                            </div>
                          )}
                          <div style={{ fontSize: "12px", color: "#6b7280", textAlign: "center", lineHeight: "1.4" }}>
                            Active Feedback QR for: <br /><strong style={{ color: "#111827" }}>{selectedEvent.event_name}</strong>
                          </div>
                          <button 
                            className="fb-btn fb-btn-secondary" 
                            style={{ width: "100%", color: "#111827", borderColor: "#d1d5db" }}
                            onClick={() => window.open(`${API_BASE_URL}/api/utils/generate_qr.php?size=10&data=${encodeURIComponent(qrData)}`, '_blank')}
                          >
                            <Download size={14} /> Export HQ QR
                          </button>
                        </>
                      );
                    })()}
                  </div>
                </div>
              )}
            </div>

            {/* Analytics KPI Section */}
            <div className="fb-card">
              <h3 className="fb-section-title"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline></svg> Feedback Metrics</h3>
              
              <div className="fb-metrics-layout">
                <div style={{ display: "flex", flexDirection: "column", gap: "12px", flex: 1 }}>
                  <div className="fb-metric-box">
                    <div className="fb-tool-icon" style={{ background: "rgba(139, 92, 246, 0.1)", color: "var(--fb-purple)" }}><Users size={20} /></div>
                    <div>
                      <div className="val">{approvedTotal}</div>
                      <div className="lbl">Approved Students</div>
                    </div>
                  </div>
                  <div className="fb-metric-box">
                    <div className="fb-tool-icon"><FileCheck size={20} /></div>
                    <div>
                      <div className="val">{feedbackSubmittedCount}</div>
                      <div className="lbl">Feedback Submitted</div>
                    </div>
                  </div>
                </div>

                <div className="fb-metric-box" style={{ flex: 1, padding: "30px 20px" }}>
                  <div className="fb-progress-circle">
                    <svg width="100" height="100">
                      <circle className="fb-progress-bg" cx="50" cy="50" r="40" />
                      <circle 
                        className="fb-progress-value" 
                        cx="50" cy="50" r="40" 
                        style={{ 
                          strokeDasharray: 251, 
                          strokeDashoffset: 251 - (251 * completionPercent) / 100 
                        }} 
                      />
                    </svg>
                    <div className="fb-progress-text">{completionPercent}%</div>
                  </div>
                  <div className="lbl" style={{ marginTop: "16px" }}>Completion Rate</div>
                </div>
              </div>
            </div>

          </div>

          {/* ================= STUDENT SUBMISSION TABLE ================= */}
          <div className="fb-card" style={{ padding: 0 }}>
            <div style={{ padding: "24px", borderBottom: "1px solid var(--fb-border)" }}>
              <h3 className="fb-section-title" style={{ margin: 0, marginBottom: "20px" }}><ClipboardList size={18} /> Feedback Submission Summary</h3>
              
              <div className="fb-table-controls">
                <div className="fb-search">
                  <Search className="icon" size={16} />
                  <input 
                    type="text" 
                    placeholder="Search student or roll number..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                
                <div className="fb-select-wrapper" style={{ minWidth: "180px", height: "40px" }}>
                  <Filter size={16} style={{ color: "var(--fb-text-secondary)", marginRight: "8px" }} />
                  <select 
                    className="fb-select" 
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    <option value="all">All Status</option>
                    <option value="submitted">Submitted</option>
                    <option value="pending">Not Submitted</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="fb-table-container">
              <table className="fb-table">
                <thead>
                  <tr>
                    <th>Roll No</th>
                    <th>Student Name</th>
                    <th>Feedback Submitted</th>
                    <th>Submission Time</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredFeedback.length > 0 ? (
                    filteredFeedback.map((row, idx) => (
                      <tr key={idx}>
                        <td style={{ color: "var(--fb-text-secondary)" }}>{row.roll}</td>
                        <td style={{ fontWeight: "500" }}>{row.name}</td>
                        <td>
                          {row.submitted == 1 ? (
                            <span className="fb-status-pill submitted">Submitted</span>
                          ) : (
                            <span className="fb-status-pill pending">Not Submitted</span>
                          )}
                        </td>
                        <td style={{ color: "var(--fb-text-secondary)" }}>
                          {row.time ? (
                            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                              <Calendar size={12} /> {row.time}
                            </div>
                          ) : "—"}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="4">
                        <div className="fb-empty-state">
                          <FileText size={32} />
                          <h4>No Feedback Records Found</h4>
                          <p>Try adjusting your search or filter settings.</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* ================= SYNC & REPORTING CENTER ================= */}
          <div className="fb-card">
            <div className="fb-sync-footer">
              <div>
                <h3 className="fb-section-title" style={{ margin: "0 0 8px 0" }}><RefreshCcw size={18} /> Feedback Sync</h3>
                <div className="fb-sync-info">
                  <span>Last Synced: {lastSyncedAt || "Not synced yet"}</span>
                  {lastSyncedAt && <span className="fb-status-pill submitted" style={{ padding: "2px 8px", fontSize: "10px" }}>Synced</span>}
                </div>
              </div>
              <button className="fb-btn fb-btn-purple" onClick={() => fetchFeedback(selectedEventId)}>
                <RefreshCcw size={16} /> Sync Responses
              </button>
            </div>
          </div>
        </>
      ) : (
        /* ================= EMPTY STATE (NO EVENT SELECTED) ================= */
        <div className="fb-card" style={{ padding: "80px 20px" }}>
          <div className="fb-empty-state" style={{ border: "none" }}>
            <ClipboardList size={48} style={{ opacity: 0.2, marginBottom: "24px" }} />
            <h4 style={{ fontSize: "20px", marginBottom: "12px" }}>No Event Selected</h4>
            <p style={{ maxWidth: "400px", lineHeight: "1.5" }}>
              Please select an event from the dropdown above to view feedback metrics, generate QRs, and analyze student responses.
            </p>
          </div>
        </div>
      )}

      {/* ================= DETAILED FEEDBACK MODAL ================= */}
      {isModalOpen && (
        <div className="fb-modal-overlay">
          <div className="fb-modal-content">
            <div className="fb-modal-header">
              <div>
                <h2 style={{ fontSize: "20px", fontWeight: "700", margin: "0 0 4px 0" }}>Detailed Submissions</h2>
                <div style={{ fontSize: "13px", color: "var(--fb-text-secondary)" }}>Analysis: <span style={{ color: "var(--fb-accent)" }}>{selectedEvent?.event_name}</span></div>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)}
                style={{ background: "rgba(239, 68, 68, 0.1)", border: "none", color: "var(--fb-danger)", width: "32px", height: "32px", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}
              >
                <XCircle size={18} />
              </button>
            </div>

            <div className="fb-modal-body">
              {loadingDetails ? (
                <div className="fb-empty-state" style={{ border: "none", height: "100%" }}>
                  <RefreshCcw size={32} className="pulse-dot" style={{ animation: "pulse-animation 1s infinite" }} />
                  <h4>Loading Data...</h4>
                </div>
              ) : detailedFeedback.length === 0 ? (
                <div className="fb-empty-state" style={{ border: "none", height: "100%" }}>
                  <FileText size={32} />
                  <h4>No Detailed Feedback Found</h4>
                </div>
              ) : (
                <table className="fb-table fb-modal-table">
                  <thead style={{ position: "sticky", top: 0, zIndex: 10 }}>
                    <tr>
                      <th>Student Info</th>
                      <th>Ratings (1-5)</th>
                      <th>Suggestions / Insights</th>
                    </tr>
                  </thead>
                  <tbody>
                    {detailedFeedback.map((f, i) => (
                      <tr key={i}>
                        <td style={{ verticalAlign: "top" }}>
                          <div style={{ fontWeight: "600", color: "var(--fb-text-primary)" }}>{f.student_name}</div>
                          <div style={{ fontSize: "12px", color: "var(--fb-accent)", margin: "4px 0" }}>{f.roll_number}</div>
                          <div style={{ fontSize: "11px", color: "var(--fb-text-secondary)" }}>{f.department_name}</div>
                        </td>
                        <td style={{ verticalAlign: "top" }}>
                          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", fontSize: "12px" }}>
                            <div style={{ background: "rgba(255,255,255,0.03)", padding: "6px 10px", borderRadius: "6px" }}>Content: <strong style={{ color: "var(--fb-success)" }}>{f.content_quality}</strong></div>
                            <div style={{ background: "rgba(255,255,255,0.03)", padding: "6px 10px", borderRadius: "6px" }}>Speaker: <strong style={{ color: "var(--fb-success)" }}>{f.speaker_effectiveness}</strong></div>
                            <div style={{ background: "rgba(255,255,255,0.03)", padding: "6px 10px", borderRadius: "6px" }}>Org: <strong style={{ color: "var(--fb-success)" }}>{f.organization_rating}</strong></div>
                            <div style={{ background: "rgba(255,255,255,0.03)", padding: "6px 10px", borderRadius: "6px" }}>Venue: <strong style={{ color: "var(--fb-success)" }}>{f.venue_facilities}</strong></div>
                            <div style={{ background: "rgba(255,255,255,0.03)", padding: "6px 10px", borderRadius: "6px" }}>Duration: <strong style={{ color: "var(--fb-success)" }}>{f.duration_appropriate}</strong></div>
                            <div style={{ background: "rgba(59, 130, 246, 0.1)", border: "1px solid rgba(59, 130, 246, 0.2)", padding: "6px 10px", borderRadius: "6px" }}>Overall: <strong style={{ color: "var(--fb-accent)" }}>{f.overall_satisfaction}</strong></div>
                          </div>
                        </td>
                        <td style={{ verticalAlign: "top" }}>
                          <div style={{ fontSize: "13px", color: "var(--fb-text-secondary)", lineHeight: "1.6" }}>
                            {f.liked_most && <div style={{ marginBottom: "8px" }}><strong style={{ color: "var(--fb-success)" }}>Liked:</strong> {f.liked_most}</div>}
                            {f.topics_learned && <div style={{ marginBottom: "8px" }}><strong style={{ color: "var(--fb-purple)" }}>Learned:</strong> {f.topics_learned}</div>}
                            {f.future_topics && <div style={{ marginBottom: "8px" }}><strong style={{ color: "var(--fb-warning)" }}>Future:</strong> {f.future_topics}</div>}
                            {!f.liked_most && !f.topics_learned && !f.future_topics && <span style={{ opacity: 0.5 }}>No text comments provided</span>}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
            
            <div style={{ padding: "20px 24px", borderTop: "1px solid var(--fb-border)", display: "flex", justifyContent: "flex-end", background: "var(--fb-surface-secondary)" }}>
              <button className="fb-btn fb-btn-secondary" onClick={() => setIsModalOpen(false)}>Close Window</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default AdminFeedback;