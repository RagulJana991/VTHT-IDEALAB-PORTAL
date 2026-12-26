// Sidebar component for Admin Dashboard
import {
  PanelLeft,
  LayoutDashboard,
  Calendar,
  Users,
  ClipboardCheck,
  MessageSquare,
  Award,
  FileText,
  BarChart3,
  Target,
  Beaker,
  FolderCheck,
  QrCode,
  Sparkles,
  Cpu,
  FlaskConical,
  Video,
  UserCheck,
  ChevronDown,
  ChevronRight,
  FileBadge,
  GraduationCap,
  CheckCircle2,
  Rocket,
} from "lucide-react";
import { NavLink, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import "./Sidebar.css";

function Sidebar() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const location = useLocation();

  const isGeneralCertActive = location.pathname.startsWith("/admin/general-certificates");
  const [isGeneralCertOpen, setIsGeneralCertOpen] = useState(isGeneralCertActive);

  // Auto-expand General Certificate if user navigates to any of its child routes
  useEffect(() => {
    if (isGeneralCertActive) {
      setIsGeneralCertOpen(true);
    }
  }, [location.pathname, isGeneralCertActive]);

  const menuItems = [
    { path: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { path: "/admin/events", label: "Events", icon: Calendar },
    { path: "/admin/registrations", label: "Registrations", icon: Users },
    { path: "/admin/attendance", label: "Attendance", icon: ClipboardCheck },
    { path: "/attendance-portal", label: "Attendance Portal", icon: QrCode, newWindow: true },
    { path: "/admin/popup-settings", label: "Popup", icon: Sparkles },
    { path: "/admin/vlogs", label: "Vlog", icon: Video },
    { path: "/admin/ambassadors", label: "Ambassadors", icon: UserCheck },
    { path: "/admin/feedback", label: "Feedback", icon: MessageSquare },
    { path: "/admin/certificates", label: "Certificates", icon: Award },
    {
      id: "general-certificates",
      label: "General Certificate",
      icon: FileBadge,
      children: [
        { path: "/admin/general-certificates/internship", label: "Internship", icon: GraduationCap },
        { path: "/admin/general-certificates/project-completion", label: "Project Completion", icon: CheckCircle2 },
        { path: "/admin/general-certificates/bootcamp", label: "Bootcamp", icon: Rocket },
      ],
    },
    { path: "/admin/evidence", label: "Event Documents", icon: FileText },
    { path: "/admin/laboratories", label: "Laboratories", icon: FlaskConical },
    { path: "/admin/lab-access", label: "Lab Access Management", icon: Beaker },
    { path: "/admin/components-equipments", label: "Components and Equipments", icon: Cpu },
    { path: "/admin/project-review", label: "Project Review", icon: FolderCheck },
    { path: "/admin/outcomes", label: "Outcomes", icon: Target },
    { path: "/admin/analytics", label: "Analytics", icon: BarChart3 },
  ];

  return (
    <aside className={`admin-sidebar ${isCollapsed ? "collapsed" : ""}`}>
      <div className="sidebar-header">
        <h3 className="sidebar-title">Admin Menu</h3>
        <button
          className="collapse-btn"
          onClick={() => setIsCollapsed(!isCollapsed)}
          aria-label="Toggle sidebar"
          title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
        >
          <PanelLeft size={20} strokeWidth={1.5} />
        </button>
      </div>

      <nav className="sidebar-nav">
        {menuItems.map((item) => {
          if (item.children) {
            const hasActiveChild = item.children.some((child) =>
              location.pathname.startsWith(child.path)
            );

            return (
              <div key={item.id} className="sidebar-group-item">
                <button
                  type="button"
                  className={`sidebar-dropdown-toggle ${hasActiveChild ? "has-active-child" : ""}`}
                  onClick={() => {
                    if (isCollapsed) {
                      setIsCollapsed(false);
                      setIsGeneralCertOpen(true);
                    } else {
                      setIsGeneralCertOpen(!isGeneralCertOpen);
                    }
                  }}
                  title={isCollapsed ? item.label : ""}
                >
                  <div className="sidebar-dropdown-left">
                    <item.icon size={20} className="sidebar-icon" />
                    <span className="sidebar-label">{item.label}</span>
                  </div>
                  {!isCollapsed && (
                    <span className="sidebar-chevron">
                      {isGeneralCertOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                    </span>
                  )}
                </button>

                {!isCollapsed && isGeneralCertOpen && (
                  <div className="sidebar-submenu">
                    {item.children.map((child) => (
                      <NavLink
                        key={child.path}
                        to={child.path}
                        className={({ isActive }) =>
                          `sidebar-sublink ${isActive ? "active" : ""}`
                        }
                      >
                        <child.icon size={16} className="sidebar-subicon" />
                        <span className="sidebar-sublabel">{child.label}</span>
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>
            );
          }

          return item.newWindow ? (
            <a
              key={item.path}
              href={item.path}
              target="_blank"
              rel="noopener noreferrer"
              className="sidebar-link"
              title={isCollapsed ? item.label : ""}
            >
              <item.icon size={20} className="sidebar-icon" />
              <span className="sidebar-label">{item.label}</span>
            </a>
          ) : (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? "active" : ""}`
              }
              title={isCollapsed ? item.label : ""}
            >
              <item.icon size={20} className="sidebar-icon" />
              <span className="sidebar-label">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}

export default Sidebar;
