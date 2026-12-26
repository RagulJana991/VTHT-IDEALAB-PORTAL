import { useState, useEffect, useCallback, useRef } from "react";
import { 
  Users, ClipboardList, ShieldCheck, BarChart3, Lock, Unlock, 
  RefreshCw, Download, Expand, Calendar, Activity, FileText,
  CheckCircle2, XCircle, Search, Filter, ShieldAlert,
  Wifi, Zap, PlayCircle, StopCircle, Check, AlertCircle, ChevronLeft, ChevronRight, MoreHorizontal, Clock,
  ChevronDown
} from "lucide-react";

import API_BASE_URL from "../../config/api";
import { formatDateTime } from "../../utils/dateUtils";

function AdminAttendance() {
  const [events, setEvents] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState("");
  const [attendanceList, setAttendanceList] = useState([]);

  const [qrVisible, setQrVisible] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState(null);
  const [showLockModal, setShowLockModal] = useState(false);
  const [attendanceLocked, setAttendanceLocked] = useState(false);

  const [selectedSessionDate, setSelectedSessionDate] = useState("");
  const [selectedSessionType, setSelectedSessionType] = useState("FN");
  
  const [searchQuery, setSearchQuery] = useState("");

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

  // --- ADVANCED LOGIC: QR CONTROLLER ---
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

    // Fetch initial security setting (Attendance specific)
    const fetchSecurityStatus = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/utils/system_settings.php?key=attendance_security`);
        const data = await res.json();
        setAdvancedSecurity(data.enabled);
      } catch (e) {
        console.error("Security fetch error:", e);
      }
    };
    fetchSecurityStatus();
  }, []);

  const fetchAttendance = useCallback(async (eventId) => {
    if (!eventId) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/attendance/list.php?event_id=${eventId}`);
      const result = await res.json();
      if (result.status === "success") {
        setAttendanceList(result.data);
        setLastSyncedAt(new Date().toLocaleString());
      }
    } catch (err) {
      console.error("Error fetching attendance:", err);
    }
  }, []);

  const selectedEvent = events.find(
    (event) => event.id == selectedEventId
  );

  const isLocked = attendanceLocked || selectedEvent?.status === "Locked";

  const submissionsCount = attendanceList.filter(a => a.submitted == 1).length;
  const approvedTotal = attendanceList.length;

  const attendancePercent =
    approvedTotal > 0
      ? Math.round((submissionsCount / approvedTotal) * 100)
      : 0;

  const filteredAttendanceList = attendanceList.filter(row => 
    row.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    row.roll.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSync = () => {
    fetchAttendance(selectedEventId);
  };

  const handleUpdateStatus = async (newStatus) => {
    if (!selectedEventId) return;
    try {
      const response = await fetch(`${API_BASE_URL}/api/events/update_status.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          event_id: selectedEventId,
          status: newStatus
        })
      });

      const result = await response.json();
      if (result.status === "success") {
        alert(result.message);
        // Refresh events to get updated status
        const resEvents = await fetch(`${API_BASE_URL}/api/events/list.php`);
        const resultEvents = await resEvents.json();
        if (resultEvents.status === "success") {
          setEvents(resultEvents.data);
        }
      } else {
        alert("Failed: " + result.message);
      }
    } catch (error) {
      alert("Error updating status");
      console.error(error);
    }
  };

  const confirmLockAttendance = () => {
    handleUpdateStatus('Locked');
    setShowLockModal(false);
  };

  const toggleAdvancedSecurity = async () => {
    const newState = !advancedSecurity;
    try {
      const res = await fetch(`${API_BASE_URL}/api/utils/system_settings.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: 'attendance_security', enabled: newState })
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
      console.error("Token fetch fail");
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

  const getEventSessions = () => {
    if (!selectedEvent) return [];
    const sessions = [];
    const start = new Date(selectedEvent.start_date);
    const end = new Date(selectedEvent.end_date);

    // Safety break to prevent infinite loops if dates are invalid
    let count = 0;
    for (let d = new Date(start); d <= end && count < 31; d.setDate(d.getDate() + 1)) {
      const dateStr = d.toISOString().split('T')[0];
      const displayDate = d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });

      sessions.push({ date: dateStr, displayDate, type: 'FN', label: 'Forenoon' });
      sessions.push({ date: dateStr, displayDate, type: 'AN', label: 'Afternoon' });
      count++;
    }
    return sessions;
  };

  const eventSessions = getEventSessions();

  // Circular progress math
  const radius = 60;
  const circumference = radius * 2 * Math.PI;
  const strokeDashoffset = circumference - (attendancePercent / 100) * circumference;

  return (
    <div className="attendance-dashboard">
      {/* HEADER SECTION */}
      <div className="header-banner">
        <div className="header-content">
          <div className="header-titles">
            <div className="header-icon-box">
              <ShieldCheck size={32} color="#3B82F6" />
            </div>
            <div>
              <h1 className="header-title">Attendance Management</h1>
              <p className="header-subtitle">Smart QR Attendance Monitoring</p>
            </div>
          </div>
          
          <div className="header-actions">
            <div className="custom-select-container" ref={eventDropdownRef}>
              <div 
                className="custom-select-trigger"
                onClick={() => setIsEventDropdownOpen(!isEventDropdownOpen)}
              >
                <span>{selectedEvent ? selectedEvent.event_name : "Select Event Database..."}</span>
                <ChevronDown size={16} style={{ color: "#94A3B8" }} />
              </div>
              {isEventDropdownOpen && (
                <div className="custom-select-menu">
                  <div 
                    className="custom-select-item"
                    onClick={() => {
                      setSelectedEventId("");
                      setQrVisible(false);
                      setLastSyncedAt(null);
                      setAttendanceLocked(false);
                      setSearchQuery("");
                      setAttendanceList([]);
                      setIsEventDropdownOpen(false);
                    }}
                  >
                    Select Event Database...
                  </div>
                  {events.map((event) => (
                    <div 
                      key={event.id}
                      className={`custom-select-item ${selectedEventId == event.id ? 'active' : ''}`}
                      onClick={() => {
                        const eventId = event.id;
                        setSelectedEventId(eventId);
                        setSelectedSessionDate(event.start_date);
                        setQrVisible(false);
                        setLastSyncedAt(null);
                        setAttendanceLocked(false);
                        setSearchQuery("");
                        fetchAttendance(eventId);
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
              <div className={`status-badge ${isLocked ? 'status-locked' : selectedEvent.status === 'LIVE' ? 'status-active live-pulse' : 'status-warning'}`}>
                {isLocked ? <Lock size={16} /> : <Activity size={16} />}
                {isLocked ? "Registration Closed" : selectedEvent.status}
              </div>
            )}
          </div>
        </div>
        <div className="sync-status-small">
           <RefreshCw size={14} className={lastSyncedAt ? "" : "spin-slow"}/>
           <span>Last Synced: {lastSyncedAt || "Awaiting Event Selection"}</span>
        </div>
      </div>

      {selectedEvent ? (
        <>
          {/* KPI CARDS SECTION */}
          <div className="kpi-grid">
            <div className="kpi-card">
              <div className="kpi-icon-wrap blue-glow">
                <Users size={24} color="#3B82F6" />
              </div>
              <div className="kpi-info">
                <span className="kpi-label">Approved Students</span>
                <span className="kpi-value">{approvedTotal}</span>
                <span className="kpi-subtext">Total approved for event</span>
              </div>
            </div>
            
            <div className="kpi-card">
              <div className="kpi-icon-wrap green-glow">
                <ClipboardList size={24} color="#10B981" />
              </div>
              <div className="kpi-info">
                <span className="kpi-label">Form Submissions</span>
                <span className="kpi-value">{submissionsCount}</span>
                <span className="kpi-subtext">Students who submitted</span>
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-icon-wrap purple-glow">
                <ShieldCheck size={24} color="#8B5CF6" />
              </div>
              <div className="kpi-info">
                <span className="kpi-label">Attendance Count</span>
                <span className="kpi-value">{submissionsCount}</span>
                <span className="kpi-subtext">Verified present</span>
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-icon-wrap amber-glow">
                <BarChart3 size={24} color="#F59E0B" />
              </div>
              <div className="kpi-info">
                <span className="kpi-label">Attendance Rate</span>
                <span className="kpi-value">{attendancePercent}%</span>
                <span className="kpi-subtext">Overall engagement</span>
              </div>
            </div>
          </div>

          {/* EVENT DETAILS */}
          <div className="glass-panel event-details-panel">
            <div className="ed-header">
              <FileText size={20} color="#3B82F6"/>
              <h2>Event Details</h2>
            </div>
            <div className="ed-grid">
              <div className="ed-item">
                <span className="ed-label">Event Name</span>
                <span className="ed-val text-accent">{selectedEvent.event_name}</span>
              </div>
              <div className="ed-divider"></div>
              <div className="ed-item">
                <span className="ed-label"><Calendar size={14}/> Event Dates</span>
                <span className="ed-val">{formatDateTime(selectedEvent.start_date)}<br/>to {formatDateTime(selectedEvent.end_date)}</span>
              </div>
              <div className="ed-divider"></div>
              <div className="ed-item">
                <span className="ed-label"><Users size={14}/> Approved Students</span>
                <span className="ed-val">{approvedTotal}</span>
              </div>
              <div className="ed-divider"></div>
              <div className="ed-item">
                <span className="ed-label"><ClipboardList size={14}/> Form Submissions</span>
                <span className="ed-val">{submissionsCount}</span>
              </div>
            </div>
          </div>

          {/* TOP ROW: SECURITY ENGINE & LIFECYCLE CONTROLS (50/50 SPLIT) */}
          <div className="dashboard-grid col-2 mb-6">
            {/* ATTENDANCE SECURITY ENGINE */}
            <div className={`glass-panel security-engine ${advancedSecurity ? 'security-active' : ''}`}>
              <div className="se-header">
                <div className="se-title">
                  <ShieldAlert size={20} color={advancedSecurity ? "#10B981" : "#94A3B8"}/>
                  <h2>Attendance Security Engine</h2>
                  <span className={`live-badge ${advancedSecurity ? 'bg-success' : 'bg-danger'}`}>
                    {advancedSecurity ? "LIVE" : "STOPPED"}
                  </span>
                </div>
                <div className={`status-pill ${advancedSecurity ? 'status-active live-pulse' : 'status-danger'}`}>
                  <div className="status-dot"></div>
                  {advancedSecurity ? "LIVE: Rotating QR" : "STOPPED: Static QR"}
                </div>
              </div>
              
              <div className="se-body">
                <div className="se-illustration">
                  <div className={`shield-rings ${advancedSecurity ? 'rings-active' : ''}`}>
                    <div className="shield-icon-center">
                      {advancedSecurity ? <Lock size={32} color="#10B981"/> : <Unlock size={32} color="#EF4444"/>}
                    </div>
                  </div>
                </div>

                <div className="se-details">
                  <div className="se-control">
                    <h3>Start/Stop Attendance Logic</h3>
                    <button 
                      className={`btn-action-card ${advancedSecurity ? 'btn-danger' : 'btn-primary'}`}
                      onClick={toggleAdvancedSecurity}
                    >
                      {advancedSecurity ? <StopCircle size={18}/> : <PlayCircle size={18}/>}
                      {advancedSecurity ? "Stop Logic (Make Static)" : "Start Logic (Make Dynamic)"}
                    </button>
                  </div>

                  <div className="se-metrics">
                    <div className="se-metric-item">
                      <Activity size={16} color={advancedSecurity ? "#10B981" : "#94A3B8"}/>
                      <div>
                        <span className="se-m-label">STATUS</span>
                        <span className={`se-m-val ${advancedSecurity ? 'text-success' : ''}`}>
                          {advancedSecurity ? "Attendance logic is LIVE" : "System logic STOPPED"}
                        </span>
                      </div>
                    </div>
                    <div className="se-metric-item">
                      <Clock size={16} color={advancedSecurity ? "#3B82F6" : "#94A3B8"}/>
                      <div>
                        <span className="se-m-label">SCAN WINDOW</span>
                        <span className="se-m-val">{advancedSecurity ? "5 Seconds" : "Unlimited"}</span>
                      </div>
                    </div>
                    <div className="se-metric-item">
                      <ShieldCheck size={16} color={advancedSecurity ? "#10B981" : "#94A3B8"}/>
                      <div>
                        <span className="se-m-label">PROXY PROTECTION</span>
                        <span className={`se-m-val ${advancedSecurity ? 'text-success' : 'text-danger'}`}>
                          {advancedSecurity ? "ACTIVE" : "DISABLED"}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="se-footer">
                <Zap size={14} color="#F59E0B"/>
                {advancedSecurity 
                ? "Attendance logic is LIVE. Student scan window is 5 seconds. Proxy protection ACTIVE."
                : "Attendance logic is STOPPED. Standard static QR URLs are being used."}
              </div>
            </div>

            {/* EVENT LIFECYCLE CONTROLS */}
            <div className="glass-panel lifecycle-panel">
              <div className="lc-header">
                <div className="se-title">
                  <Zap size={20} color="#3B82F6"/>
                  <h2>Event Lifecycle Controls</h2>
                </div>
              </div>

              <div className="lc-body">
                <div className="lc-illustration">
                  <div className="calendar-rings">
                    <div className="calendar-icon-center">
                      <Calendar size={40} color="#3B82F6" className="calendar-icon" />
                      <div className="clock-badge">
                        <Clock size={16} color="#fff" />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="lc-details">
                  <button 
                    className="btn-action-card btn-primary-gradient"
                    disabled={selectedEvent.status === "LIVE" || selectedEvent.status === "Completed" || selectedEvent.status === "Archived"}
                    onClick={() => handleUpdateStatus('LIVE')}
                  >
                    <PlayCircle size={24} className="action-icon" />
                    <div className="action-texts">
                      <span className="action-title">Open Attendance</span>
                      <span className="action-sub">Start accepting attendance</span>
                    </div>
                  </button>
                  
                  <button 
                    className="btn-action-card btn-dark-glass"
                    disabled={selectedEvent.status !== "LIVE"}
                    onClick={() => setShowLockModal(true)}
                  >
                    <Lock size={24} className="action-icon" />
                    <div className="action-texts">
                      <span className="action-title">Lock Attendance (Stop)</span>
                      <span className="action-sub">Stop and lock attendance</span>
                    </div>
                  </button>

                  <div className="lc-status-card">
                    <div className={`status-dot ${selectedEvent.status === 'LIVE' ? 'dot-success' : 'dot-neutral'}`}></div>
                    <div className="status-texts">
                      <span className="lc-s-label">ATTENDANCE STATUS</span>
                      <span className={`lc-s-val ${selectedEvent.status === 'LIVE' ? 'text-success' : ''}`}>
                        {selectedEvent.status === "LIVE" ? "Currently Open" : selectedEvent.status || "Closed"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* MAIN GRID: QR & METRICS */}
          <div className="dashboard-grid col-2">
            
            {/* QR GENERATOR */}
            <div className="glass-panel qr-panel">
              <div className="qp-header">
                <div className="qp-title">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#3B82F6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><rect x="7" y="7" width="3" height="3"></rect><rect x="14" y="7" width="3" height="3"></rect><rect x="7" y="14" width="3" height="3"></rect><rect x="14" y="14" width="3" height="3"></rect></svg>
                  <h2>Attendance QR Generator</h2>
                </div>
              </div>

              <div className="session-tabs">
                {eventSessions.map((session, idx) => {
                  const isActive = (selectedSessionDate || selectedEvent.start_date) === session.date && selectedSessionType === session.type;
                  return (
                    <div
                      key={idx}
                      className={`session-tab ${isActive ? 'active' : ''}`}
                      onClick={() => {
                        setSelectedSessionDate(session.date);
                        setSelectedSessionType(session.type);
                        setQrVisible(true);
                      }}
                    >
                      <span className="st-date">{session.displayDate}</span>
                      <span className="st-label">{session.label}</span>
                      <span className="st-type">({session.type})</span>
                    </div>
                  );
                })}
              </div>

              <div className="qr-display-area">
                {qrVisible ? (
                  <div className={`qr-container ${advancedSecurity ? 'qr-glow' : ''}`}>
                    {(() => {
                      const apiPath = API_BASE_URL.replace('/api', '');
                      let qrData = `${window.location.origin}${apiPath}/attendance_form.php?event_id=${selectedEventId}`;
                      qrData += `&date=${selectedSessionDate || selectedEvent.start_date}&session=${selectedSessionType}`;
                      
                      if (advancedSecurity && qrToken) {
                        qrData += `&token=${qrToken}`;
                      }
                      
                      const qrUrl = `${API_BASE_URL}/api/utils/generate_qr.php?size=6&data=${encodeURIComponent(qrData)}`;
                      
                      return (
                        <>
                          <div className="qr-image-wrapper">
                             <img src={qrUrl} alt="Attendance QR" className="qr-image"/>
                          </div>
                          
                          {advancedSecurity && (
                            <div className="dynamic-token-badge">
                              <Zap size={14} fill="#10B981" color="#10B981"/> DYNAMIC TOKEN ACTIVE
                            </div>
                          )}
                          
                          <p className="qr-helper">
                            {advancedSecurity ? "Token refreshes every 5 seconds" : "Static QR Code"}
                          </p>

                          <div className="qr-actions">
                            <button className="btn btn-secondary btn-sm" onClick={() => {
                                const exportQrUrl = `${API_BASE_URL}/api/utils/generate_qr.php?size=10&data=${encodeURIComponent(qrData)}`;
                                window.open(exportQrUrl, '_blank');
                              }}>
                              <Expand size={16}/> Fullscreen QR
                            </button>
                            <button className="btn btn-secondary btn-sm" onClick={() => window.open(qrData, '_blank')}>
                              <Download size={16}/> Download QR
                            </button>
                          </div>
                        </>
                      );
                    })()}
                  </div>
                ) : (
                  <div className="qr-empty-state">
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#334155" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><rect x="7" y="7" width="3" height="3"></rect><rect x="14" y="7" width="3" height="3"></rect><rect x="7" y="14" width="3" height="3"></rect><rect x="14" y="14" width="3" height="3"></rect></svg>
                    <p>Select a session tab above to generate the attendance QR code</p>
                  </div>
                )}
              </div>
            </div>

            {/* LIVE METRICS */}
            <div className="glass-panel metrics-panel">
               <div className="mp-header">
                 <div className="qp-title">
                   <Activity size={24} color="#3B82F6"/>
                   <h2>Live Attendance Metrics</h2>
                 </div>
                 <button 
                   className="btn btn-secondary btn-sm"
                   onClick={() => window.open(`${API_BASE_URL}/api/attendance/export_attendance_pdf.php?event_id=${selectedEventId}`, '_blank')}
                   disabled={attendanceList.length === 0}
                 >
                   <Download size={16}/> Download Attendance (PDF)
                 </button>
               </div>

               <div className="metrics-content">
                  <div className="progress-ring-container">
                    <svg className="progress-ring" height="160" width="160">
                      <circle
                        stroke="rgba(255,255,255,0.05)"
                        strokeWidth="12"
                        fill="transparent"
                        r={radius}
                        cx="80"
                        cy="80"
                      />
                      <circle
                        className="progress-ring__circle"
                        stroke="#3B82F6"
                        strokeWidth="12"
                        strokeLinecap="round"
                        fill="transparent"
                        r={radius}
                        cx="80"
                        cy="80"
                        style={{ strokeDasharray: `${circumference} ${circumference}`, strokeDashoffset }}
                      />
                    </svg>
                    <div className="progress-ring-text">
                      <span className="pr-value">{attendancePercent}%</span>
                      <span className="pr-label">Attendance</span>
                    </div>
                  </div>

                  <div className="metrics-list">
                    <div className="ml-item">
                      <div className="ml-icon blue-bg"><Users size={16}/></div>
                      <span className="ml-label">Approved Students</span>
                      <span className="ml-value">{approvedTotal}</span>
                    </div>
                    <div className="ml-item">
                      <div className="ml-icon green-bg"><ClipboardList size={16}/></div>
                      <span className="ml-label">Form Submitted</span>
                      <span className="ml-value">{submissionsCount}</span>
                    </div>
                    <div className="ml-item">
                      <div className="ml-icon purple-bg"><ShieldCheck size={16}/></div>
                      <span className="ml-label">Attendance Count</span>
                      <span className="ml-value">{submissionsCount}</span>
                    </div>
                    <div className="ml-item">
                      <div className="ml-icon amber-bg"><BarChart3 size={16}/></div>
                      <span className="ml-label">Attendance Rate</span>
                      <span className="ml-value">{attendancePercent}%</span>
                    </div>
                  </div>
               </div>
            </div>

          </div>

          {/* ATTENDANCE TABLE */}
          <div className="glass-panel table-panel">
            <div className="tp-header">
              <div className="qp-title">
                <Users size={24} color="#3B82F6"/>
                <h2>Current Combined Attendance Status</h2>
              </div>
              <div className="tp-actions">
                <div className="search-box">
                  <Search size={16} color="#94A3B8"/>
                  <input 
                    type="text" 
                    placeholder="Search student..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <button className="btn btn-icon"><Filter size={18}/></button>
                <button className="btn btn-icon"><MoreHorizontal size={18}/></button>
              </div>
            </div>

            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Roll No</th>
                    <th>Student Name</th>
                    <th style={{textAlign: 'center'}}>Form Submitted</th>
                    <th style={{textAlign: 'center'}}>Attendance Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAttendanceList.length > 0 ? (
                    filteredAttendanceList.map((row, idx) => (
                      <tr key={idx}>
                        <td className="font-mono text-secondary">{row.roll}</td>
                        <td className="font-semibold text-primary">{row.name}</td>
                        <td style={{textAlign: 'center'}}>
                          {row.submitted == 1 ? 
                            <CheckCircle2 size={20} color="#10B981" style={{margin: '0 auto'}}/> : 
                            <XCircle size={20} color="#64748B" style={{margin: '0 auto'}}/>
                          }
                        </td>
                        <td style={{textAlign: 'center'}}>
                           <div className={`status-pill ${row.attendance_status === "Present" ? 'pill-success' : 'pill-warning'}`}>
                             {row.attendance_status === "Present" ? "Present" : "Absent"}
                           </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="4" className="table-empty">
                        <div className="empty-state">
                          <Users size={48} color="#334155"/>
                          <p>No data available</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            
            <div className="table-pagination">
               <span className="text-secondary">Rows per page:</span>
               <select className="select-dark select-sm">
                 <option>10</option>
                 <option>25</option>
                 <option>50</option>
               </select>
               <span className="text-secondary ml-auto">0 of 0</span>
               <div className="pagination-controls">
                 <button className="btn-icon"><ChevronLeft size={16}/></button>
                 <button className="btn-icon"><ChevronRight size={16}/></button>
               </div>
            </div>
          </div>

          {/* SYNC CENTER */}
          <div className="glass-panel sync-panel">
             <div className="sync-left">
               <RefreshCw size={24} color="#3B82F6"/>
               <div>
                 <h2>Attendance Sync</h2>
                 <p>Keep your attendance data synchronized</p>
               </div>
             </div>
             
             <div className="sync-center">
               <span className="sc-label">Last Synced</span>
               <span className="sc-time">{lastSyncedAt || "Not yet synced"}</span>
               {lastSyncedAt && <div className="sc-status"><Check size={12}/> Successful</div>}
             </div>

             <div className="sync-right">
               <button className="btn btn-primary" disabled={isLocked} onClick={handleSync}>
                 <RefreshCw size={18} className={!lastSyncedAt ? "spin-slow" : ""}/> Sync Responses
               </button>
             </div>
          </div>
        </>
      ) : (
        <div className="global-empty-state">
           <Calendar size={64} color="#1E293B"/>
           <h2>No Event Selected</h2>
           <p>Please select an event from the dropdown above to manage attendance.</p>
        </div>
      )}

      {/* LOCK CONFIRMATION MODAL */}
      {showLockModal && (
        <div className="modal-overlay">
          <div className="glass-modal">
            <div className="modal-icon"><AlertCircle size={32} color="#EF4444"/></div>
            <h3>Lock Attendance?</h3>
            <p>
              No further submissions will be accepted. Attendance will become read-only. You should usually do this before starting feedback.
            </p>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setShowLockModal(false)}>
                Cancel
              </button>
              <button className="btn btn-danger" onClick={confirmLockAttendance}>
                Confirm Lock
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STYLES */}
      <style>
        {`
          /* GLOBAL DASHBOARD STYLES */
          .attendance-dashboard {
            background-color: #081224;
            background-image: radial-gradient(circle at top right, rgba(29, 78, 216, 0.15), transparent 40%),
                              radial-gradient(circle at bottom left, rgba(16, 185, 129, 0.05), transparent 40%);
            min-height: calc(100vh - 64px);
            padding: 32px;
            border-radius: 24px;
            overflow: hidden;
            font-family: 'Inter', system-ui, -apple-system, sans-serif;
            color: #fff;
            box-sizing: border-box;
            display: flex;
            flex-direction: column;
            gap: 24px;
          }
          
          .attendance-dashboard * {
            box-sizing: border-box;
          }

          /* GLASS PANELS */
          .glass-panel {
            background: #101B31;
            border: 1px solid rgba(255, 255, 255, 0.05);
            border-radius: 20px;
            padding: 24px;
            box-shadow: 0 10px 30px -10px rgba(0, 0, 0, 0.5);
            backdrop-filter: blur(12px);
            -webkit-backdrop-filter: blur(12px);
            transition: transform 0.3s ease, box-shadow 0.3s ease, border-color 0.3s ease;
          }
          
          .glass-panel:hover {
            border-color: rgba(255, 255, 255, 0.1);
            box-shadow: 0 10px 40px -10px rgba(0, 0, 0, 0.6);
          }

          /* TYPOGRAPHY */
          .text-primary { color: #F8FAFC; }
          .text-secondary { color: #94A3B8; }
          .text-accent { color: #3B82F6; }
          .font-mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
          .font-semibold { font-weight: 600; }
          
          h2 { font-size: 18px; font-weight: 600; margin: 0; color: #F8FAFC; }
          p { margin: 0; }

          /* BUTTONS */
          .btn {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            padding: 10px 20px;
            border-radius: 10px;
            font-size: 14px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.2s ease;
            border: none;
            font-family: inherit;
          }
          .btn-sm { padding: 8px 16px; font-size: 13px; }
          
          .btn-primary {
            background: linear-gradient(135deg, #2563EB, #1D4ED8);
            color: white;
            box-shadow: 0 4px 14px 0 rgba(37, 99, 235, 0.3);
          }
          .btn-primary:hover:not(:disabled) {
            transform: translateY(-2px);
            box-shadow: 0 6px 20px rgba(37, 99, 235, 0.5);
          }
          
          .btn-secondary {
            background: rgba(255, 255, 255, 0.05);
            border: 1px solid rgba(255, 255, 255, 0.1);
            color: #E2E8F0;
          }
          .btn-secondary:hover:not(:disabled) {
            background: rgba(255, 255, 255, 0.1);
            transform: translateY(-2px);
          }
          
          .btn-danger {
            background: rgba(239, 68, 68, 0.15);
            border: 1px solid rgba(239, 68, 68, 0.3);
            color: #FCA5A5;
          }
          .btn-danger:hover:not(:disabled) {
            background: rgba(239, 68, 68, 0.25);
          }
          
          .btn:disabled {
            opacity: 0.5;
            cursor: not-allowed;
            transform: none !important;
          }
          
          .btn-icon {
            background: transparent;
            border: 1px solid rgba(255, 255, 255, 0.1);
            color: #94A3B8;
            width: 36px; height: 36px;
            border-radius: 8px;
            display: flex; align-items: center; justify-content: center;
            cursor: pointer; transition: all 0.2s;
          }
          .btn-icon:hover { background: rgba(255,255,255,0.05); color: #fff; }

          /* FORMS & INPUTS */
          .custom-select-container {
            position: relative;
            min-width: 280px;
            z-index: 1000;
          }
          .custom-select-trigger {
            display: flex;
            align-items: center;
            justify-content: space-between;
            background: #0f172a;
            border: 1px solid rgba(255, 255, 255, 0.15);
            color: white;
            padding: 10px 16px;
            border-radius: 10px;
            font-size: 14px;
            cursor: pointer;
            transition: all 0.2s;
            height: 42px;
          }
          .custom-select-trigger:hover {
            border-color: #3B82F6;
            box-shadow: 0 0 12px rgba(59, 130, 246, 0.15);
          }
          .custom-select-menu {
            position: absolute;
            top: calc(100% + 8px);
            left: 0;
            right: 0;
            background: #0f172a;
            border: 1px solid rgba(255, 255, 255, 0.15);
            border-radius: 12px;
            box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.5);
            overflow: hidden;
            z-index: 9999;
            padding: 4px;
          }
          .custom-select-item {
            padding: 10px 16px;
            font-size: 14px;
            color: #94A3B8;
            cursor: pointer;
            border-radius: 8px;
            transition: all 0.15s ease;
          }
          .custom-select-item:hover {
            background: rgba(59, 130, 246, 0.1);
            color: white;
          }
          .custom-select-item.active {
            background: #3B82F6;
            color: white;
          }
          .select-dark {
            background: #0f172a;
            border: 1px solid rgba(255, 255, 255, 0.15);
            color: white;
            padding: 10px 36px 10px 16px;
            border-radius: 10px;
            font-size: 14px;
            outline: none;
            cursor: pointer;
            transition: all 0.2s;
            appearance: none;
            background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%2394A3B8' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E");
            background-repeat: no-repeat;
            background-position: right 12px center;
          }
          .select-dark:focus {
            border-color: #3B82F6;
            box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.2);
          }
          .select-sm { padding: 6px 30px 6px 12px; font-size: 13px; border-radius: 6px; }

          /* BADGES & PILLS */
          .status-badge {
            padding: 8px 16px;
            border-radius: 30px;
            font-size: 13px;
            font-weight: 600;
            display: inline-flex;
            align-items: center;
            gap: 8px;
            border: 1px solid transparent;
          }
          .status-active { background: rgba(16, 185, 129, 0.1); border-color: rgba(16, 185, 129, 0.2); color: #34D399; }
          .status-warning { background: rgba(245, 158, 11, 0.1); border-color: rgba(245, 158, 11, 0.2); color: #FBBF24; }
          .status-locked { background: rgba(239, 68, 68, 0.1); border-color: rgba(239, 68, 68, 0.2); color: #FCA5A5; }
          .status-danger { background: rgba(239, 68, 68, 0.1); border-color: rgba(239, 68, 68, 0.2); color: #FCA5A5; }
          
          .pill-success { background: rgba(16, 185, 129, 0.1); color: #34D399; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; display: inline-block;}
          .pill-warning { background: rgba(245, 158, 11, 0.1); color: #FBBF24; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; display: inline-block;}

          /* HEADER SECTION */
          .header-banner {
            background: rgba(255, 255, 255, 0.88);
            backdrop-filter: blur(14px);
            -webkit-backdrop-filter: blur(14px);
            border: 1px solid rgba(226, 232, 240, 0.85);
            border-radius: 20px;
            padding: 24px 32px;
            display: flex;
            flex-direction: column;
            gap: 16px;
            position: relative;
            overflow: visible;
            z-index: 100;
            box-shadow: 0 10px 25px -5px rgba(15, 23, 42, 0.04);
          }
          .header-banner::before {
             content: ''; position: absolute; top: 0; right: 0; width: 300px; height: 100%;
             background: radial-gradient(circle at center, rgba(37,99,235,0.06) 0%, transparent 70%);
          }
          .header-content {
            display: flex; justify-content: space-between; align-items: center; position: relative; z-index: 1;
          }
          .header-titles { display: flex; align-items: center; gap: 20px; }
          .header-icon-box {
            width: 56px; height: 56px; border-radius: 16px;
            background: rgba(37, 99, 235, 0.1);
            display: flex; align-items: center; justify-content: center;
            border: 1px solid rgba(37, 99, 235, 0.2);
          }
          .header-title { font-size: 24px; font-weight: 800; font-family: 'Manrope', sans-serif; color: #0f172a !important; margin-bottom: 4px; letter-spacing: -0.02em; }
          .header-subtitle { color: #64748B !important; font-size: 14px; font-weight: 500; }
          .header-actions { display: flex; gap: 16px; align-items: center; }
          .sync-status-small { display: flex; align-items: center; gap: 8px; font-size: 12px; color: #059669; font-weight: 600; background: rgba(5,150,105,0.08); padding: 6px 12px; border-radius: 12px; width: fit-content; border: 1px solid rgba(5,150,105,0.15); }

          /* KPI GRID */
          .kpi-grid {
            display: grid; grid-template-columns: repeat(4, 1fr); gap: 24px;
          }
          .kpi-card {
            position: relative;
            border-radius: 16px;
            padding: 24px; display: flex; align-items: flex-start; gap: 16px;
            transition: transform 0.2s;
            overflow: hidden;
            background: transparent;
            border: none;
            box-shadow: 0 10px 25px -5px rgba(15, 23, 42, 0.04);
          }
          .kpi-card::before {
            content: '';
            position: absolute;
            top: -50%; left: -50%; right: -50%; bottom: -50%;
            background: conic-gradient(from 0deg, transparent 0%, #f9ce34 15%, #ee2a7b 30%, #6228d7 45%, transparent 60%);
            animation: ig-border-spin 3s linear infinite;
            z-index: 0;
          }
          .kpi-card::after {
            content: '';
            position: absolute;
            top: 2px; left: 2px; right: 2px; bottom: 2px;
            background: rgba(255, 255, 255, 0.95);
            border-radius: 14px;
            z-index: 1;
            transition: background 0.2s;
          }
          .kpi-card > * {
            position: relative;
            z-index: 2;
          }
          .kpi-card:hover { transform: translateY(-4px); }
          .kpi-card:hover::after { background: #ffffff; }
          @keyframes ig-border-spin {
            100% { transform: rotate(360deg); }
          }
          .kpi-icon-wrap {
            width: 48px; height: 48px; border-radius: 50%; display: flex; align-items: center; justify-content: center;
          }
          .blue-glow { background: rgba(59, 130, 246, 0.1); box-shadow: 0 0 20px rgba(59, 130, 246, 0.15); }
          .green-glow { background: rgba(16, 185, 129, 0.1); box-shadow: 0 0 20px rgba(16, 185, 129, 0.15); }
          .purple-glow { background: rgba(139, 92, 246, 0.1); box-shadow: 0 0 20px rgba(139, 92, 246, 0.15); }
          .amber-glow { background: rgba(245, 158, 11, 0.1); box-shadow: 0 0 20px rgba(245, 158, 11, 0.15); }
          .kpi-info { display: flex; flex-direction: column; gap: 4px; }
          .kpi-label { font-size: 11px; color: #64748B !important; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; }
          .kpi-value { font-size: 28px; font-weight: 800; color: #0f172a !important; line-height: 1; font-family: var(--font-space-grotesk) !important; }
          .kpi-subtext { font-size: 11px; color: #64748B !important; margin-top: 4px; font-weight: 500; }

          /* EVENT DETAILS */
          .ed-header { display: flex; align-items: center; gap: 10px; margin-bottom: 20px; }
          .ed-grid { display: flex; align-items: center; justify-content: space-between; }
          .ed-item { display: flex; flex-direction: column; gap: 8px; }
          .ed-label { font-size: 12px; color: #94A3B8; display: flex; align-items: center; gap: 6px; }
          .ed-val { font-size: 14px; font-weight: 600; color: #F8FAFC; }
          .ed-divider { width: 1px; height: 40px; background: rgba(255,255,255,0.1); }

          /* SECURITY ENGINE & LIFECYCLE PANEL (NEW SIDE-BY-SIDE LAYOUT) */
          .dashboard-grid.mb-6 { margin-bottom: 24px; }
          .security-engine, .lifecycle-panel {
            display: flex; flex-direction: column; height: 100%; position: relative; overflow: hidden;
            border: 1px solid rgba(255,255,255,0.05);
          }
          .security-active { border-color: rgba(16, 185, 129, 0.3); background: linear-gradient(180deg, #081224 0%, rgba(16, 185, 129, 0.05) 100%); }
          
          .se-header, .lc-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
          .se-title { display: flex; align-items: center; gap: 12px; }
          .se-title h2 { font-size: 18px; font-weight: 600; color: #fff; margin: 0; }
          
          .live-badge { font-size: 10px; font-weight: 800; padding: 2px 6px; border-radius: 4px; }
          .bg-success { background: #10B981; color: #022C22; }
          .bg-danger { background: #EF4444; color: #450A0A; }
          
          .status-pill { display: flex; align-items: center; gap: 8px; font-size: 12px; font-weight: 600; padding: 6px 12px; border-radius: 20px; }
          .status-active { color: #10B981; background: rgba(16,185,129,0.1); border: 1px solid rgba(16,185,129,0.2); }
          .status-danger { color: #94A3B8; background: rgba(255,255,255,0.05); }
          .status-dot { width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
          
          .se-body, .lc-body { display: grid; grid-template-columns: 180px 1fr; gap: 32px; align-items: center; flex-grow: 1; }
          
          .se-illustration, .lc-illustration { position: relative; width: 160px; height: 160px; display: flex; align-items: center; justify-content: center; margin: 0 auto; }
          .shield-rings, .calendar-rings { width: 100%; height: 100%; border-radius: 50%; border: 1px dashed rgba(255,255,255,0.1); display: flex; align-items: center; justify-content: center; position: relative; }
          .shield-rings::before, .calendar-rings::before { content:''; position:absolute; width: 70%; height: 70%; border-radius: 50%; border: 1px solid rgba(255,255,255,0.1); }
          .shield-icon-center, .calendar-icon-center { position: relative; width: 72px; height: 72px; background: transparent; display: flex; align-items: center; justify-content: center; z-index: 2; }
          
          .rings-active { border-color: rgba(16, 185, 129, 0.3); animation: rotate-slow 10s linear infinite; }
          .rings-active::before { border-color: rgba(16, 185, 129, 0.2); animation: rotate-reverse 8s linear infinite; }

          .calendar-rings { animation: rotate-slow 20s linear infinite; }
          .calendar-rings::before { animation: rotate-reverse 15s linear infinite; }
          .calendar-icon-center { background: transparent; }
          .clock-badge { position: absolute; bottom: 0; right: -5px; background: #0F172A; border-radius: 50%; padding: 4px; border: 2px solid #1E293B; }
          
          .se-details, .lc-details { display: flex; flex-direction: column; gap: 16px; }
          
          .se-control h3 { font-size: 12px; color: #E2E8F0; font-weight: 600; margin: 0 0 10px 0; }
          
          .btn-action-card { display: flex; align-items: center; gap: 16px; width: 100%; padding: 14px 20px; border-radius: 12px; border: 1px solid transparent; cursor: pointer; transition: all 0.2s; text-align: left; }
          .btn-action-card:disabled { opacity: 0.5; cursor: not-allowed; }
          
          .btn-danger { background: rgba(220, 38, 38, 0.1); border-color: rgba(220, 38, 38, 0.2); color: #FCA5A5; }
          .btn-danger:hover:not(:disabled) { background: rgba(220, 38, 38, 0.15); border-color: rgba(220, 38, 38, 0.3); }
          
          .btn-primary-gradient { background: linear-gradient(90deg, rgba(37, 99, 235, 0.2) 0%, rgba(29, 78, 216, 0.4) 100%); border-color: rgba(59, 130, 246, 0.3); }
          .btn-primary-gradient:hover:not(:disabled) { box-shadow: 0 0 20px rgba(37, 99, 235, 0.2); }
          
          .btn-dark-glass { background: rgba(255,255,255,0.03); border-color: rgba(255,255,255,0.05); }
          .btn-dark-glass:hover:not(:disabled) { background: rgba(255,255,255,0.06); }
          
          .action-texts { display: flex; flex-direction: column; gap: 2px; }
          .action-title { font-size: 14px; font-weight: 600; color: #fff; }
          .action-sub { font-size: 12px; color: #94A3B8; }
          
          .se-metrics { display: flex; flex-direction: column; gap: 0px; }
          .se-metric-item { display: flex; align-items: center; gap: 16px; padding: 12px 0; border-bottom: 1px solid rgba(255,255,255,0.05); }
          .se-metric-item:last-child { border-bottom: none; }
          .se-m-label { display: block; font-size: 10px; color: #94A3B8; font-weight: 700; letter-spacing: 0.05em; margin-bottom: 2px; }
          .se-m-val { display: block; font-size: 13px; color: #F8FAFC; font-weight: 500; }
          
          .text-success { color: #10B981 !important; }
          .text-danger { color: #EF4444 !important; }
          
          .se-footer { margin-top: auto; padding-top: 16px; display: flex; align-items: center; gap: 8px; font-size: 12px; color: #94A3B8; }
          
          .lc-status-card { display: flex; align-items: center; gap: 12px; background: rgba(255,255,255,0.02); padding: 12px 20px; border-radius: 12px; border: 1px solid rgba(255,255,255,0.03); margin-top: 4px; }
          .dot-success { background: #10B981; box-shadow: 0 0 8px #10B981; }
          .dot-neutral { background: #64748B; }
          .status-texts { display: flex; flex-direction: column; gap: 2px; }
          .lc-s-label { font-size: 10px; color: #94A3B8; font-weight: 700; letter-spacing: 0.05em; }
          .lc-s-val { font-size: 13px; color: #F8FAFC; font-weight: 500; }

          /* DASHBOARD GRID */
          .dashboard-grid { display: grid; gap: 24px; }
          .col-2 { grid-template-columns: 1fr 1fr; }

          /* QR PANEL */
          .qp-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
          .qp-title { display: flex; align-items: center; gap: 12px; }
          .session-tabs { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 32px; }
          .session-tab { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.05); padding: 16px; border-radius: 12px; cursor: pointer; display: flex; flex-direction: column; align-items: center; gap: 4px; transition: all 0.2s; }
          .session-tab:hover { background: rgba(255,255,255,0.06); }
          .session-tab.active { background: rgba(37, 99, 235, 0.15); border-color: rgba(37, 99, 235, 0.5); box-shadow: 0 4px 20px rgba(37,99,235,0.1); }
          .st-date { font-size: 11px; font-weight: 700; color: #94A3B8; text-transform: uppercase; }
          .st-label { font-size: 15px; font-weight: 600; color: #F8FAFC; }
          .session-tab.active .st-label { color: #60A5FA; }
          .st-type { font-size: 11px; color: #64748B; }
          
          .qr-display-area { display: flex; justify-content: center; align-items: center; min-height: 300px; }
          .qr-empty-state { text-align: center; color: #64748B; display: flex; flex-direction: column; align-items: center; gap: 16px; font-size: 14px; max-width: 250px; }
          
          .qr-container { background: #fff; padding: 24px; border-radius: 24px; display: flex; flex-direction: column; align-items: center; gap: 16px; max-width: 320px; width: 100%; position: relative; }
          .qr-glow { box-shadow: 0 0 40px rgba(16, 185, 129, 0.2); border: 2px solid #10B981; }
          .qr-image-wrapper { background: #fff; padding: 12px; border-radius: 12px; border: 1px solid #e2e8f0; }
          .qr-image { display: block; border-radius: 8px; max-width: 100%; height: auto; }
          .dynamic-token-badge { background: #ECFDF5; color: #065F46; padding: 6px 12px; border-radius: 20px; font-size: 11px; font-weight: 700; display: flex; align-items: center; gap: 6px; animation: pulse-opacity 2s infinite; border: 1px solid #A7F3D0; }
          .qr-helper { color: #64748B; font-size: 12px; text-align: center; }
          .qr-actions { display: flex; gap: 12px; width: 100%; margin-top: 8px; }
          .qr-actions button { flex: 1; background: #F1F5F9; color: #0F172A; border-color: transparent; }
          .qr-actions button:hover { background: #E2E8F0; }

          /* METRICS PANEL */
          .mp-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 40px; }
          .metrics-content { display: flex; align-items: center; justify-content: space-around; gap: 40px; }
          .progress-ring-container { position: relative; display: flex; align-items: center; justify-content: center; }
          .progress-ring-text { position: absolute; display: flex; flex-direction: column; align-items: center; justify-content: center; }
          .pr-value { font-size: 32px; font-weight: 700; color: #fff; line-height: 1; }
          .pr-label { font-size: 12px; color: #94A3B8; margin-top: 4px; }
          .metrics-list { display: flex; flex-direction: column; gap: 16px; flex: 1; }
          .ml-item { display: flex; align-items: center; gap: 16px; background: rgba(0,0,0,0.2); padding: 12px 20px; border-radius: 12px; }
          .ml-icon { width: 32px; height: 32px; border-radius: 8px; display: flex; align-items: center; justify-content: center; color: white; }
          .blue-bg { background: #3B82F6; } .green-bg { background: #10B981; } .purple-bg { background: #8B5CF6; } .amber-bg { background: #F59E0B; }
          .ml-label { flex: 1; font-size: 13px; color: #E2E8F0; font-weight: 500; }
          .ml-value { font-size: 18px; font-weight: 700; color: #fff; }

          /* TABLE PANEL */
          .tp-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
          .tp-actions { display: flex; gap: 12px; align-items: center; }
          .search-box { position: relative; display: flex; align-items: center; }
          .search-box svg { position: absolute; left: 12px; }
          .search-box input { background: rgba(0,0,0,0.2); border: 1px solid rgba(255,255,255,0.1); color: white; padding: 10px 16px 10px 40px; border-radius: 10px; font-size: 13px; width: 250px; outline: none; transition: border-color 0.2s; }
          .search-box input:focus { border-color: #3B82F6; }
          
          .table-container { overflow-x: auto; border: 1px solid rgba(255,255,255,0.05); border-radius: 12px; background: rgba(0,0,0,0.1); }
          .data-table { width: 100%; border-collapse: collapse; text-align: left; }
          .data-table th { padding: 16px 24px; font-size: 12px; font-weight: 600; color: #94A3B8; text-transform: uppercase; letter-spacing: 0.05em; border-bottom: 1px solid rgba(255,255,255,0.05); white-space: nowrap; }
          .data-table td { padding: 16px 24px; font-size: 14px; border-bottom: 1px solid rgba(255,255,255,0.02); }
          .data-table tr:hover td { background: rgba(255,255,255,0.02); }
          .data-table tr:last-child td { border-bottom: none; }
          .table-empty { text-align: center; padding: 60px 24px !important; }
          .empty-state { display: flex; flex-direction: column; align-items: center; gap: 16px; color: #64748B; font-size: 14px; }

          .table-pagination { display: flex; align-items: center; gap: 16px; padding-top: 20px; font-size: 13px; }
          .ml-auto { margin-left: auto; }
          .pagination-controls { display: flex; gap: 8px; }

          /* SYNC PANEL */
          .sync-panel { display: flex; justify-content: space-between; align-items: center; }
          .sync-left { display: flex; align-items: center; gap: 16px; }
          .sync-left h2 { margin-bottom: 4px; }
          .sync-left p { color: #94A3B8; font-size: 13px; }
          .sync-center { display: flex; flex-direction: column; align-items: center; gap: 4px; }
          .sc-label { font-size: 11px; color: #94A3B8; text-transform: uppercase; font-weight: 600; letter-spacing: 0.05em; }
          .sc-time { font-size: 16px; font-weight: 700; color: #F8FAFC; font-variant-numeric: tabular-nums; }
          .sc-status { font-size: 12px; color: #10B981; display: flex; align-items: center; gap: 4px; background: rgba(16,185,129,0.1); padding: 2px 8px; border-radius: 10px; font-weight: 500;}

          /* GLOBAL EMPTY STATE */
          .global-empty-state { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 400px; background: #101B31; border: 1px dashed rgba(255,255,255,0.1); border-radius: 20px; gap: 16px; text-align: center; }
          .global-empty-state h2 { color: #F8FAFC; }
          .global-empty-state p { color: #94A3B8; max-width: 400px; line-height: 1.5; }

          /* MODAL */
          .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.6); backdrop-filter: blur(4px); z-index: 1000; display: flex; align-items: center; justify-content: center; animation: fadeIn 0.2s ease; }
          .glass-modal { background: #101B31; border: 1px solid rgba(255,255,255,0.1); border-radius: 24px; padding: 32px; width: 100%; max-width: 440px; box-shadow: 0 25px 50px -12px rgba(0,0,0,0.5); text-align: center; }
          .modal-icon { width: 64px; height: 64px; border-radius: 50%; background: rgba(239, 68, 68, 0.1); display: flex; align-items: center; justify-content: center; margin: 0 auto 24px; }
          .glass-modal h3 { font-size: 20px; margin: 0 0 12px; color: #F8FAFC; }
          .glass-modal p { color: #94A3B8; font-size: 14px; line-height: 1.6; margin-bottom: 32px; }
          .modal-actions { display: flex; gap: 16px; }
          .modal-actions button { flex: 1; }

          /* ANIMATIONS */
          @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
          @keyframes pulse-glow { 0% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.4); } 70% { box-shadow: 0 0 0 10px rgba(16, 185, 129, 0); } 100% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0); } }
          @keyframes pulse-opacity { 0% { opacity: 1; } 50% { opacity: 0.6; } 100% { opacity: 1; } }
          @keyframes rotate-slow { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
          @keyframes rotate-reverse { from { transform: rotate(360deg); } to { transform: rotate(0deg); } }
          @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
          .live-pulse { animation: pulse-glow 2s infinite; }
          .spin-slow { animation: spin 3s linear infinite; }

          /* RESPONSIVE */
          @media (max-width: 1200px) {
            .kpi-grid { grid-template-columns: repeat(2, 1fr); }
            .col-2 { grid-template-columns: 1fr; }
            .metrics-content { flex-direction: column; }
          }
          @media (max-width: 768px) {
            .attendance-dashboard { padding: 16px; }
            .header-content { flex-direction: column; align-items: flex-start; gap: 20px; }
            .header-actions { width: 100%; flex-direction: column; align-items: stretch; }
            .kpi-grid { grid-template-columns: 1fr; }
            .ed-grid { flex-direction: column; align-items: flex-start; gap: 16px; }
            .ed-divider { width: 100%; height: 1px; }
            .se-body { grid-template-columns: 1fr; text-align: center; }
            .se-illustration { margin: 0 auto; }
            .lifecycle-panel { flex-direction: column; align-items: flex-start; gap: 20px; }
            .sync-panel { flex-direction: column; gap: 24px; text-align: center; }
            .sync-left { flex-direction: column; }
          }
        `}
      </style>
    </div>
  );
}

export default AdminAttendance;