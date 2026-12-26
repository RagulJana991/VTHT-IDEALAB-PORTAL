import React, { useState, useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { 
  Calendar, CheckCircle, Clock, Award, Shield, Activity, 
  Zap, Download, BrainCircuit, Lightbulb, BookOpen, 
  GraduationCap, TrendingUp, Target, ChevronRight, Play, ExternalLink, X
} from "lucide-react";
import API_BASE_URL from "../../config/api";
import heroImg from "../../assets/illustrations/student_dashboard_hero.png";

function StudentDashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAIModal, setShowAIModal] = useState(false);
  const [selectedDeptForAI, setSelectedDeptForAI] = useState(null);

  // Prevent background scroll when modal is active
  useEffect(() => {
    if (showAIModal || selectedDeptForAI) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [showAIModal, selectedDeptForAI]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      const userType = localStorage.getItem("aicte_user_type") || "INSTITUTIONAL";
      const studentId = userType === "FACULTY" ? localStorage.getItem("aicte_faculty_id") : localStorage.getItem("aicte_student_id");
      
      if (!studentId) {
        setError("No student ID found. Please login again.");
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(
          `${API_BASE_URL}/api/dashboard/student_stats.php?student_id=${studentId}&user_type=${userType}`
        );
        const result = await response.json();

        if (result.status === "success") {
          setData(result.data);
        } else {
          setError(result.message || "Failed to fetch dashboard data");
        }
      } catch (err) {
        setError("Network error. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div style={{ padding: "60px", textAlign: "center", color: "#64748b", minHeight: "60vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <div className="animate-spin inline-block w-10 h-10 border-4 border-current border-t-transparent text-blue-600 rounded-full" role="status">
          <span className="sr-only">Loading...</span>
        </div>
        <p style={{ marginTop: "20px", fontSize: "15px", fontWeight: "600", color: "#0f172a" }}>Initializing Student Portal...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: "40px", textAlign: "center", color: "#ef4444", fontWeight: "600" }}>
        {error}
      </div>
    );
  }

  const { student, summary, events, recentActivity } = data;

  // Profile Completion logic
  const fields = ['name', 'department', 'roll', 'mobile_number', 'dob', 'section', 'profile_photo', 'resume_link', 'linkedin_link', 'github_link', 'portfolio_link'];
  const completed = fields.filter(f => student && student[f] && student[f] !== "" && student[f] !== null);
  const profilePercent = student ? Math.round((completed.length / fields.length) * 100) : 0;

  // Achievement Categories
  const achievementProgress = {
    overall: 0,
    categories: [
      { name: "Events Participated", current: summary.registered, max: Math.max(summary.registered + 2, 10), color: "#2563eb" },
      { name: "Certificates Earned", current: summary.certificates, max: Math.max(summary.certificates + 2, 5), color: "#059669" },
      { name: "AI Learning Tools", current: 4, max: 10, color: "#7c3aed" },
      { name: "Lab Access Requests", current: summary.labRequests, max: Math.max(summary.labRequests + 1, 5), color: "#db2777" }
    ]
  };
  const totalScore = achievementProgress.categories.reduce((acc, cat) => acc + cat.current, 0);
  const totalMax = achievementProgress.categories.reduce((acc, cat) => acc + cat.max, 0);
  achievementProgress.overall = Math.round((totalScore / totalMax) * 100);

  // Timeline Data
  const timelineData = recentActivity && recentActivity.length > 0 ? recentActivity.slice(0, 5) : [];

  return (
    <div style={{ 
      padding: "0 0 60px 0", 
      color: "#0f172a", 
      fontFamily: "'Inter', sans-serif" 
    }}>
      {/* 1. HERO SECTION */}
      <div style={{ 
        display: "flex", 
        flexWrap: "wrap", 
        background: "rgba(255, 255, 255, 0.85)", 
        backdropFilter: "blur(14px)",
        WebkitBackdropFilter: "blur(14px)",
        borderRadius: "24px", 
        overflow: "hidden",
        marginBottom: "28px", 
        border: "1px solid rgba(226, 232, 240, 0.8)", 
        boxShadow: "0 10px 25px -5px rgba(15, 23, 42, 0.04)"
      }}>
        {/* Left Side: Dynamic Welcome Area */}
        <div style={{ flex: "1 1 400px", padding: "36px 40px", display: "flex", flexDirection: "column", justifyContent: "center", position: "relative", zIndex: 2 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", backgroundColor: "rgba(37, 99, 235, 0.08)", color: "#2563eb", padding: "6px 14px", borderRadius: "50px", fontSize: "12px", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.5px", width: "fit-content", marginBottom: "16px", border: "1px solid rgba(37, 99, 235, 0.15)" }}>
            <Zap size={14} /> AICTE IDEA Lab
          </div>
          <h2 style={{ fontSize: "18px", color: "#64748b", marginBottom: "4px", fontWeight: "500" }}>Welcome back,</h2>
          <h1 style={{ fontSize: "38px", fontWeight: "800", fontFamily: "'Manrope', sans-serif", color: "#0f172a", marginBottom: "12px", lineHeight: "1.1", letterSpacing: "-0.02em" }}>{student.name}!</h1>
          <p style={{ fontSize: "15px", color: "#64748b", marginBottom: "24px", lineHeight: "1.6", maxWidth: "480px" }}>
            Explore, learn, innovate and achieve. Your journey of innovation starts here.
          </p>
          
          <div style={{ display: "flex", alignItems: "center", gap: "20px", backgroundColor: "rgba(241, 245, 249, 0.8)", padding: "16px 20px", borderRadius: "16px", border: "1px solid rgba(226, 232, 240, 0.8)", width: "fit-content" }}>
            <div style={{ position: "relative", width: "56px", height: "56px" }}>
              <svg viewBox="0 0 36 36" style={{ width: "100%", height: "100%", transform: "rotate(-90deg)" }}>
                <path
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none" stroke="rgba(226, 232, 240, 0.9)" strokeWidth="3"
                />
                <path
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none" stroke="#2563eb" strokeWidth="3" strokeDasharray={`${profilePercent}, 100`}
                  style={{ strokeLinecap: "round", transition: "stroke-dasharray 1s ease" }}
                />
              </svg>
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "13px", fontWeight: "700", color: "#0f172a" }}>
                {profilePercent}%
              </div>
            </div>
            <div>
              <div style={{ fontSize: "14px", fontWeight: "700", color: "#0f172a", marginBottom: "2px" }}>Profile Completion</div>
              <div style={{ fontSize: "12px", color: "#64748b", marginBottom: "8px" }}>Complete your profile to unlock all features.</div>
              {profilePercent < 100 && (
                <button 
                  onClick={() => navigate("/student/profile")}
                  style={{ 
                    padding: "6px 14px", backgroundColor: "#2563eb", color: "#FFFFFF", border: "none", 
                    borderRadius: "50px", fontSize: "12px", fontWeight: "600", cursor: "pointer",
                    display: "inline-flex", alignItems: "center", gap: "4px", transition: "all 0.2s"
                  }}
                  onMouseEnter={e => e.currentTarget.style.backgroundColor = "#1d4ed8"}
                  onMouseLeave={e => e.currentTarget.style.backgroundColor = "#2563eb"}
                >
                  Complete Profile <ChevronRight size={14} />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right Side: Clean Visible Illustration */}
        <div style={{ 
          flex: "1 1 380px", 
          position: "relative", 
          minHeight: "300px", 
          backgroundColor: "#f8fafc",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden"
        }}>
          <img 
            src={heroImg} 
            alt="Student Innovation" 
            style={{ 
              width: "100%", 
              height: "100%", 
              objectFit: "cover", 
              objectPosition: "center", 
              display: "block"
            }} 
          />
        </div>
      </div>

      {/* 2. KPI SECTION */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "20px", marginBottom: "28px" }}>
        <KPICard title="Registered Events" value={summary.registered} icon={Calendar} color="#2563eb" trend="↑ 3 this month" />
        <KPICard title="Approved Events" value={summary.approved} icon={CheckCircle} color="#059669" trend="↑ 2 this month" />
        <KPICard title="Pending Actions" value={summary.pendingActions} icon={Clock} color="#d97706" trend="⏳ Action Required" />
        <KPICard title="Certificates Earned" value={summary.certificates} icon={Award} color="#7c3aed" trend="View achievements" />
        <KPICard title="Lab Access" value={summary.labRequests} icon={Shield} color="#db2777" trend="● Active Status" />
      </div>

      {/* 3. MIDDLE SECTION: PROGRESS & ACTIVITY */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(380px, 1fr))", gap: "24px", marginBottom: "28px" }}>
        
        {/* Achievement Progress */}
        <div style={{ 
          background: "rgba(255, 255, 255, 0.85)", 
          backdropFilter: "blur(14px)",
          WebkitBackdropFilter: "blur(14px)",
          borderRadius: "20px", 
          padding: "28px", 
          border: "1px solid rgba(226, 232, 240, 0.8)",
          boxShadow: "0 10px 25px -5px rgba(15, 23, 42, 0.04)"
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
            <h2 style={{ fontSize: "17px", fontWeight: "700", fontFamily: "'Manrope', sans-serif", display: "flex", alignItems: "center", gap: "10px", color: "#0f172a", margin: 0 }}>
              <TrendingUp size={18} color="#2563eb" /> Achievement Progress
            </h2>
            <button style={{ background: "none", border: "none", color: "#64748b", fontSize: "13px", fontWeight: "600", cursor: "pointer", display: "flex", alignItems: "center", gap: "2px" }}>
              View Details <ChevronRight size={14} />
            </button>
          </div>
          
          <div style={{ display: "flex", gap: "24px", alignItems: "center" }}>
            {/* Overall Ring */}
            <div style={{ position: "relative", width: "124px", height: "124px", flexShrink: 0 }}>
              <svg viewBox="0 0 36 36" style={{ width: "100%", height: "100%", transform: "rotate(-90deg)" }}>
                <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="rgba(226, 232, 240, 0.8)" strokeWidth="3" />
                <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#2563eb" strokeWidth="3" strokeDasharray={`${achievementProgress.overall}, 100`} style={{ strokeLinecap: "round", transition: "stroke-dasharray 1s ease" }} />
              </svg>
              <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "4px" }}>
                <div style={{ fontSize: "24px", fontWeight: "800", color: "#0f172a", fontFamily: "'Manrope', sans-serif", lineHeight: "1.1", marginBottom: "2px" }}>
                  {achievementProgress.overall}%
                </div>
                <div style={{ fontSize: "9px", color: "#64748b", textTransform: "uppercase", fontWeight: "700", letterSpacing: "0.5px", lineHeight: "1", textAlign: "center" }}>
                  OVERALL PROGRESS
                </div>
              </div>
            </div>
            
            {/* Category Bars */}
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "16px" }}>
              {achievementProgress.categories.map((cat, idx) => (
                <div key={idx}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px", fontSize: "13px", fontWeight: "600" }}>
                    <span style={{ color: "#0f172a" }}>{cat.name}</span>
                    <span style={{ color: "#64748b", fontWeight: "500" }}>{cat.current} / {cat.max}</span>
                  </div>
                  <div style={{ width: "100%", height: "7px", backgroundColor: "rgba(226, 232, 240, 0.8)", borderRadius: "10px", overflow: "hidden" }}>
                    <div style={{ width: `${(cat.current/cat.max)*100}%`, height: "100%", backgroundColor: cat.color, borderRadius: "10px" }}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div style={{ 
          background: "rgba(255, 255, 255, 0.85)", 
          backdropFilter: "blur(14px)",
          WebkitBackdropFilter: "blur(14px)",
          borderRadius: "20px", 
          padding: "28px", 
          border: "1px solid rgba(226, 232, 240, 0.8)",
          boxShadow: "0 10px 25px -5px rgba(15, 23, 42, 0.04)"
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
            <h2 style={{ fontSize: "17px", fontWeight: "700", fontFamily: "'Manrope', sans-serif", display: "flex", alignItems: "center", gap: "10px", color: "#0f172a", margin: 0 }}>
              <Activity size={18} color="#059669" /> Recent Activity
            </h2>
            <button style={{ background: "none", border: "none", color: "#64748b", fontSize: "13px", fontWeight: "600", cursor: "pointer", display: "flex", alignItems: "center", gap: "2px" }}>
              View All <ChevronRight size={14} />
            </button>
          </div>
          
          <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            {recentActivity && recentActivity.length > 0 ? (
              recentActivity.slice(0, 4).map((act, i) => {
                const isApproved = act.status === 'Approved' || act.status === 'Success' || act.status === 'Generated';
                const color = isApproved ? '#059669' : act.status === 'Pending' ? '#d97706' : '#2563eb';
                const IconComponent = act.type === 'event' ? Calendar : act.type === 'certificate' ? Award : Shield;
                
                return (
                  <div key={i} style={{ 
                    display: "flex", 
                    alignItems: "center", 
                    gap: "14px", 
                    padding: "10px 14px", 
                    borderRadius: "12px", 
                    backgroundColor: "rgba(241, 245, 249, 0.6)",
                    border: "1px solid rgba(226, 232, 240, 0.6)"
                  }}>
                    <div style={{ 
                      width: "36px", height: "36px", borderRadius: "10px", backgroundColor: `${color}15`, 
                      display: "flex", alignItems: "center", justifyContent: "center", border: `1px solid ${color}25` 
                    }}>
                      <IconComponent size={16} color={color} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: "14px", fontWeight: "600", color: "#0f172a", marginBottom: "2px" }}>{act.title}</div>
                      <div style={{ fontSize: "12px", color: "#64748b" }}>{new Date(act.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })} • {new Date(act.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
                    </div>
                    <div style={{ 
                      padding: "4px 10px", borderRadius: "50px", fontSize: "11px", fontWeight: "700", 
                      color: color, border: `1px solid ${color}30`, backgroundColor: `${color}12` 
                    }}>
                      {act.status}
                    </div>
                  </div>
                )
              })
            ) : (
              <div style={{ color: "#64748b", fontSize: "14px", textAlign: "center", padding: "20px" }}>No recent activity found.</div>
            )}
          </div>
        </div>
      </div>

      {/* 4. ACTIONS & AI CENTER */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(380px, 1fr))", gap: "24px", marginBottom: "28px" }}>
        
        {/* Quick Actions */}
        <div style={{ 
          background: "rgba(255, 255, 255, 0.85)", 
          backdropFilter: "blur(14px)",
          WebkitBackdropFilter: "blur(14px)",
          borderRadius: "20px", 
          padding: "28px", 
          border: "1px solid rgba(226, 232, 240, 0.8)",
          boxShadow: "0 10px 25px -5px rgba(15, 23, 42, 0.04)"
        }}>
          <h2 style={{ fontSize: "17px", fontWeight: "700", fontFamily: "'Manrope', sans-serif", display: "flex", alignItems: "center", gap: "10px", marginBottom: "20px", color: "#0f172a", margin: "0 0 20px 0" }}>
            <Zap size={18} color="#2563eb" /> Quick Actions
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "14px" }}>
            <ActionCard label="Join Live Event" icon={Play} color="#2563eb" onClick={() => navigate("/student/events")} />
            <ActionCard label="Certificates" icon={Download} color="#059669" onClick={() => navigate("/student/certificates")} />
            <ActionCard label="Lab Access" icon={Shield} color="#db2777" onClick={() => navigate("/student/lab-access")} />
            <ActionCard label="AI Learning" icon={BrainCircuit} color="#7c3aed" onClick={() => setShowAIModal(true)} />
            <ActionCard label="Profile" icon={Target} color="#d97706" onClick={() => navigate("/student/profile")} />
            <ActionCard label="Feedback" icon={Lightbulb} color="#eab308" onClick={() => {}} />
          </div>
        </div>

        {/* AI Learning Center */}
        <div style={{ 
          background: "rgba(255, 255, 255, 0.85)", 
          backdropFilter: "blur(14px)",
          WebkitBackdropFilter: "blur(14px)",
          borderRadius: "20px", 
          padding: "28px", 
          border: "1px solid rgba(226, 232, 240, 0.8)",
          boxShadow: "0 10px 25px -5px rgba(15, 23, 42, 0.04)"
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
            <h2 style={{ fontSize: "17px", fontWeight: "700", fontFamily: "'Manrope', sans-serif", display: "flex", alignItems: "center", gap: "10px", color: "#0f172a", margin: 0 }}>
              <BrainCircuit size={18} color="#7c3aed" /> AI Learning Center
            </h2>
            <button style={{ background: "none", border: "none", color: "#64748b", fontSize: "13px", fontWeight: "600", cursor: "pointer", display: "flex", alignItems: "center", gap: "2px" }}>
              View All <ChevronRight size={14} />
            </button>
          </div>
          <p style={{ fontSize: "13px", color: "#64748b", marginBottom: "20px" }}>Explore AI tools to boost your learning and innovation.</p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
            <AIToolCard title="Flashcards" desc="Generate smart flashcards" icon={Lightbulb} color="#2563eb" />
            <AIToolCard title="Concept Roadmap" desc="Visualize your learning path" icon={TrendingUp} color="#059669" />
            <AIToolCard title="Practice MCQs" desc="Test your knowledge" icon={BookOpen} color="#d97706" />
            <AIToolCard title="Ask AI Tutor" desc="Get instant help from AI" icon={GraduationCap} color="#7c3aed" />
          </div>
        </div>
      </div>

      {/* 5. EVENTS & CERTIFICATES */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(380px, 1fr))", gap: "24px", marginBottom: "28px" }}>
        
        {/* My Events */}
        <div style={{ 
          background: "rgba(255, 255, 255, 0.85)", 
          backdropFilter: "blur(14px)",
          WebkitBackdropFilter: "blur(14px)",
          borderRadius: "20px", 
          padding: "28px", 
          border: "1px solid rgba(226, 232, 240, 0.8)",
          boxShadow: "0 10px 25px -5px rgba(15, 23, 42, 0.04)",
          display: "flex", 
          flexDirection: "column" 
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
            <h2 style={{ fontSize: "17px", fontWeight: "700", fontFamily: "'Manrope', sans-serif", display: "flex", alignItems: "center", gap: "10px", color: "#0f172a", margin: 0 }}>
              <Calendar size={18} color="#2563eb" /> My Events
            </h2>
            <button onClick={() => navigate("/student/events")} style={{ background: "none", border: "none", color: "#64748b", fontSize: "13px", fontWeight: "600", cursor: "pointer", display: "flex", alignItems: "center", gap: "2px" }}>
              View All <ChevronRight size={14} />
            </button>
          </div>
          <div style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
            <div style={{ padding: "5px 14px", backgroundColor: "#2563eb", color: "#FFF", borderRadius: "50px", fontSize: "12px", fontWeight: "600" }}>Upcoming</div>
            <div style={{ padding: "5px 14px", backgroundColor: "rgba(241, 245, 249, 0.8)", color: "#64748b", borderRadius: "50px", fontSize: "12px", fontWeight: "600", border: "1px solid rgba(226, 232, 240, 0.8)" }}>Registered</div>
            <div style={{ padding: "5px 14px", backgroundColor: "rgba(241, 245, 249, 0.8)", color: "#64748b", borderRadius: "50px", fontSize: "12px", fontWeight: "600", border: "1px solid rgba(226, 232, 240, 0.8)" }}>Past</div>
          </div>
          
          <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "16px", textAlign: "center" }}>
            {events.length > 0 ? (
              <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: "12px" }}>
                {events.slice(0,3).map((e, idx) => (
                  <div key={idx} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 16px", backgroundColor: "rgba(241, 245, 249, 0.6)", borderRadius: "12px", border: "1px solid rgba(226, 232, 240, 0.8)" }}>
                    <div style={{ textAlign: "left" }}>
                      <div style={{ fontSize: "14px", fontWeight: "600", color: "#0f172a" }}>{e.name}</div>
                      <div style={{ fontSize: "12px", color: "#64748b" }}>Status: {e.registrationStatus}</div>
                    </div>
                    <ChevronRight size={16} color="#64748b" />
                  </div>
                ))}
              </div>
            ) : (
              <>
                <Calendar size={40} color="#94a3b8" style={{ marginBottom: "12px", opacity: 0.5 }} />
                <h3 style={{ fontSize: "15px", fontWeight: "600", color: "#0f172a", marginBottom: "4px" }}>No upcoming events</h3>
                <p style={{ fontSize: "13px", color: "#64748b", marginBottom: "16px" }}>Discover and join exciting events to enhance your skills.</p>
                <button onClick={() => navigate("/student/events")} style={{ padding: "8px 20px", backgroundColor: "rgba(37, 99, 235, 0.08)", color: "#2563eb", border: "1px solid rgba(37, 99, 235, 0.2)", borderRadius: "50px", fontSize: "13px", fontWeight: "600", cursor: "pointer" }}>Browse Events</button>
              </>
            )}
          </div>
        </div>

        {/* Certificate Preview */}
        <div style={{ 
          background: "rgba(255, 255, 255, 0.85)", 
          backdropFilter: "blur(14px)",
          WebkitBackdropFilter: "blur(14px)",
          borderRadius: "20px", 
          padding: "28px", 
          border: "1px solid rgba(226, 232, 240, 0.8)",
          boxShadow: "0 10px 25px -5px rgba(15, 23, 42, 0.04)",
          display: "flex", 
          flexDirection: "column" 
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
            <h2 style={{ fontSize: "17px", fontWeight: "700", fontFamily: "'Manrope', sans-serif", display: "flex", alignItems: "center", gap: "10px", color: "#0f172a", margin: 0 }}>
              <Award size={18} color="#7c3aed" /> Recent Certificates
            </h2>
            <button onClick={() => navigate("/student/certificates")} style={{ background: "none", border: "none", color: "#64748b", fontSize: "13px", fontWeight: "600", cursor: "pointer", display: "flex", alignItems: "center", gap: "2px" }}>
              View All <ChevronRight size={14} />
            </button>
          </div>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "16px", textAlign: "center" }}>
            {events.filter(e => e.certificate === "Available").length > 0 ? (
               <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: "12px" }}>
               {events.filter(e => e.certificate === "Available").slice(0,3).map((e, idx) => (
                 <div key={idx} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 16px", backgroundColor: "rgba(241, 245, 249, 0.6)", borderRadius: "12px", border: "1px solid rgba(226, 232, 240, 0.8)" }}>
                   <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                     <div style={{ width: "36px", height: "30px", backgroundColor: "rgba(124, 58, 237, 0.1)", borderRadius: "6px", border: "1px solid rgba(124, 58, 237, 0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <Award size={14} color="#7c3aed" />
                     </div>
                     <div style={{ textAlign: "left" }}>
                       <div style={{ fontSize: "14px", fontWeight: "600", color: "#0f172a" }}>{e.name}</div>
                     </div>
                   </div>
                   <button style={{ padding: "6px", backgroundColor: "rgba(124, 58, 237, 0.1)", color: "#7c3aed", borderRadius: "8px", border: "none", cursor: "pointer" }}><Download size={14}/></button>
                 </div>
               ))}
             </div>
            ) : (
              <>
                <Award size={40} color="#94a3b8" style={{ marginBottom: "12px", opacity: 0.5 }} />
                <h3 style={{ fontSize: "15px", fontWeight: "600", color: "#0f172a", marginBottom: "4px" }}>No certificates yet</h3>
                <p style={{ fontSize: "13px", color: "#64748b", marginBottom: "16px" }}>Participate in events and complete programs to earn certificates.</p>
                <button onClick={() => navigate("/student/events")} style={{ padding: "8px 20px", backgroundColor: "rgba(124, 58, 237, 0.08)", color: "#7c3aed", border: "1px solid rgba(124, 58, 237, 0.2)", borderRadius: "50px", fontSize: "13px", fontWeight: "600", cursor: "pointer" }}>Explore Events</button>
              </>
            )}
          </div>
        </div>

      </div>

      {/* 6. TIMELINE */}
      <div style={{ 
        background: "rgba(255, 255, 255, 0.85)", 
        backdropFilter: "blur(14px)",
        WebkitBackdropFilter: "blur(14px)",
        borderRadius: "20px", 
        padding: "28px", 
        border: "1px solid rgba(226, 232, 240, 0.8)",
        boxShadow: "0 10px 25px -5px rgba(15, 23, 42, 0.04)",
        overflowX: "auto" 
      }}>
        <h2 style={{ fontSize: "17px", fontWeight: "700", fontFamily: "'Manrope', sans-serif", display: "flex", alignItems: "center", gap: "10px", marginBottom: "32px", color: "#0f172a", margin: "0 0 32px 0" }}>
          Your Innovation Journey <span style={{ fontSize: "12px", fontWeight: "500", color: "#64748b", marginLeft: "6px" }}>Track your milestones and accomplishments</span>
        </h2>        {timelineData.length > 0 ? (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", minWidth: "750px", position: "relative", padding: "16px 30px 10px 30px" }}>
            {/* Background Pill Track */}
            <div style={{ position: "absolute", top: "42px", left: "60px", right: "60px", height: "8px", borderRadius: "10px", backgroundColor: "rgba(226, 232, 240, 0.7)", zIndex: 0 }}></div>
            
            {/* Aurora Gradient Flow Active Track */}
            <div style={{ 
              position: "absolute", 
              top: "42px", 
              left: "60px", 
              width: `${Math.max((timelineData.length / (timelineData.length + 1)) * 100 - 8, 25)}%`, 
              height: "8px", 
              borderRadius: "10px", 
              background: "linear-gradient(90deg, #2563eb 0%, #7c3aed 50%, #06b6d4 100%)", 
              boxShadow: "0 0 12px rgba(37, 99, 235, 0.4), 0 0 20px rgba(124, 58, 237, 0.25)",
              zIndex: 1 
            }}></div>
            
            {/* Timeline Nodes */}
            {timelineData.map((act, i) => {
              const isApproved = act.status === 'Approved' || act.status === 'Success' || act.status === 'Generated';
              const color = isApproved ? '#059669' : act.status === 'Pending' ? '#d97706' : '#2563eb';
              const IconComponent = act.type === 'event' ? Calendar : act.type === 'certificate' ? Award : Shield;
              
              return (
                <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", zIndex: 2, width: "130px" }}>
                  <div style={{ 
                    width: "52px", height: "52px", borderRadius: "50%", backgroundColor: "#ffffff", 
                    border: `3px solid ${color}`, display: "flex", alignItems: "center", justifyContent: "center",
                    marginBottom: "14px", boxShadow: `0 6px 18px ${color}30, 0 0 0 5px ${color}12`,
                    transition: "transform 0.2s"
                  }}>
                    <IconComponent size={20} color={color} />
                  </div>
                  <div style={{ fontSize: "13px", fontWeight: "700", fontFamily: "'Manrope', sans-serif", color: "#0f172a", textAlign: "center", marginBottom: "3px" }}>
                    {act.type === 'event' ? 'Participated' : act.type === 'certificate' ? 'Certificate' : 'Lab Access'}
                  </div>
                  <div style={{ fontSize: "11px", color: "#64748b", fontWeight: "500", textAlign: "center", whiteSpace: "nowrap" }}>
                    {new Date(act.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </div>
                </div>
              )
            })}
            
            {/* Future Node */}
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", zIndex: 2, width: "130px" }}>
              <div style={{ 
                width: "52px", height: "52px", borderRadius: "50%", backgroundColor: "#ffffff", 
                border: `3px dashed #d97706`, display: "flex", alignItems: "center", justifyContent: "center",
                marginBottom: "14px", boxShadow: "0 6px 18px rgba(217, 119, 6, 0.2), 0 0 0 5px rgba(217, 119, 6, 0.1)"
              }}>
                <Award size={20} color="#d97706" />
              </div>
              <div style={{ fontSize: "13px", fontWeight: "700", fontFamily: "'Manrope', sans-serif", color: "#d97706", textAlign: "center", marginBottom: "3px" }}>
                Keep Innovating!
              </div>
              <div style={{ fontSize: "11px", color: "#64748b", fontWeight: "500", textAlign: "center", whiteSpace: "nowrap" }}>
                Your journey continues...
              </div>
            </div>
            
          </div>
        ) : (
          <div style={{ textAlign: "center", color: "#64748b", padding: "20px" }}>Your innovation journey will appear here once you start participating.</div>
        )}
      </div>

      {/* AI Learning Tools Department Modal */}
      {showAIModal && typeof document !== "undefined" && createPortal(
        <div 
          style={{ 
            position: "fixed", 
            top: 0, 
            left: 0, 
            right: 0, 
            bottom: 0, 
            width: "100vw",
            height: "100vh",
            backgroundColor: "rgba(15, 23, 42, 0.65)", 
            backdropFilter: "blur(8px)", 
            WebkitBackdropFilter: "blur(8px)",
            display: "flex", 
            alignItems: "center", 
            justifyContent: "center", 
            zIndex: 999999, 
            padding: "20px",
            boxSizing: "border-box"
          }} 
          onClick={() => setShowAIModal(false)}
        >
          <div 
            style={{ 
              backgroundColor: "#ffffff", 
              borderRadius: "20px", 
              padding: "28px", 
              width: "100%", 
              maxWidth: "520px", 
              border: "1px solid rgba(226, 232, 240, 0.8)", 
              boxShadow: "0 25px 50px -12px rgba(15, 23, 42, 0.25)",
              position: "relative"
            }} 
            onClick={e => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
              <h2 style={{ fontSize: "20px", fontWeight: "700", fontFamily: "'Manrope', sans-serif", color: "#0f172a", display: "flex", alignItems: "center", gap: "10px", margin: 0 }}>
                <BrainCircuit color="#7c3aed" size={24} /> Select Department
              </h2>
              <button 
                type="button"
                onClick={() => setShowAIModal(false)} 
                aria-label="Close modal"
                style={{ 
                  background: "transparent", 
                  border: "none", 
                  color: "#64748b", 
                  cursor: "pointer", 
                  width: "32px", 
                  height: "32px", 
                  display: "flex", 
                  alignItems: "center", 
                  justifyContent: "center", 
                  borderRadius: "8px",
                  transition: "all 0.15s ease"
                }}
                onMouseEnter={e => { e.currentTarget.style.backgroundColor = "#fee2e2"; e.currentTarget.style.color = "#dc2626"; }}
                onMouseLeave={e => { e.currentTarget.style.backgroundColor = "transparent"; e.currentTarget.style.color = "#64748b"; }}
              >
                <X size={20} />
              </button>
            </div>
            <p style={{ color: "#64748b", fontSize: "14px", marginBottom: "20px", lineHeight: "1.5" }}>
              Choose your department to access specialized AI learning models, datasets, and smart tools.
            </p>
            
            <div style={{ display: "flex", flexDirection: "column", gap: "10px", maxHeight: "55vh", overflowY: "auto", paddingRight: "4px" }}>
              {[
                "Computer Science and Engineering",
                "Computer Science and Engineering (AI&ML)",
                "Artificial Intelligence and Data Science",
                "Information Technology",
                "Electronics and Communication Engineering",
                "Civil Engineering",
                "Bio Technology",
                "Mechanical Engineering",
                "Chemical Engineering"
              ].map((dept, i) => (
                <button 
                  key={i}
                  type="button"
                  style={{ 
                    padding: "14px 18px", 
                    backgroundColor: "rgba(241, 245, 249, 0.8)", 
                    border: "1px solid rgba(226, 232, 240, 0.8)", 
                    borderRadius: "12px", 
                    color: "#0f172a", 
                    fontSize: "14px", 
                    fontWeight: "600",
                    textAlign: "left", 
                    cursor: "pointer", 
                    transition: "all 0.2s", 
                    display: "flex", 
                    alignItems: "center", 
                    justifyContent: "space-between",
                    gap: "12px"
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.backgroundColor = "rgba(37, 99, 235, 0.08)";
                    e.currentTarget.style.borderColor = "rgba(37, 99, 235, 0.3)";
                    e.currentTarget.style.color = "#2563eb";
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.backgroundColor = "rgba(241, 245, 249, 0.8)";
                    e.currentTarget.style.borderColor = "rgba(226, 232, 240, 0.8)";
                    e.currentTarget.style.color = "#0f172a";
                  }}
                  onClick={() => {
                    setShowAIModal(false);
                    setSelectedDeptForAI(dept);
                  }}
                >
                  <span style={{ flex: 1, textAlign: "left" }}>{dept}</span>
                  <ChevronRight size={16} color="#7c3aed" style={{ flexShrink: 0 }} />
                </button>
              ))}
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* AI Tools List Modal */}
      {selectedDeptForAI && typeof document !== "undefined" && createPortal(
        <div 
          style={{ 
            position: "fixed", 
            top: 0, 
            left: 0, 
            right: 0, 
            bottom: 0, 
            width: "100vw",
            height: "100vh",
            backgroundColor: "rgba(15, 23, 42, 0.65)", 
            backdropFilter: "blur(8px)", 
            WebkitBackdropFilter: "blur(8px)",
            display: "flex", 
            alignItems: "center", 
            justifyContent: "center", 
            zIndex: 999999, 
            padding: "20px",
            boxSizing: "border-box"
          }} 
          onClick={() => setSelectedDeptForAI(null)}
        >
          <div 
            style={{ 
              backgroundColor: "#ffffff", 
              borderRadius: "20px", 
              padding: "28px", 
              width: "100%", 
              maxWidth: "750px", 
              border: "1px solid rgba(226, 232, 240, 0.8)", 
              boxShadow: "0 25px 50px -12px rgba(15, 23, 42, 0.25)", 
              maxHeight: "85vh", 
              display: "flex", 
              flexDirection: "column",
              position: "relative"
            }} 
            onClick={e => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "20px" }}>
              <div>
                <h2 style={{ fontSize: "20px", fontWeight: "700", fontFamily: "'Manrope', sans-serif", color: "#0f172a", display: "flex", alignItems: "center", gap: "10px", margin: "0 0 4px 0" }}>
                  <BrainCircuit color="#7c3aed" size={24} /> AI Tools & Resources
                </h2>
                <div style={{ fontSize: "13px", color: "#64748b" }}>Department of {selectedDeptForAI}</div>
              </div>
              <button 
                type="button"
                onClick={() => setSelectedDeptForAI(null)} 
                aria-label="Close modal"
                style={{ 
                  background: "transparent", 
                  border: "none", 
                  color: "#64748b", 
                  cursor: "pointer", 
                  width: "32px", 
                  height: "32px", 
                  display: "flex", 
                  alignItems: "center", 
                  justifyContent: "center", 
                  borderRadius: "8px",
                  transition: "all 0.15s ease"
                }}
                onMouseEnter={e => { e.currentTarget.style.backgroundColor = "#fee2e2"; e.currentTarget.style.color = "#dc2626"; }}
                onMouseLeave={e => { e.currentTarget.style.backgroundColor = "transparent"; e.currentTarget.style.color = "#64748b"; }}
              >
                <X size={20} />
              </button>
            </div>
            
            <div style={{ overflowY: "auto", flex: 1, paddingRight: "4px" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid rgba(226, 232, 240, 0.8)", textAlign: "left" }}>
                    <th style={{ padding: "12px", color: "#64748b", fontSize: "13px", fontWeight: "600", width: "30%" }}>AI Tool</th>
                    <th style={{ padding: "12px", color: "#64748b", fontSize: "13px", fontWeight: "600" }}>Use Case</th>
                  </tr>
                </thead>
                <tbody>
                  {(() => {
                    let tools = [];
                    if (selectedDeptForAI.includes("Artificial")) {
                      tools = [
                        { name: "ChatGPT", url: "https://chatgpt.com/", useCase: "Python programming, ML explanations, Data cleaning, Feature engineering, Model evaluation" },
                        { name: "Kaggle", url: "https://www.kaggle.com/", useCase: "Practice datasets, ML competitions, Portfolios, Learning notebooks" },
                        { name: "Google Colab", url: "https://colab.research.google.com/", useCase: "Run Python in cloud, Train ML/Deep learning models, GPU access" },
                        { name: "Hugging Face", url: "https://huggingface.co/", useCase: "Pretrained AI models, NLP & Computer vision projects, AI deployment" },
                        { name: "GitHub Copilot", url: "https://github.com/features/copilot", useCase: "AI-assisted coding, Code completion, Documentation generation" },
                        { name: "Weights & Biases", url: "https://wandb.ai/", useCase: "Experiment tracking, Model monitoring, Team collaboration" },
                        { name: "TensorFlow", url: "https://www.tensorflow.org/", useCase: "Deep learning, Neural networks, Computer vision, NLP" },
                        { name: "PyTorch", url: "https://pytorch.org/", useCase: "Research-oriented deep learning, LLM development, Generative AI" }
                      ];
                    } else if (selectedDeptForAI.includes("Computer")) {
                      tools = [
                        { name: "ChatGPT", url: "https://chatgpt.com/", useCase: "Data structures & algorithms, System design, Interview prep, Project development" },
                        { name: "GitHub Copilot", url: "https://github.com/features/copilot", useCase: "Faster coding, Debugging, Unit testing" },
                        { name: "GitHub", url: "https://github.com/", useCase: "Portfolio building, Version control, Open-source contributions" },
                        { name: "LeetCode", url: "https://leetcode.com/", useCase: "Placement preparation, Coding challenges, DSA practice" },
                        { name: "Perplexity AI", url: "https://www.perplexity.ai/", useCase: "Technical research, Latest technology trends, Research papers" },
                        { name: "Claude", url: "https://claude.ai/", useCase: "Software documentation, Project reports, Long code analysis" },
                        { name: "Replit", url: "https://replit.com/", useCase: "Online coding, Rapid prototyping, Team projects" },
                        { name: "Postman", url: "https://www.postman.com/", useCase: "API testing, Backend development, Microservices projects" }
                      ];
                    } else if (selectedDeptForAI.includes("Information")) {
                      tools = [
                        { name: "ChatGPT", url: "https://chatgpt.com/", useCase: "Networking concepts, Database queries, Scripting, IT support automation" },
                        { name: "Microsoft Copilot", url: "https://copilot.microsoft.com/", useCase: "Excel automation, Report creation, Productivity tasks" },
                        { name: "GitHub Copilot", url: "https://github.com/features/copilot", useCase: "Scripting, Automation, Web development" },
                        { name: "Postman", url: "https://www.postman.com/", useCase: "API management, Web service testing" },
                        { name: "Docker", url: "https://www.docker.com/", useCase: "Containerization, Application deployment" },
                        { name: "Amazon Web Services (AWS)", url: "https://aws.amazon.com/", useCase: "Cloud computing, Virtual servers, Storage and deployment" },
                        { name: "Google Cloud", url: "https://cloud.google.com/", useCase: "Cloud infrastructure, AI services, Data analytics" },
                        { name: "Wireshark", url: "https://www.wireshark.org/", useCase: "Network analysis, Cybersecurity basics, Troubleshooting" }
                      ];
                    } else if (selectedDeptForAI.includes("Electronics and Communication")) {
                      tools = [
                        { name: "ChatGPT", url: "https://chatgpt.com/", useCase: "Circuit analysis, communication systems concepts" },
                        { name: "MATLAB AI Tools", url: "https://www.mathworks.com/solutions/artificial-intelligence.html", useCase: "Signal processing and simulations" },
                        { name: "Perplexity AI", url: "https://www.perplexity.ai/", useCase: "Research papers and latest technologies" },
                        { name: "Claude", url: "https://claude.ai/", useCase: "Technical report writing" },
                        { name: "NotebookLM", url: "https://notebooklm.google.com/", useCase: "Understanding research papers and notes" }
                      ];
                    } else if (selectedDeptForAI.includes("Mechanical")) {
                      tools = [
                        { name: "ChatGPT", url: "https://chatgpt.com/", useCase: "Thermodynamics, design concepts" },
                        { name: "Autodesk Fusion AI Features", url: "https://www.autodesk.com/products/fusion-360/", useCase: "Design assistance and CAD workflows" },
                        { name: "Wolfram Alpha", url: "https://www.wolframalpha.com/", useCase: "Engineering calculations" },
                        { name: "Perplexity AI", url: "https://www.perplexity.ai/", useCase: "Research and literature review" },
                        { name: "Claude", url: "https://claude.ai/", useCase: "Project reports" }
                      ];
                    } else if (selectedDeptForAI.includes("Civil")) {
                      tools = [
                        { name: "ChatGPT", url: "https://chatgpt.com/", useCase: "Structural concepts and calculations guidance" },
                        { name: "Autodesk Civil 3D", url: "https://www.autodesk.com/products/civil-3d/", useCase: "Infrastructure design" },
                        { name: "Perplexity AI", url: "https://www.perplexity.ai/", useCase: "Construction standards research" },
                        { name: "NotebookLM", url: "https://notebooklm.google.com/", useCase: "Code books and documentation review" },
                        { name: "Wolfram Alpha", url: "https://www.wolframalpha.com/", useCase: "Engineering calculations" }
                      ];
                    } else if (selectedDeptForAI.includes("Bio")) {
                      tools = [
                        { name: "ChatGPT", url: "https://chatgpt.com/", useCase: "Biology concepts and lab reports" },
                        { name: "Perplexity AI", url: "https://www.perplexity.ai/", useCase: "Scientific literature search" },
                        { name: "NotebookLM", url: "https://notebooklm.google.com/", useCase: "Research paper understanding" },
                        { name: "Claude", url: "https://claude.ai/", useCase: "Thesis writing and summaries" },
                        { name: "Elicit", url: "https://elicit.com/", useCase: "Academic paper analysis" }
                      ];
                    } else {
                      tools = [
                        { name: "ChatGPT", url: "https://chatgpt.com/", useCase: "General problem solving, report writing, conceptual explanations" },
                        { name: "Google Gemini", url: "https://gemini.google.com/", useCase: "Research, data analysis, literature review" },
                        { name: "Claude", url: "https://claude.ai/", useCase: "Long-form technical reports and documentation" },
                        { name: "Perplexity AI", url: "https://www.perplexity.ai/", useCase: "Research with citations and academic search" },
                        { name: "Wolfram Alpha", url: "https://www.wolframalpha.com/", useCase: "Mathematical computation and engineering formulas" }
                      ];
                    }
                    
                    return tools.map((tool, idx) => (
                      <tr key={idx} style={{ borderBottom: "1px solid rgba(226, 232, 240, 0.6)" }}>
                        <td style={{ padding: "12px" }}>
                          <div 
                            style={{ color: "#2563eb", fontWeight: "600", fontSize: "14px", display: "flex", alignItems: "center", gap: "6px", cursor: "pointer" }} 
                            onClick={() => window.open(tool.url, "_blank")}
                          >
                            {tool.name} <ExternalLink size={14} />
                          </div>
                        </td>
                        <td style={{ padding: "12px", color: "#64748b", fontSize: "13px", lineHeight: "1.5" }}>
                          {tool.useCase}
                        </td>
                      </tr>
                    ));
                  })()}
                </tbody>
              </table>
            </div>
            
            <div style={{ marginTop: "20px", display: "flex", justifyContent: "flex-end" }}>
              <button 
                type="button"
                onClick={() => { setSelectedDeptForAI(null); setShowAIModal(true); }}
                style={{ padding: "8px 16px", backgroundColor: "rgba(241, 245, 249, 0.8)", border: "1px solid rgba(226, 232, 240, 0.8)", borderRadius: "8px", color: "#0f172a", fontSize: "13px", fontWeight: "600", cursor: "pointer" }}
              >
                Back to Departments
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

    </div>
  );
}

/* Internal Components */

const KPICard = ({ title, value, icon: Icon, color, trend }) => (
  <div style={{ 
    background: "rgba(255, 255, 255, 0.85)", 
    backdropFilter: "blur(14px)",
    WebkitBackdropFilter: "blur(14px)",
    padding: "20px 24px", 
    borderRadius: "18px", 
    border: "1px solid rgba(226, 232, 240, 0.8)", 
    position: "relative", 
    overflow: "hidden",
    boxShadow: "0 10px 25px -5px rgba(15, 23, 42, 0.04)",
    transition: "transform 0.2s, box-shadow 0.2s", 
    cursor: "default"
  }}
  onMouseEnter={e => {
    e.currentTarget.style.transform = "translateY(-3px)";
    e.currentTarget.style.boxShadow = "0 15px 30px -5px rgba(15, 23, 42, 0.08)";
  }}
  onMouseLeave={e => {
    e.currentTarget.style.transform = "none";
    e.currentTarget.style.boxShadow = "0 10px 25px -5px rgba(15, 23, 42, 0.04)";
  }}
  >
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "12px" }}>
      <div style={{ width: "42px", height: "42px", borderRadius: "12px", backgroundColor: `${color}12`, display: "flex", alignItems: "center", justifyContent: "center", border: `1px solid ${color}25` }}>
        <Icon size={20} color={color} />
      </div>
      <div style={{ 
        fontSize: "11px", fontWeight: "600", color: color, 
        backgroundColor: `${color}10`, padding: "4px 10px", borderRadius: "50px", 
        border: `1px solid ${color}25`
      }}>
        {trend}
      </div>
    </div>
    <div style={{ fontSize: "13px", color: "#64748b", fontWeight: "600", marginBottom: "4px" }}>{title}</div>
    <div style={{ fontSize: "28px", fontWeight: "800", fontFamily: "'Manrope', sans-serif", color: "#0f172a" }}>{value}</div>
  </div>
);

const ActionCard = ({ label, icon: Icon, color, onClick }) => (
  <button 
    onClick={onClick}
    style={{ 
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "10px",
      padding: "18px 12px", backgroundColor: "rgba(241, 245, 249, 0.6)", border: "1px solid rgba(226, 232, 240, 0.8)",
      borderRadius: "14px", cursor: "pointer", transition: "all 0.2s"
    }}
    onMouseEnter={e => {
      e.currentTarget.style.backgroundColor = `${color}08`;
      e.currentTarget.style.borderColor = color;
      e.currentTarget.style.transform = "translateY(-2px)";
    }}
    onMouseLeave={e => {
      e.currentTarget.style.backgroundColor = "rgba(241, 245, 249, 0.6)";
      e.currentTarget.style.borderColor = "rgba(226, 232, 240, 0.8)";
      e.currentTarget.style.transform = "none";
    }}
  >
    <div style={{ padding: "10px", backgroundColor: "#ffffff", borderRadius: "10px", border: `1px solid ${color}25`, boxShadow: "0 2px 6px rgba(15, 23, 42, 0.03)" }}>
      <Icon size={18} color={color} />
    </div>
    <div style={{ fontSize: "12px", fontWeight: "600", color: "#0f172a", textAlign: "center" }}>{label}</div>
  </button>
);

const AIToolCard = ({ title, desc, icon: Icon, color }) => (
  <div style={{ 
    display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: "10px",
    padding: "18px", backgroundColor: "rgba(241, 245, 249, 0.6)", border: "1px solid rgba(226, 232, 240, 0.8)",
    borderRadius: "14px", cursor: "pointer", transition: "all 0.2s"
  }}
  onMouseEnter={e => {
    e.currentTarget.style.borderColor = color;
    e.currentTarget.style.boxShadow = `0 8px 16px ${color}12`;
    e.currentTarget.style.transform = "translateY(-2px)";
  }}
  onMouseLeave={e => {
    e.currentTarget.style.borderColor = "rgba(226, 232, 240, 0.8)";
    e.currentTarget.style.boxShadow = "none";
    e.currentTarget.style.transform = "none";
  }}
  >
    <div style={{ width: "42px", height: "42px", borderRadius: "10px", background: `linear-gradient(135deg, ${color}15, ${color}08)`, display: "flex", alignItems: "center", justifyContent: "center", border: `1px solid ${color}25` }}>
      <Icon size={20} color={color} />
    </div>
    <div>
      <div style={{ fontSize: "13px", fontWeight: "700", color: "#0f172a", marginBottom: "2px" }}>{title}</div>
      <div style={{ fontSize: "11px", color: "#64748b" }}>{desc}</div>
    </div>
  </div>
);

export default StudentDashboard;