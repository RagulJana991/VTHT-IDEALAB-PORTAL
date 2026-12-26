import React, { useState } from "react";
import LiveEvents from "./LiveEvents";
import MyRegistrations from "./MyRegistrations";
import { Radio, ClipboardCheck, Sparkles } from "lucide-react";

function Events() {
  const [activeTab, setActiveTab] = useState("all");

  return (
    <div style={{ minHeight: "100vh", padding: "0 0 60px 0", fontFamily: "'Inter', sans-serif" }}>
      {/* Premium Glass Header Card */}
      <div style={{
        background: "rgba(255, 255, 255, 0.85)",
        backdropFilter: "blur(14px)",
        WebkitBackdropFilter: "blur(14px)",
        borderRadius: "20px",
        padding: "24px 32px",
        border: "1px solid rgba(226, 232, 240, 0.8)",
        boxShadow: "0 10px 25px -5px rgba(15, 23, 42, 0.04)",
        display: "flex",
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: "32px",
        flexWrap: "wrap",
        gap: "20px"
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <div style={{
            width: "44px",
            height: "44px",
            borderRadius: "12px",
            background: "linear-gradient(135deg, rgba(37, 99, 235, 0.12), rgba(139, 92, 246, 0.12))",
            border: "1px solid rgba(37, 99, 235, 0.2)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center"
          }}>
            <Sparkles size={22} color="#2563eb" />
          </div>
          <div>
            <h1 style={{ 
              fontSize: "26px", 
              fontWeight: "700", 
              fontFamily: "'Manrope', sans-serif",
              color: "#0f172a", 
              margin: 0, 
              letterSpacing: "-0.02em" 
            }}>
              Event Registration Center
            </h1>
            <p style={{ fontSize: "14px", color: "#64748b", margin: "4px 0 0 0", fontWeight: "500" }}>
              Discover, register, and manage your learning journey.
            </p>
          </div>
        </div>

        {/* Top Right Segmented Navigation */}
        <div style={{
          display: "inline-flex",
          background: "rgba(241, 245, 249, 0.9)",
          padding: "5px",
          borderRadius: "14px",
          border: "1px solid rgba(226, 232, 240, 0.9)",
          boxShadow: "inset 0 1px 2px rgba(15, 23, 42, 0.03)",
          alignItems: "center"
        }}>
          <TabButton 
             active={activeTab === "all"} 
             onClick={() => setActiveTab("all")}
             icon={Radio}
             label="Explore Events"
          />
          <TabButton 
             active={activeTab === "my"} 
             onClick={() => setActiveTab("my")}
             icon={ClipboardCheck}
             label="My Registrations"
          />
        </div>
      </div>

      <div className="tab-content-anim" key={activeTab}>
        {activeTab === "all" ? <LiveEvents isTab /> : <MyRegistrations isTab />}
      </div>

      <style>{`
        .tab-content-anim {
          animation: fadeSlideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        @keyframes fadeSlideUp {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}

function TabButton({ active, onClick, icon: Icon, label }) {
  return (
    <button
      onClick={onClick}
      style={{
        display: "flex",
        alignItems: "center",
        gap: "8px",
        padding: "10px 20px",
        borderRadius: "10px",
        border: active ? "1px solid rgba(37, 99, 235, 0.2)" : "1px solid transparent",
        background: active ? "#ffffff" : "transparent",
        color: active ? "#2563eb" : "#64748b",
        fontSize: "14px",
        fontWeight: "600",
        cursor: "pointer",
        transition: "all 0.2s ease",
        boxShadow: active ? "0 4px 12px rgba(37, 99, 235, 0.08)" : "none",
      }}
      onMouseEnter={e => {
        if (!active) {
          e.currentTarget.style.color = "#0f172a";
          e.currentTarget.style.background = "rgba(255,255,255,0.6)";
        }
      }}
      onMouseLeave={e => {
        if (!active) {
          e.currentTarget.style.color = "#64748b";
          e.currentTarget.style.background = "transparent";
        }
      }}
    >
      <Icon size={16} style={{ color: active ? "#2563eb" : "#64748b", transition: "color 0.2s" }} />
      {label}
    </button>
  );
}

export default Events;
