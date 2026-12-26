import React, { useState, useEffect } from "react";
import { Activity, Calendar, Tag, Info, Clock, Search, Filter, CheckCircle, XCircle, Award, ChevronDown, CalendarDays, SortAsc, MapPin, X } from "lucide-react";
import authService from "../../auth/authService";
import API_BASE_URL from "../../config/api";

const EVENT_TYPES = [
  "FDP", "Bootcamp", "Skilling Programme", "Ideation Workshop", "Awareness Workshops",
  "Professional Skilling", "School Teacher Awareness", "Open Day for Students",
  "Annual Conference", "Symposium of all IDEA Labs", "Others",
];

function MyRegistrations({ isTab = false }) {
  const [registrations, setRegistrations] = useState([]);
  const [filteredRegistrations, setFilteredRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState(null);
  
  // Existing Filter states
  const [filterStatus, setFilterStatus] = useState("All Statuses");
  const [filterType, setFilterType] = useState("All Categories");
  const [searchTerm, setSearchTerm] = useState("");

  // UI Only States
  const [dateRange, setDateRange] = useState("");
  const [sortBy, setSortBy] = useState("Newest First");
  const [currentPage, setCurrentPage] = useState(1);
  const [activeChip, setActiveChip] = useState("All");

  /* ================= HANDLE MAIL REGISTRATION FEEDBACK ================= */
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const msg = params.get("msg");
    const detail = params.get("detail");
    const eventName = params.get("event");

    if (msg === "success") {
      alert(`Successfully registered for ${eventName}! Our team will review your application.`);
      window.history.replaceState({}, document.title, window.location.pathname);
    } else if (msg === "error") {
      const errorMap = {
        not_eligible: "You are not eligible for this event based on your department or year.",
        registration_closed: "Registration for this event is now closed.",
        already_registered: "You are already registered for this event.",
      };
      alert(errorMap[detail] || "An error occurred during registration. Please try via the portal.");
      window.history.replaceState({}, document.title, window.location.pathname);
    } else if (msg === "warning" && detail === "already_registered") {
      alert("You are already registered for this event.");
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  /* ================= FETCH MY REGISTRATIONS ================= */
  useEffect(() => {
    const fetchMyRegistrations = async () => {
      setLoading(true);
      try {
        const studentId = authService.getStudentId();
        const userType = localStorage.getItem("aicte_user_type") || "INSTITUTIONAL";
        const response = await fetch(`${API_BASE_URL}/api/registrations/my_registrations.php?student_id=${studentId}&user_type=${userType}`);
        const result = await response.json();
        if (result.status === "success") {
          setRegistrations(result.data);
          setFilteredRegistrations(result.data);
        }
      } catch (error) {
        console.error("Fetch Error:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchMyRegistrations();
  }, []);

  /* ================= APPLY FILTERS ================= */
  const handleApplyFilters = () => {
    let filtered = [...registrations];

    if (filterStatus !== "All Statuses") {
      filtered = filtered.filter(reg => reg.registrationStatus === filterStatus);
    }

    if (filterType !== "All Categories") {
      filtered = filtered.filter(reg => {
        const dbType = (reg.type || "").toLowerCase().replace(/_/g, " ");
        const selectedType = filterType.toLowerCase().replace(/_/g, " ");
        return dbType === selectedType;
      });
    }

    if (searchTerm.trim() !== "") {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(reg => 
        (reg.name || "").toLowerCase().includes(term) || 
        (reg.type || "").toLowerCase().replace(/_/g, " ").includes(term)
      );
    }

    if (activeChip !== "All") {
      filtered = filtered.filter(reg => {
        if (activeChip === "Approved") return reg.registrationStatus === "Approved";
        if (activeChip === "Pending") return reg.registrationStatus === "Pending Approval" || reg.registrationStatus === "Pending";
        if (activeChip === "Rejected") return reg.registrationStatus === "Rejected";
        if (activeChip === "Completed") return reg.registrationStatus === "Completed";
        return true;
      });
    }

    setFilteredRegistrations(filtered);
    setCurrentPage(1);
  };

  const handleClearFilters = () => {
    setFilterStatus("All Statuses");
    setFilterType("All Categories");
    setSearchTerm("");
    setActiveChip("All");
    setDateRange("");
    setFilteredRegistrations(registrations);
  };

  useEffect(() => {
    handleApplyFilters();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeChip]);

  /* ================= KPI CALCULATIONS ================= */
  const totalReg = registrations.length;
  const approvedReg = registrations.filter(r => r.registrationStatus === "Approved").length;
  const pendingReg = registrations.filter(r => r.registrationStatus === "Pending Approval" || r.registrationStatus === "Pending").length;
  const completedReg = registrations.filter(r => r.registrationStatus === "Completed").length;
  const rejectedReg = registrations.filter(r => r.registrationStatus === "Rejected").length;

  /* ================= STYLES ================= */
  const getStatusColor = (status) => {
    if (status === "Approved") return { bg: "rgba(16, 185, 129, 0.1)", text: "#059669", border: "rgba(16, 185, 129, 0.25)" };
    if (status === "Pending Approval" || status === "Pending") return { bg: "rgba(245, 158, 11, 0.1)", text: "#d97706", border: "rgba(245, 158, 11, 0.25)" };
    if (status === "Rejected") return { bg: "rgba(239, 68, 68, 0.1)", text: "#dc2626", border: "rgba(239, 68, 68, 0.25)" };
    if (status === "Completed") return { bg: "rgba(139, 92, 246, 0.1)", text: "#7c3aed", border: "rgba(139, 92, 246, 0.25)" };
    return { bg: "rgba(100, 116, 139, 0.1)", text: "#64748b", border: "rgba(100, 116, 139, 0.25)" };
  };

  return (
    <div style={{ fontFamily: "'Inter', sans-serif" }}>
      
      {/* ================= KPI CARDS ================= */}
      <div style={{ 
        display: "grid", 
        gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", 
        gap: "20px", 
        marginBottom: "28px" 
      }}>
        <KpiCard title="Total Registrations" count={totalReg} icon={Activity} color="#2563eb" />
        <KpiCard title="Approved" count={approvedReg} icon={CheckCircle} color="#059669" />
        <KpiCard title="Pending" count={pendingReg} icon={Clock} color="#d97706" />
        <KpiCard title="Completed" count={completedReg} icon={Award} color="#7c3aed" />
      </div>

      {/* ================= ADVANCED FILTER BAR ================= */}
      <div style={{ 
        background: "rgba(255, 255, 255, 0.85)", 
        backdropFilter: "blur(14px)",
        WebkitBackdropFilter: "blur(14px)",
        border: "1px solid rgba(226, 232, 240, 0.8)", 
        borderRadius: "20px", 
        padding: "24px", 
        marginBottom: "28px",
        boxShadow: "0 10px 25px -5px rgba(15, 23, 42, 0.04)"
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "20px" }}>
          <Filter size={18} color="#2563eb" />
          <h3 style={{ fontSize: "16px", fontWeight: "700", fontFamily: "'Manrope', sans-serif", margin: 0, color: "#0f172a" }}>
            Advanced Filters
          </h3>
        </div>
        
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "18px", marginBottom: "20px" }}>
          <FilterInput 
            icon={Search} label="Search Events" placeholder="Keywords..." 
            value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} 
          />
          <FilterSelect 
            icon={Activity} label="Approval Status" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}
            options={["All Statuses", "Pending Approval", "Approved", "Rejected", "Completed"]}
          />
          <FilterSelect 
            icon={Tag} label="Training Type" value={filterType} onChange={(e) => setFilterType(e.target.value)}
            options={["All Categories", ...EVENT_TYPES]}
          />
          <FilterInput 
            icon={CalendarDays} label="Date Range" placeholder="e.g. Last 30 Days" 
            value={dateRange} onChange={(e) => setDateRange(e.target.value)} 
          />
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end", gap: "12px" }}>
          <button onClick={handleClearFilters} style={btnSecondary}>Clear Filters</button>
          <button onClick={handleApplyFilters} style={btnPrimary}>Apply Filters</button>
        </div>
      </div>

      {/* ================= STATUS CHIPS & SORTING ================= */}
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", marginBottom: "24px", gap: "16px" }}>
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <Chip label="All" count={totalReg} active={activeChip === "All"} onClick={() => setActiveChip("All")} color="#2563eb" />
          <Chip label="Approved" count={approvedReg} active={activeChip === "Approved"} onClick={() => setActiveChip("Approved")} color="#059669" />
          <Chip label="Pending" count={pendingReg} active={activeChip === "Pending"} onClick={() => setActiveChip("Pending")} color="#d97706" />
          <Chip label="Completed" count={completedReg} active={activeChip === "Completed"} onClick={() => setActiveChip("Completed")} color="#7c3aed" />
          <Chip label="Rejected" count={rejectedReg} active={activeChip === "Rejected"} onClick={() => setActiveChip("Rejected")} color="#dc2626" />
        </div>

        <div style={{ 
          display: "flex", 
          alignItems: "center", 
          gap: "8px", 
          background: "rgba(255, 255, 255, 0.85)", 
          padding: "8px 14px", 
          borderRadius: "12px", 
          border: "1px solid rgba(226, 232, 240, 0.8)",
          boxShadow: "0 2px 8px rgba(15, 23, 42, 0.03)"
        }}>
          <SortAsc size={16} color="#64748b" />
          <select 
            value={sortBy} 
            onChange={e => setSortBy(e.target.value)}
            style={{ 
              background: "transparent", 
              border: "none", 
              color: "#0f172a", 
              fontSize: "14px", 
              fontWeight: "600", 
              outline: "none", 
              cursor: "pointer" 
            }}
          >
            <option style={{ background: "#ffffff", color: "#0f172a" }}>Newest First</option>
            <option style={{ background: "#ffffff", color: "#0f172a" }}>Oldest First</option>
            <option style={{ background: "#ffffff", color: "#0f172a" }}>Recently Updated</option>
          </select>
        </div>
      </div>

      {/* ================= REGISTRATION LIST ================= */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: "60px", color: "#64748b", fontWeight: "500" }}>
          Loading your registrations...
        </div>
      ) : filteredRegistrations.length === 0 ? (
        <div style={{ 
          background: "rgba(255, 255, 255, 0.85)", 
          backdropFilter: "blur(14px)",
          WebkitBackdropFilter: "blur(14px)",
          border: "1px solid rgba(226, 232, 240, 0.8)", 
          borderRadius: "20px",
          padding: "60px 30px", 
          textAlign: "center",
          boxShadow: "0 10px 25px -5px rgba(15, 23, 42, 0.04)"
        }}>
          <h2 style={{ fontSize: "22px", fontWeight: "700", fontFamily: "'Manrope', sans-serif", color: "#0f172a", marginBottom: "10px" }}>
            No Registrations Found
          </h2>
          <p style={{ fontSize: "14px", color: "#64748b", maxWidth: "400px", margin: "0 auto 24px" }}>
            You haven't registered for any events yet or no records match your current filters.
          </p>
          <button style={btnPrimary}>Explore Events</button>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {filteredRegistrations.map((event) => {
            const statusStyle = getStatusColor(event.registrationStatus);
            return (
              <div key={event.id} style={{ 
                background: "rgba(255, 255, 255, 0.85)", 
                backdropFilter: "blur(14px)",
                WebkitBackdropFilter: "blur(14px)",
                borderRadius: "16px", 
                border: "1px solid rgba(226, 232, 240, 0.8)",
                position: "relative",
                overflow: "hidden",
                padding: "20px 24px 20px 28px", 
                display: "flex",
                flexWrap: "wrap", 
                justifyContent: "space-between", 
                alignItems: "center", 
                gap: "20px",
                transition: "all 0.2s ease", 
                cursor: "pointer",
                boxShadow: "0 4px 15px rgba(15, 23, 42, 0.03)"
              }}
              onMouseEnter={e => {
                e.currentTarget.style.transform = "translateY(-2px)";
                e.currentTarget.style.boxShadow = "0 10px 25px -5px rgba(15, 23, 42, 0.08)";
              }}
              onMouseLeave={e => {
                e.currentTarget.style.transform = "none";
                e.currentTarget.style.boxShadow = "0 4px 15px rgba(15, 23, 42, 0.03)";
              }}>
                {/* Left accent indicator bar */}
                <div style={{
                  position: "absolute",
                  left: 0,
                  top: 0,
                  bottom: 0,
                  width: "5px",
                  backgroundColor: statusStyle.text
                }} />
                
                <div style={{ flex: "1 1 300px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" }}>
                    <div style={{ 
                      padding: "4px 10px", 
                      borderRadius: "6px", 
                      backgroundColor: "rgba(37, 99, 235, 0.1)", 
                      color: "#2563eb", 
                      fontSize: "12px", 
                      fontWeight: "700" 
                    }}>
                      {event.type || "Event"}
                    </div>
                    <span style={{ fontSize: "13px", color: "#94a3b8", fontWeight: "500" }}>
                      Ref: #{event.id.toString().padStart(6, '0')}
                    </span>
                  </div>
                  <h3 style={{ fontSize: "17px", fontWeight: "700", fontFamily: "'Manrope', sans-serif", color: "#0f172a", margin: "0 0 10px 0" }}>
                    {event.name}
                  </h3>
                  
                  <div style={{ display: "flex", gap: "20px", color: "#64748b", fontSize: "13px" }}>
                    <span style={{ display: "flex", alignItems: "center", gap: "6px" }}><Calendar size={14} color="#2563eb" /> {event.dates}</span>
                    <span style={{ display: "flex", alignItems: "center", gap: "6px" }}><MapPin size={14} color="#2563eb" /> {event.venue || "Campus"}</span>
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "20px", flexWrap: "wrap" }}>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: "11px", color: "#94a3b8", textTransform: "uppercase", fontWeight: "700", marginBottom: "4px" }}>Status</div>
                    <div style={{ 
                      padding: "5px 12px", 
                      borderRadius: "8px", 
                      fontSize: "13px", 
                      fontWeight: "600",
                      backgroundColor: statusStyle.bg, 
                      color: statusStyle.text, 
                      border: `1px solid ${statusStyle.border}`
                    }}>
                      {event.registrationStatus}
                    </div>
                  </div>
                  <button 
                    onClick={() => setSelectedEvent(event)}
                    style={{ ...btnSecondary, padding: "10px 18px" }}
                  >
                    View Details
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ================= PAGINATION ================= */}
      {filteredRegistrations.length > 0 && (
        <div style={{ 
          display: "flex", 
          justifyContent: "space-between", 
          alignItems: "center", 
          marginTop: "28px", 
          padding: "16px 24px", 
          background: "rgba(255, 255, 255, 0.85)", 
          backdropFilter: "blur(14px)",
          borderRadius: "16px", 
          border: "1px solid rgba(226, 232, 240, 0.8)",
          boxShadow: "0 4px 15px rgba(15, 23, 42, 0.03)"
        }}>
          <div style={{ fontSize: "14px", color: "#64748b" }}>
            Showing <strong style={{ color: "#0f172a" }}>1</strong> to <strong style={{ color: "#0f172a" }}>{filteredRegistrations.length}</strong> of <strong style={{ color: "#0f172a" }}>{filteredRegistrations.length}</strong> results
          </div>
          <div style={{ display: "flex", gap: "8px" }}>
            <button style={pagePillActive}>1</button>
            <button style={pagePill}>2</button>
            <button style={pagePill}>3</button>
          </div>
        </div>
      )}

      {/* ================= DETAILS MODAL ================= */}
      {selectedEvent && (
        <div style={modalOverlay} onClick={() => setSelectedEvent(null)}>
          <div style={modalBox} onClick={e => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
              <h3 style={{ fontSize: "20px", fontWeight: "700", fontFamily: "'Manrope', sans-serif", color: "#0f172a", margin: 0 }}>
                Registration Details
              </h3>
              <button 
                onClick={() => setSelectedEvent(null)}
                style={{ background: "none", border: "none", cursor: "pointer", color: "#64748b" }}
              >
                <X size={20} />
              </button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              <DetailRow label="Event Name" value={selectedEvent.name} />
              <DetailRow label="Type" value={selectedEvent.type || "Workshop"} />
              <DetailRow label="Dates" value={selectedEvent.dates} />
              <DetailRow label="Venue" value={selectedEvent.venue || "Campus"} />
              <DetailRow label="Registration Status" value={selectedEvent.registrationStatus} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function KpiCard({ title, count, icon: Icon, color }) {
  return (
    <div style={{
      background: "rgba(255, 255, 255, 0.85)",
      backdropFilter: "blur(14px)",
      WebkitBackdropFilter: "blur(14px)",
      borderRadius: "16px",
      border: "1px solid rgba(226, 232, 240, 0.8)",
      padding: "20px 24px",
      boxShadow: "0 10px 25px -5px rgba(15, 23, 42, 0.04)",
      display: "flex",
      flexDirection: "column",
      justifyContent: "space-between",
      position: "relative",
      overflow: "hidden"
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
        <div style={{ 
          width: "40px", 
          height: "40px", 
          borderRadius: "10px", 
          backgroundColor: `${color}15`, 
          display: "flex", 
          justifyContent: "center", 
          alignItems: "center" 
        }}>
          <Icon size={20} color={color} />
        </div>
        <span style={{ fontSize: "12px", fontWeight: "600", color: "#64748b" }}>Overview</span>
      </div>
      <div>
        <div style={{ fontSize: "28px", fontWeight: "800", fontFamily: "'Manrope', sans-serif", color: "#0f172a", marginBottom: "2px" }}>
          {count}
        </div>
        <div style={{ fontSize: "13px", color: "#64748b", fontWeight: "500" }}>{title}</div>
      </div>
    </div>
  );
}

function FilterInput({ icon: Icon, label, placeholder, value, onChange }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
      <label style={{ fontSize: "12px", fontWeight: "600", color: "#64748b" }}>{label}</label>
      <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
        <Icon size={16} color="#64748b" style={{ position: "absolute", left: "14px", pointerEvents: "none", zIndex: 2 }} />
        <input 
          type="text" 
          placeholder={placeholder} 
          value={value} 
          onChange={onChange}
          style={{ 
            width: "100%", 
            backgroundColor: "rgba(255, 255, 255, 0.9)", 
            border: "1px solid rgba(226, 232, 240, 0.9)",
            borderRadius: "12px", 
            padding: "10px 14px 10px 42px", 
            color: "#0f172a", 
            fontSize: "14px",
            fontWeight: "500",
            outline: "none", 
            boxSizing: "border-box", 
            transition: "all 0.2s"
          }} 
          onFocus={e => {
            e.currentTarget.style.border = "1px solid #2563eb";
            e.currentTarget.style.boxShadow = "0 0 0 3px rgba(37, 99, 235, 0.1)";
          }}
          onBlur={e => {
            e.currentTarget.style.border = "1px solid rgba(226, 232, 240, 0.9)";
            e.currentTarget.style.boxShadow = "none";
          }}
        />
      </div>
    </div>
  );
}

function FilterSelect({ icon: Icon, label, value, onChange, options }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
      <label style={{ fontSize: "12px", fontWeight: "600", color: "#64748b" }}>{label}</label>
      <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
        <Icon size={16} color="#64748b" style={{ position: "absolute", left: "14px", pointerEvents: "none", zIndex: 2 }} />
        <ChevronDown size={16} color="#64748b" style={{ position: "absolute", right: "14px", pointerEvents: "none", zIndex: 2 }} />
        <select 
          value={value} 
          onChange={onChange}
          style={{ 
            width: "100%", 
            backgroundColor: "rgba(255, 255, 255, 0.9)", 
            border: "1px solid rgba(226, 232, 240, 0.9)",
            borderRadius: "12px", 
            padding: "10px 36px 10px 42px", 
            color: "#0f172a", 
            fontSize: "14px",
            fontWeight: "500",
            outline: "none", 
            appearance: "none", 
            cursor: "pointer", 
            boxSizing: "border-box", 
            transition: "all 0.2s"
          }}
          onFocus={e => {
            e.currentTarget.style.border = "1px solid #2563eb";
            e.currentTarget.style.boxShadow = "0 0 0 3px rgba(37, 99, 235, 0.1)";
          }}
          onBlur={e => {
            e.currentTarget.style.border = "1px solid rgba(226, 232, 240, 0.9)";
            e.currentTarget.style.boxShadow = "none";
          }}
        >
          {options.map(opt => (
            <option key={opt} value={opt} style={{ background: "#ffffff", color: "#0f172a" }}>
              {opt}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

function Chip({ label, count, active, onClick, color }) {
  return (
    <button onClick={onClick} style={{
      padding: "7px 14px", 
      borderRadius: "50px", 
      fontSize: "13px", 
      fontWeight: "600",
      backgroundColor: active ? `${color}15` : "rgba(255, 255, 255, 0.8)",
      color: active ? color : "#64748b", 
      border: `1px solid ${active ? color : 'rgba(226, 232, 240, 0.8)'}`,
      cursor: "pointer", 
      display: "flex", 
      alignItems: "center", 
      gap: "8px", 
      transition: "all 0.2s",
      boxShadow: active ? "0 2px 8px rgba(37, 99, 235, 0.1)" : "none"
    }}>
      {label}
      <span style={{ 
        backgroundColor: active ? color : "rgba(226, 232, 240, 0.8)", 
        color: active ? "#ffffff" : "#64748b",
        padding: "2px 7px", 
        borderRadius: "10px", 
        fontSize: "11px" 
      }}>{count}</span>
    </button>
  );
}

function DetailRow({ label, value }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid rgba(226, 232, 240, 0.6)", paddingBottom: "8px" }}>
      <span style={{ color: "#64748b", fontSize: "14px" }}>{label}</span>
      <span style={{ color: "#0f172a", fontWeight: "600", fontSize: "14px", textAlign: "right" }}>{value}</span>
    </div>
  );
}

/* ================= SHARED STYLES ================= */
const btnPrimary = {
  backgroundColor: "#2563eb", 
  color: "#ffffff", 
  padding: "10px 20px", 
  borderRadius: "10px",
  fontSize: "14px", 
  fontWeight: "600", 
  border: "none", 
  cursor: "pointer",
  transition: "all 0.2s", 
  boxShadow: "0 4px 12px rgba(37, 99, 235, 0.2)"
};
const btnSecondary = {
  backgroundColor: "rgba(255, 255, 255, 0.9)", 
  color: "#0f172a", 
  padding: "10px 20px", 
  borderRadius: "10px",
  fontSize: "14px", 
  fontWeight: "600", 
  border: "1px solid rgba(226, 232, 240, 0.9)", 
  cursor: "pointer",
  transition: "all 0.2s"
};
const pagePill = {
  width: "36px", 
  height: "36px", 
  borderRadius: "8px", 
  border: "1px solid rgba(226, 232, 240, 0.8)",
  backgroundColor: "#ffffff", 
  color: "#64748b", 
  fontSize: "14px", 
  fontWeight: "600",
  cursor: "pointer", 
  display: "flex", 
  justifyContent: "center", 
  alignItems: "center", 
  transition: "all 0.2s"
};
const pagePillActive = {
  ...pagePill, 
  backgroundColor: "rgba(37, 99, 235, 0.1)", 
  color: "#2563eb", 
  border: "1px solid rgba(37, 99, 235, 0.3)"
};
const modalOverlay = {
  position: "fixed", 
  inset: 0, 
  backgroundColor: "rgba(15, 23, 42, 0.4)", 
  backdropFilter: "blur(12px)",
  display: "flex", 
  justifyContent: "center", 
  alignItems: "center", 
  zIndex: 999999,
};
const modalBox = {
  backgroundColor: "#ffffff", 
  padding: "28px", 
  borderRadius: "20px", 
  width: "90%", 
  maxWidth: "480px",
  border: "1px solid rgba(226, 232, 240, 0.8)", 
  boxShadow: "0 25px 50px -12px rgba(15, 23, 42, 0.15)"
};

export default MyRegistrations;