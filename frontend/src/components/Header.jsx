import { useLocation, useNavigate, Link } from "react-router-dom";
import { useState, useRef, useEffect } from "react";
import veltechLogo from "../assets/logos/veltech.png";
import aicteLogo from "../assets/logos/aicte.jpeg";
import ideaLabLogo from "../assets/logos/idealab.jpeg";
import Badge from "./ui/Badge";
import API_BASE_URL from "../config/api";

const UPLOAD_BASE_URL = API_BASE_URL.replace('/backend', '/uploads');

function Header({ onMenuClick, notifications = [], user = null }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [showNotifications, setShowNotifications] = useState(false);
  const [photoTimestamp, setPhotoTimestamp] = useState(Date.now());
  const notificationRef = useRef(null);

  // Determine role based on current path and user type
  const getCurrentRole = () => {
    if (location.pathname.startsWith("/admin")) return "ADMIN";
    if (location.pathname.startsWith("/student")) {
      const userType = localStorage.getItem("aicte_user_type");
      if (userType === "FACULTY") return "FACULTY";
      if (userType === "SCHOOL") {
        const schoolType = localStorage.getItem("aicte_school_type");
        return schoolType === "TEACHER" ? "SCHOOL TEACHER" : "SCHOOL STUDENT";
      }
      return "STUDENT";
    }
    if (location.pathname.startsWith("/reviewer")) return "REVIEWER";
    return "GUEST";
  };

  // Determine profile page based on user type
  const getProfilePath = () => {
    const userType = localStorage.getItem("aicte_user_type");
    if (userType === "SCHOOL") return "/student/school-profile";
    return "/student/profile";
  };

  const role = getCurrentRole();

  const handleLogout = () => {
    localStorage.clear();
    sessionStorage.clear();
    navigate("/");
  };

  useEffect(() => {
    function handleClickOutside(event) {
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    }
    const handleProfileUpdate = () => {
      setPhotoTimestamp(Date.now());
    };

    window.addEventListener('profileUpdated', handleProfileUpdate);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener('profileUpdated', handleProfileUpdate);
    };
  }, []);

  const isLightHeader = role === "ADMIN" || role === "STUDENT" || role === "FACULTY" || role === "SCHOOL STUDENT" || role === "SCHOOL TEACHER";

  return (
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 1000,
          height: "64px",
          background: isLightHeader ? "rgba(255, 255, 255, 0.88)" : "#1F2F56",
          backdropFilter: isLightHeader ? "blur(16px)" : "none",
          WebkitBackdropFilter: isLightHeader ? "blur(16px)" : "none",
          color: isLightHeader ? "#0f172a" : "#ffffff",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 20px",
          borderBottom: isLightHeader ? "1px solid rgba(226, 232, 240, 0.85)" : "none",
          boxShadow: isLightHeader ? "0 4px 20px rgba(15, 23, 42, 0.03)" : "0 2px 4px rgba(0,0,0,0.1)"
        }}
      >
      {/* Left Area: Hamburger + Logos */}
      <div style={{ display: "flex", alignItems: "center", gap: "12px", minWidth: 0 }}>
        {/* Mobile Menu Button - Hidden on Desktop */}
        <button
          onClick={onMenuClick}
          className="mobile-menu-btn"
          style={{
            display: "none",
            background: "none",
            border: "none",
            color: isLightHeader ? "#0f172a" : "white",
            cursor: "pointer",
            padding: "10px",
            marginRight: "8px",
            flexDirection: "column",
            gap: "5px",
            justifyContent: "center",
            alignItems: "center"
          }}
        >
          <div style={{ width: "24px", height: "2px", backgroundColor: isLightHeader ? "#0f172a" : "white", borderRadius: "2px", transition: "all 0.3s" }}></div>
          <div style={{ width: "24px", height: "2px", backgroundColor: isLightHeader ? "#0f172a" : "white", borderRadius: "2px", transition: "all 0.3s" }}></div>
          <div style={{ width: "24px", height: "2px", backgroundColor: isLightHeader ? "#0f172a" : "white", borderRadius: "2px", transition: "all 0.3s" }}></div>
        </button>

        <div style={{ display: "flex", alignItems: "center", gap: "8px", overflow: "hidden" }}>
          <img src={aicteLogo} alt="AICTE" style={{ height: "32px", borderRadius: "4px" }} />
          <img src={ideaLabLogo} alt="IDEA Lab" style={{ height: "32px", borderRadius: "4px" }} />
          <img src={veltechLogo} alt="Vel Tech" style={{ height: "32px", borderRadius: "4px" }} />

          <span style={{
            marginLeft: "4px"
          }} className="header-title instagram-admin-brand">
            AICTE IDEA LAB
          </span>
        </div>
      </div>

      {/* Right Area: Notifications + User Profile + Logout */}
      <div style={{ display: "flex", alignItems: "center", gap: "10px", flexShrink: 0 }}>
        
        {/* User Profile Info */}
        {user && (
          <div 
            onClick={() => navigate(getProfilePath())}
            style={{ 
              display: "flex", 
              alignItems: "center", 
              gap: "10px", 
              padding: "4px 8px", 
              borderRadius: "8px", 
              cursor: "pointer",
              transition: "background 0.2s"
            }}
            onMouseEnter={e => e.currentTarget.style.backgroundColor = isLightHeader ? "rgba(0,0,0,0.05)" : "rgba(255,255,255,0.1)"}
            onMouseLeave={e => e.currentTarget.style.backgroundColor = "transparent"}
          >
            <div className="hidden-mobile" style={{ textAlign: "right" }}>
              <div style={{ fontSize: "13px", fontWeight: "700", color: isLightHeader ? "#0f172a" : "#ffffff" }}>{user.name.split(' ')[0]}</div>
              <div style={{ fontSize: "10px", opacity: 0.7, color: isLightHeader ? "#64748b" : "#ffffff" }}>{user.roll}</div>
            </div>
            <img 
              src={user.profile_photo ? `${UPLOAD_BASE_URL}/profile_photos/${user.profile_photo}?t=${photoTimestamp}` : `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=random`} 
              alt="Profile" 
              style={{ width: "32px", height: "32px", borderRadius: "50%", border: "2px solid #3b82f6", objectFit: "cover" }}
            />
          </div>
        )}

        <div style={{ width: "1px", height: "24px", background: isLightHeader ? "rgba(0,0,0,0.1)" : "rgba(255,255,255,0.2)", margin: "0 5px" }} className="hidden-mobile"></div>

        {/* Notification Bell */}
        {(role === "STUDENT" || role === "FACULTY" || role === "SCHOOL STUDENT" || role === "SCHOOL TEACHER") && (
          <div style={{ position: "relative" }} ref={notificationRef}>
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              style={{
                background: "none",
                border: "none",
                color: isLightHeader ? "#334155" : "white",
                fontSize: "22px",
                cursor: "pointer",
                padding: "4px",
                position: "relative",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                animation: notifications.length > 0 ? "dance 2s infinite" : "none"
              }}
            >
              🔔
              {notifications.length > 0 && (
                <span style={{
                  position: "absolute",
                  top: "0px",
                  right: "0px",
                  backgroundColor: "#ef4444",
                  color: "white",
                  fontSize: "10px",
                  fontWeight: "700",
                  padding: "2px 5px",
                  borderRadius: "99px",
                  border: "2px solid #ffffff"
                }}>
                  {notifications.length}
                </span>
              )}
            </button>

            {showNotifications && (
              <div style={{
                position: "absolute",
                top: "45px",
                right: "0",
                width: "280px",
                backgroundColor: "white",
                borderRadius: "10px",
                boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
                color: "#1f2937",
                overflow: "hidden",
                zIndex: 1100,
                border: "1px solid #e5e7eb"
              }}>
                <div style={{ padding: "12px 16px", borderBottom: "1px solid #f3f4f6", fontWeight: "700", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span>Notifications</span>
                  <Badge label={`${notifications.length} New`} type="warning" />
                </div>
                <div style={{ maxHeight: "300px", overflowY: "auto" }}>
                  {notifications.length > 0 ? (
                    notifications.map((n) => (
                      <div key={n.id} style={{
                        padding: "12px 16px",
                        borderBottom: "1px solid #f9fafb",
                        fontSize: "13px",
                        backgroundColor: n.type === "success" ? "#f0fdf4" : "white"
                      }}>
                        {n.message}
                      </div>
                    ))
                  ) : (
                    <div style={{ padding: "24px", textAlign: "center", fontSize: "13px", color: "#6b7280" }}>
                      No new notifications
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        <div style={{
          backgroundColor: isLightHeader ? "rgba(37, 99, 235, 0.1)" : "rgba(255,255,255,0.15)",
          color: isLightHeader ? "#1d4ed8" : "#ffffff",
          border: isLightHeader ? "1px solid rgba(191, 219, 254, 0.8)" : "none",
          padding: "4px 10px",
          borderRadius: "99px",
          fontSize: "11px",
          fontWeight: "700",
          letterSpacing: "0.5px"
        }} className="hidden-mobile">
          {role}
        </div>

        <button
          onClick={handleLogout}
          style={{
            backgroundColor: isLightHeader ? "rgba(255, 255, 255, 0.9)" : "transparent",
            border: isLightHeader ? "1px solid #cbd5e1" : "1px solid rgba(255,255,255,0.3)",
            color: isLightHeader ? "#334155" : "#ffffff",
            padding: "6px 14px",
            borderRadius: "8px",
            fontSize: "12px",
            fontWeight: "600",
            cursor: "pointer",
            transition: "all 0.2s ease",
          }}
          onMouseEnter={e => {
            if (isLightHeader) {
              e.currentTarget.style.backgroundColor = "#fee2e2";
              e.currentTarget.style.color = "#b91c1c";
              e.currentTarget.style.borderColor = "#fca5a5";
            }
          }}
          onMouseLeave={e => {
            if (isLightHeader) {
              e.currentTarget.style.backgroundColor = "rgba(255, 255, 255, 0.9)";
              e.currentTarget.style.color = "#334155";
              e.currentTarget.style.borderColor = "#cbd5e1";
            }
          }}
        >
          Logout
        </button>
      </div>

      <style>{`
        @keyframes dance {
          0% { transform: rotate(0deg); }
          10% { transform: rotate(15deg); }
          20% { transform: rotate(-10deg); }
          30% { transform: rotate(5deg); }
          40% { transform: rotate(-5deg); }
          100% { transform: rotate(0deg); }
        }
        @keyframes instagramGradient {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        .instagram-admin-brand {
          font-weight: 900 !important;
          font-size: 16px;
          text-transform: uppercase;
          letter-spacing: 1px;
          background: linear-gradient(45deg, #fdf497 0%, #fd5949 30%, #d6249f 60%, #285aeb 100%) !important;
          background-size: 200% auto !important;
          -webkit-background-clip: text !important;
          -webkit-text-fill-color: transparent !important;
          animation: instagramGradient 4s linear infinite !important;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        @media (max-width: 1024px) {
          .mobile-menu-btn { display: flex !important; }
          .header-title { display: none; }
        }
        @media (min-width: 1025px) {
          .mobile-menu-btn { display: none !important; }
          .header-title { display: block !important; }
        }
      `}</style>
    </header>
  );
}

export default Header;