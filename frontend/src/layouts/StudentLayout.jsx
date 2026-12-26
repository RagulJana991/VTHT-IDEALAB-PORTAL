import { useState, useEffect } from "react";
import Header from "../components/Header";
import StudentSidebar from "../components/StudentSidebar";
import QuantumBackground from "../components/ui/QuantumBackground";
import { Outlet } from "react-router-dom";
import API_BASE_URL from "../config/api";
import "../styles/StudentTheme.css";

function StudentLayout() {
  const [notifications, setNotifications] = useState([]);
  const [student, setStudent] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    const fetchNotifications = async () => {
      const userType = localStorage.getItem("aicte_user_type") || "INSTITUTIONAL";
      const studentId = userType === "FACULTY" ? localStorage.getItem("aicte_faculty_id") : localStorage.getItem("aicte_student_id");
      
      if (!studentId) return;

      try {
        const response = await fetch(`${API_BASE_URL}/api/dashboard/student_stats.php?student_id=${studentId}&user_type=${userType}&t=${Date.now()}`);
        const result = await response.json();
        if (result.status === "success") {
          setNotifications(result.data.notifications || []);
          setStudent(result.data.student || null);
        }
      } catch (error) {
        console.error("Failed to fetch notifications:", error);
      }
    };

    fetchNotifications();

    const handleProfileUpdate = () => {
      fetchNotifications();
    };

    window.addEventListener('profileUpdated', handleProfileUpdate);

    // Refresh every 5 minutes
    const interval = setInterval(fetchNotifications, 5 * 60 * 1000);
    return () => {
      clearInterval(interval);
      window.removeEventListener('profileUpdated', handleProfileUpdate);
    };
  }, []);

  return (
    <div className="student-portal" style={{ height: "100vh", display: "flex", flexDirection: "column", overflow: "hidden" }}>
      <QuantumBackground />
      <Header
        notifications={notifications}
        user={student}
        onMenuClick={() => setIsSidebarOpen(!isSidebarOpen)}
      />

      <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>
        {/* Sidebar: Fixed, Permanent, No-Shift */}
        <div style={{ height: "100%", overflow: "hidden" }}>
          <StudentSidebar isOpen={isSidebarOpen} onToggle={() => setIsSidebarOpen(!isSidebarOpen)} />
        </div>

        <main
          style={{
            flex: 1,
            padding: "24px",
            background: "transparent",
            overflowY: "auto",
            width: "100%",
          }}
        >
          <div style={{ maxWidth: "1400px", margin: "0 auto" }}>
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}

export default StudentLayout;