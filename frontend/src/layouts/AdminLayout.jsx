import { useState, useEffect } from "react";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import { Outlet, useLocation } from "react-router-dom";
import "../styles/AdminTheme.css";

function AdminLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const location = useLocation();

  // Close sidebar on navigation (mobile)
  useEffect(() => {
    setIsSidebarOpen(false);
  }, [location]);

  return (
    <div className="admin-portal" style={{ height: "100vh", display: "flex", flexDirection: "column", overflow: "hidden" }}>
      {/* Ambient Light Aurora Background Blobs */}
      <div className="admin-aurora-bg">
        <div className="admin-aurora-blob-1" />
        <div className="admin-aurora-blob-2" />
        <div className="admin-aurora-blob-3" />
      </div>

      <Header onMenuClick={() => setIsSidebarOpen(!isSidebarOpen)} />

      <div style={{ flex: 1, display: "flex", position: "relative", overflow: "hidden" }}>
        {/* Sidebar with Responsive Container */}
        <div className={`sidebar-container ${isSidebarOpen ? "open" : ""}`}>
          <Sidebar />
        </div>

        {/* Mobile Overlay */}
        {isSidebarOpen && (
          <div
            onClick={() => setIsSidebarOpen(false)}
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: "rgba(15, 23, 42, 0.4)",
              backdropFilter: "blur(4px)",
              zIndex: 998,
              transition: "opacity 0.3s ease"
            }}
          />
        )}

        <main
          className="admin-portal-content"
          style={{
            flex: 1,
            padding: "min(32px, 4vw)",
            background: "transparent",
            overflowY: "auto",
            width: "100%",
          }}
        >
          <div
            style={{
              width: "100%",
              maxWidth: "1400px",
              margin: "0 auto",
            }}
          >
            <Outlet />
          </div>
        </main>
      </div>

      <style>{`
        .sidebar-container {
          z-index: 999;
          transition: transform 0.3s ease;
        }

        @media (max-width: 1024px) {
          .sidebar-container {
            position: absolute;
            top: 0;
            left: 0;
            bottom: 0;
            transform: translateX(-100%);
          }
          .sidebar-container.open {
            transform: translateX(0);
          }
        }
      `}</style>
    </div>
  );
}

export default AdminLayout;
