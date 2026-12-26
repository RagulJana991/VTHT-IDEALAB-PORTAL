import { useState, useEffect } from "react";
import Button from "../../components/ui/Button";
import authService from "../../auth/authService";
import API_BASE_URL from "../../config/api";
import CustomDateTimePicker from "../../components/ui/CustomDateTimePicker";
import { Calendar, MapPin, Tag, Search, Box, Info, X } from "lucide-react";

function LiveEvents({ isTab = false }) {
  const [events, setEvents] = useState([]);
  const [fetching, setFetching] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [confirmEvent, setConfirmEvent] = useState(null);
  const [categories, setCategories] = useState([]);

  // Filter states
  const [filterType, setFilterType] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const fetchCategories = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/events/get_filters.php`);
      const result = await response.json();
      if (result.status === "success" && Array.isArray(result.data)) {
        setCategories(result.data);
      }
    } catch (error) {
      console.error("Fetch Categories Error:", error);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const formatLabel = (txt) => {
    if (!txt) return "";
    return txt.split(/[_-]/).map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(" ");
  };

  const fetchLiveEvents = async () => {
    setFetching(true);
    try {
      const studentId = authService.getStudentId();
      const userType = localStorage.getItem("aicte_user_type") || "INSTITUTIONAL";
      const params = new URLSearchParams({
        student_id: studentId || "",
        user_type: userType,
        type: filterType,
        search: searchTerm
      });

      const response = await fetch(`${API_BASE_URL}/api/events/list.php?${params.toString()}`);
      const result = await response.json();
      if (result.status === "success") {
        const filtered = result.data.filter(e =>
          e.status === 'Registration Open' || (e.my_status && e.my_status !== null && e.my_status !== "")
        );
        setEvents(filtered);
      }
    } catch (error) {
      console.error("Fetch Error:", error);
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchLiveEvents();
    }, 300);
    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm, filterType]);

  const handleConfirmRegistration = async () => {
    if (!confirmEvent) return;
    try {
      const studentId = authService.getStudentId();
      if (!studentId) {
        alert("Please login as a student to register for events.");
        return;
      }

      const userType = localStorage.getItem("aicte_user_type") || "INSTITUTIONAL";
      const response = await fetch(`${API_BASE_URL}/api/registrations/register.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          event_id: confirmEvent.id,
          student_id: studentId,
          user_type: userType
        })
      });

      const result = await response.json();
      if (result.status === "success") {
        alert(result.message || "Registration submitted successfully!");
        fetchLiveEvents();
      } else {
        alert(result.message || "Registration failed. Please try again.");
      }
    } catch (error) {
      console.error("Registration Error:", error);
      alert("Network error. Could not submit registration.");
    } finally {
      setConfirmEvent(null);
    }
  };

  const renderButton = (event) => {
    const status = event.my_status ? event.my_status.toLowerCase() : "not_registered";
    const commonStyle = {
      width: "100%", padding: "12px", borderRadius: "10px", fontWeight: "600",
      fontSize: "14px", display: "flex", alignItems: "center", justifyContent: "center",
      gap: "8px", cursor: "pointer", transition: "all 0.2s", border: "none"
    };

    switch (status) {
      case "pending":
        return <button disabled style={{ ...commonStyle, backgroundColor: "#fef3c7", color: "#d97706", border: "1px solid #fde68a" }}>Registration Pending</button>;
      case "approved":
        return <button disabled style={{ ...commonStyle, backgroundColor: "#ecfdf5", color: "#059669", border: "1px solid #a7f3d0" }}>Approved ✔</button>;
      case "rejected":
        return <button disabled style={{ ...commonStyle, backgroundColor: "#fef2f2", color: "#dc2626", border: "1px solid #fecaca" }}>Rejected ✖</button>;
      case "completed":
        return <button disabled style={{ ...commonStyle, backgroundColor: "#f1f5f9", color: "#64748b", border: "1px solid #e2e8f0" }}>Completed</button>;
      default:
        return (
          <button
            onClick={(e) => {
              e.stopPropagation();
              setConfirmEvent({ ...event, name: event.event_name });
            }}
            style={{ ...commonStyle, backgroundColor: "#2563eb", color: "#ffffff", boxShadow: "0 4px 12px rgba(37,99,235,0.2)" }}
          >
            Register Now
          </button>
        );
    }
  };

  return (
    <div style={{ padding: isTab ? "0" : "20px 0 60px 0", fontFamily: "'Inter', sans-serif" }}>
      {!isTab && (
        <div style={{ marginBottom: "28px" }}>
          <h1 style={{ fontSize: "28px", fontWeight: "700", fontFamily: "'Manrope', sans-serif", color: "#0f172a", margin: 0, letterSpacing: "-0.02em" }}>Events Explorer</h1>
          <p style={{ fontSize: "15px", color: "#64748b", marginTop: "4px" }}>Discover and join official AICTE IDEA Lab programs & workshops</p>
        </div>
      )}

      {/* Filters Section */}
      <div style={{ 
        background: "rgba(255, 255, 255, 0.85)", 
        backdropFilter: "blur(14px)",
        WebkitBackdropFilter: "blur(14px)",
        borderRadius: "20px", 
        padding: "24px", 
        boxShadow: "0 10px 25px -5px rgba(15,23,42,0.04)",
        border: "1px solid rgba(226, 232, 240, 0.8)", 
        marginBottom: "28px"
      }}>
        <div style={{ 
          display: "grid", 
          gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", 
          gap: "20px",
          alignItems: "end"
        }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <label style={{ fontSize: "12px", fontWeight: "700", color: "#64748b", display: "flex", alignItems: "center", gap: "6px" }}>
              <Search size={14} color="#2563eb" /> SEARCH BY NAME
            </label>
            <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
              <input
                type="text"
                placeholder="Search workshops..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  width: "100%", padding: "10px 16px", border: "1px solid rgba(226, 232, 240, 0.9)",
                  borderRadius: "12px", fontSize: "14px", outline: "none",
                  backgroundColor: "rgba(255, 255, 255, 0.9)", color: "#0f172a", fontWeight: "500",
                  transition: "all 0.2s", boxSizing: "border-box"
                }}
              />
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <label style={{ fontSize: "12px", fontWeight: "700", color: "#64748b", display: "flex", alignItems: "center", gap: "6px" }}>
              <Tag size={14} color="#2563eb" /> CATEGORY
            </label>
            <select
              style={{ 
                width: "100%", padding: "10px 16px", border: "1px solid rgba(226, 232, 240, 0.9)",
                borderRadius: "12px", fontSize: "14px", outline: "none",
                backgroundColor: "rgba(255, 255, 255, 0.9)", color: "#0f172a", fontWeight: "500",
                cursor: "pointer", boxSizing: "border-box"
              }}
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
            >
              <option value="">All Categories</option>
              {categories.map((type) => (
                <option key={type} value={type} style={{ background: "#ffffff", color: "#0f172a" }}>{formatLabel(type)}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "24px" }}>
        {events.map((event) => (
          <div
            key={event.id}
            onClick={() => setSelectedEvent(event)}
            style={{ 
              background: "rgba(255, 255, 255, 0.85)", 
              backdropFilter: "blur(14px)",
              WebkitBackdropFilter: "blur(14px)",
              borderRadius: "20px", 
              padding: "24px",
              boxShadow: "0 10px 25px -5px rgba(15, 23, 42, 0.04)", 
              border: "1px solid rgba(226, 232, 240, 0.8)",
              cursor: "pointer", 
              transition: "all 0.25s ease",
              position: "relative", 
              overflow: "hidden"
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.transform = "translateY(-4px)";
              e.currentTarget.style.boxShadow = "0 15px 30px -5px rgba(15, 23, 42, 0.08)";
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.transform = "none";
              e.currentTarget.style.boxShadow = "0 10px 25px -5px rgba(15, 23, 42, 0.04)";
            }}
          >
            <div style={{ 
              display: "inline-flex", padding: "4px 12px", borderRadius: "50px",
              backgroundColor: "rgba(37, 99, 235, 0.08)", color: "#2563eb", fontSize: "11px",
              fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.5px",
              marginBottom: "16px", border: "1px solid rgba(37, 99, 235, 0.15)"
            }}>
              {formatLabel(event.event_type)}
            </div>

            <h3 style={{ fontSize: "18px", fontWeight: "700", fontFamily: "'Manrope', sans-serif", color: "#0f172a", marginBottom: "16px", lineHeight: "1.4" }}>
              {event.event_name}
            </h3>

            <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "24px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "13px", color: "#64748b" }}>
                <div style={{ backgroundColor: "rgba(241, 245, 249, 0.8)", padding: "6px", borderRadius: "8px" }}><Calendar size={15} color="#2563eb" /></div>
                <span style={{ fontWeight: "500" }}>{new Date(event.start_date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "13px", color: "#64748b" }}>
                <div style={{ backgroundColor: "rgba(241, 245, 249, 0.8)", padding: "6px", borderRadius: "8px" }}><MapPin size={15} color="#2563eb" /></div>
                <span style={{ fontWeight: "500" }}>{event.venue || "IDEA Lab Main Hall"}</span>
              </div>
            </div>

            <div onClick={(e) => e.stopPropagation()}>
              {renderButton(event)}
            </div>
          </div>
        ))}
        {events.length === 0 && !fetching && (
          <div style={{ gridColumn: "1/-1", textAlign: "center", padding: "80px 20px", color: "#64748b" }}>
            <Box size={50} style={{ opacity: 0.2, marginBottom: "16px" }} />
            <p style={{ fontSize: "18px", fontWeight: "700", fontFamily: "'Manrope', sans-serif", color: "#0f172a" }}>No workshops found</p>
            <p style={{ fontSize: "14px" }}>Try changing your search or category filter</p>
          </div>
        )}
      </div>

      {/* Details Modal */}
      {selectedEvent && (
        <div style={{ 
          position: "fixed", inset: 0, backgroundColor: "rgba(15, 23, 42, 0.4)", 
          backdropFilter: "blur(12px)", display: "flex", justifyContent: "center", 
          alignItems: "center", zIndex: 100 
        }} onClick={() => setSelectedEvent(null)}>
          <div style={{ 
            backgroundColor: "#ffffff", padding: "32px", borderRadius: "24px", 
            width: "90%", maxWidth: "560px", boxShadow: "0 25px 50px -12px rgba(15, 23, 42, 0.15)",
            position: "relative", border: "1px solid rgba(226, 232, 240, 0.8)"
          }} onClick={e => e.stopPropagation()}>
            <button onClick={() => setSelectedEvent(null)} style={{ position: "absolute", top: "20px", right: "20px", border: "none", background: "none", cursor: "pointer", color: "#64748b" }}>
              <X size={20} />
            </button>
            
            <div style={{ display: "inline-flex", padding: "4px 12px", borderRadius: "50px", backgroundColor: "rgba(37, 99, 235, 0.08)", color: "#2563eb", fontSize: "11px", fontWeight: "700", marginBottom: "16px" }}>
              {formatLabel(selectedEvent.event_type)}
            </div>
            <h2 style={{ fontSize: "22px", fontWeight: "700", fontFamily: "'Manrope', sans-serif", color: "#0f172a", marginBottom: "16px" }}>{selectedEvent.event_name}</h2>
            
            <p style={{ fontSize: "14px", color: "#64748b", lineHeight: "1.6", marginBottom: "24px" }}>{selectedEvent.description || "Join us for an immersive session focused on practical skills and industry insights."}</p>
            
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "28px" }}>
              <div style={{ backgroundColor: "#f8fafc", padding: "16px", borderRadius: "14px", border: "1px solid #f1f5f9" }}>
                <p style={{ fontSize: "11px", fontWeight: "700", color: "#94a3b8", textTransform: "uppercase", marginBottom: "4px" }}>Event Timing</p>
                <p style={{ fontSize: "14px", fontWeight: "600", color: "#0f172a" }}>{selectedEvent.start_date} - {selectedEvent.end_date}</p>
              </div>
              <div style={{ backgroundColor: "#f8fafc", padding: "16px", borderRadius: "14px", border: "1px solid #f1f5f9" }}>
                <p style={{ fontSize: "11px", fontWeight: "700", color: "#94a3b8", textTransform: "uppercase", marginBottom: "4px" }}>Location</p>
                <p style={{ fontSize: "14px", fontWeight: "600", color: "#0f172a" }}>{selectedEvent.venue || "IDEA Lab Complex"}</p>
              </div>
            </div>

            <div onClick={e => e.stopPropagation()}>
              {renderButton(selectedEvent)}
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {confirmEvent && (
        <div style={{ 
          position: "fixed", inset: 0, backgroundColor: "rgba(15, 23, 42, 0.4)", 
          backdropFilter: "blur(12px)", display: "flex", justifyContent: "center", 
          alignItems: "center", zIndex: 110 
        }}>
          <div style={{ 
            backgroundColor: "#ffffff", padding: "32px", borderRadius: "24px", 
            width: "90%", maxWidth: "460px", textAlign: "center",
            border: "1px solid rgba(226, 232, 240, 0.8)", boxShadow: "0 25px 50px -12px rgba(15, 23, 42, 0.15)"
          }}>
            <div style={{ 
              backgroundColor: "rgba(37, 99, 235, 0.1)", width: "64px", height: "64px", 
              borderRadius: "50%", display: "flex", justifyContent: "center", 
              alignItems: "center", margin: "0 auto 20px" 
            }}>
              <Info size={32} color="#2563eb" />
            </div>
            <h2 style={{ fontSize: "20px", fontWeight: "700", fontFamily: "'Manrope', sans-serif", color: "#0f172a", marginBottom: "12px" }}>Confirm Registration</h2>
            <p style={{ fontSize: "14px", color: "#64748b", lineHeight: "1.5", marginBottom: "28px" }}>
              You are about to register for <strong>{confirmEvent.name}</strong>. Your application will be sent for admin approval.
            </p>
            <div style={{ display: "flex", gap: "12px" }}>
              <button onClick={() => setConfirmEvent(null)} style={{ flex: 1, padding: "12px", borderRadius: "10px", border: "1px solid #e2e8f0", backgroundColor: "#ffffff", fontWeight: "600", color: "#64748b", cursor: "pointer" }}>Cancel</button>
              <button onClick={handleConfirmRegistration} style={{ flex: 1, padding: "12px", borderRadius: "10px", border: "none", backgroundColor: "#2563eb", fontWeight: "600", color: "#ffffff", cursor: "pointer" }}>Confirm</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default LiveEvents;