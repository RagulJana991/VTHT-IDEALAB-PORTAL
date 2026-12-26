import { NavLink } from "react-router-dom";
import { useState } from "react";
import {
  LayoutDashboard,
  Radio,
  Award,
  Headset,
  PanelLeft,
  Microscope,
  UserCircle,
  ChevronRight,
  FolderUp
} from "lucide-react";
import "./StudentSidebar.css";

function StudentSidebar({ isOpen, onToggle }) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const userType = localStorage.getItem("aicte_user_type");
  const isSchoolUser = userType === "SCHOOL";
  const schoolType = localStorage.getItem("aicte_school_type");

  const menuItems = [
    { path: "/student/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { path: "/student/events", label: "Events Explorer", icon: Radio },
    { path: "/student/certificates", label: "Certificates", icon: Award },
    { path: "/student/lab-access", label: "Lab Access Request", icon: Microscope },
    { path: "/student/project-submission", label: "Project Submission", icon: FolderUp },
    { path: isSchoolUser ? "/student/school-profile" : "/student/profile", label: "Profile & Identity", icon: UserCircle },
    { path: "/student/help", label: "Help Desk", icon: Headset },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="student-sidebar-overlay"
          onClick={onToggle}
        />
      )}

      <aside className={`student-sidebar ${isCollapsed ? "collapsed" : ""} ${isOpen ? "open" : ""}`}>
        <div className="student-sidebar-header">
          {!isCollapsed && (
            <div className="sidebar-brand">
              <div className="brand-text">
                  <h2 className="instagram-brand-title">
                    {localStorage.getItem("aicte_user_type") === "SCHOOL" ? "SCHOOL MENU" : "STUDENT & FACULTY"}
                  </h2>
                  <span className="brand-subtitle">
                    {isSchoolUser 
                      ? (schoolType === "TEACHER" ? "School Teacher" : "School Student")
                      : "Institutional Login"}
                  </span>
              </div>
            </div>
          )}

          <button
            className="student-mobile-toggle"
            onClick={onToggle}
            aria-label="Close sidebar"
          >
            <div className="hamburger-line"></div>
            <div className="hamburger-line"></div>
            <div className="hamburger-line"></div>
          </button>

          <button
            className="student-collapse-btn"
            onClick={() => setIsCollapsed(!isCollapsed)}
            aria-label="Toggle sidebar"
            title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
          >
            <PanelLeft size={18} />
          </button>
        </div>

        <nav className="student-sidebar-nav">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `student-sidebar-link ${isActive ? "active" : ""}`
              }
              title={isCollapsed ? item.label : ""}
              onClick={() => {
                if (window.innerWidth <= 768 && isOpen) {
                  onToggle();
                }
              }}
            >
              <div className="menu-item-left">
                <div className="sidebar-icon-wrapper">
                    <item.icon size={18} className="student-sidebar-icon" />
                </div>
                {!isCollapsed && <span className="student-sidebar-label">{item.label}</span>}
              </div>
              {!isCollapsed && <ChevronRight size={14} className="chevron" />}
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
}

export default StudentSidebar;