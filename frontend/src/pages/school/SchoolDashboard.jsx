import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { 
  Calendar, CheckCircle, Clock, Award, Shield, Activity, 
  Zap, Download, BrainCircuit, Lightbulb, BookOpen, 
  GraduationCap, TrendingUp, Target, ChevronRight, Play, ExternalLink, X
} from "lucide-react";
import API_BASE_URL from "../../config/api";
import heroImg from "../../assets/illustrations/student_dashboard_hero.png";

function SchoolDashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAIModal, setShowAIModal] = useState(false);
  const [selectedSubjectForAI, setSelectedSubjectForAI] = useState(null);

  // Prevent background scroll when modal is active
  useEffect(() => {
    if (showAIModal || selectedSubjectForAI) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [showAIModal, selectedSubjectForAI]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      const studentId = localStorage.getItem("aicte_student_id");
      const userType = "SCHOOL";
      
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
      <div style={{ padding: "40px", textAlign: "center", color: "#94A3B8", backgroundColor: "#081224", minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <div className="animate-spin inline-block w-12 h-12 border-4 border-current border-t-transparent text-blue-500 rounded-full" role="status">
          <span className="sr-only">Loading...</span>
        </div>
        <p style={{ marginTop: "24px", fontSize: "16px", letterSpacing: "1px", fontWeight: "600", textTransform: "uppercase" }}>Initializing School Innovation Portal...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: "40px", textAlign: "center", color: "#ef4444", backgroundColor: "#081224", minHeight: "100vh" }}>
        {error}
      </div>
    );
  }

  const { student, summary, events, recentActivity } = data;

  // Profile Completion logic suited for school users
  const fields = ['name', 'school_name', 'roll', 'contact_no', 'parent_name', 'class_grade'];
  const completed = fields.filter(f => student && student[f] && student[f] !== "" && student[f] !== null);
  const profilePercent = student ? Math.round((completed.length / fields.length) * 100) : 0;

  // Achievement Progress (Derived from events/certificates)
  const achievementProgress = {
    overall: 0,
    categories: [
      { name: "Events Participated", current: summary.registered, max: Math.max(summary.registered + 2, 10), color: "#3B82F6" },
      { name: "Certificates Earned", current: summary.certificates, max: Math.max(summary.certificates + 2, 5), color: "#10B981" },
      { name: "AI Learning Tools", current: 4, max: 10, color: "#8B5CF6" }, // Dummy max for AI
      { name: "Lab Access Requests", current: summary.labRequests, max: Math.max(summary.labRequests + 1, 5), color: "#EC4899" }
    ]
  };
  const totalScore = achievementProgress.categories.reduce((acc, cat) => acc + cat.current, 0);
  const totalMax = achievementProgress.categories.reduce((acc, cat) => acc + cat.max, 0);
  achievementProgress.overall = Math.round((totalScore / totalMax) * 100);

  // Timeline (Derived from events and recent activity)
  const timelineData = recentActivity && recentActivity.length > 0 ? recentActivity.slice(0, 5) : [];

  return (
    <div style={{ 
      padding: "32px 32px 120px 32px", 
      color: "#FFFFFF", 
      backgroundColor: "#081224", 
      minHeight: "100vh", 
      fontFamily: "'Inter', sans-serif" 
    }}>
      {/* 1. HERO SECTION */}
      <div style={{ 
        display: "flex", flexWrap: "wrap", backgroundColor: "#101B31", borderRadius: "24px", overflow: "hidden",
        marginBottom: "32px", border: "1px solid rgba(255,255,255,0.05)", boxShadow: "0 20px 40px rgba(0,0,0,0.4)"
      }}>
        {/* Left Side: Dynamic Welcome Area */}
        <div style={{ flex: "1 1 400px", padding: "48px", display: "flex", flexDirection: "column", justifyContent: "center", position: "relative", zIndex: 2 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", backgroundColor: "rgba(139, 92, 246, 0.1)", color: "#8B5CF6", padding: "6px 12px", borderRadius: "50px", fontSize: "12px", fontWeight: "700", textTransform: "uppercase", letterSpacing: "1px", width: "fit-content", marginBottom: "20px" }}>
            <Zap size={14} /> AICTE IDEA Lab (School Division)
          </div>
          <h2 style={{ fontSize: "20px", color: "#94A3B8", marginBottom: "8px", fontWeight: "500" }}>Welcome back,</h2>
          <h1 style={{ fontSize: "48px", fontWeight: "800", color: "#FFFFFF", marginBottom: "16px", lineHeight: "1.1" }}>{student.name}!</h1>
          <p style={{ fontSize: "16px", color: "#94A3B8", marginBottom: "32px", lineHeight: "1.6", maxWidth: "480px" }}>
            Explore, learn, innovate and achieve. Your journey of school innovation starts here.
          </p>
          
          <div style={{ display: "flex", alignItems: "center", gap: "24px", backgroundColor: "rgba(255,255,255,0.03)", padding: "20px 24px", borderRadius: "20px", border: "1px solid rgba(255,255,255,0.05)", width: "fit-content" }}>
            {/* Circular Progress Ring */}
            <div style={{ position: "relative", width: "64px", height: "64px" }}>
              <svg viewBox="0 0 36 36" style={{ width: "100%", height: "100%", transform: "rotate(-90deg)" }}>
                <path
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="3"
                />
                <path
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none" stroke="#3B82F6" strokeWidth="3" strokeDasharray={`${profilePercent}, 100`}
                  style={{ strokeLinecap: "round", transition: "stroke-dasharray 1s ease" }}
                />
              </svg>
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", fontWeight: "700" }}>
                {profilePercent}%
              </div>
            </div>
            <div>
              <div style={{ fontSize: "14px", fontWeight: "700", color: "#FFFFFF", marginBottom: "4px" }}>Profile Completion</div>
              <div style={{ fontSize: "12px", color: "#94A3B8", marginBottom: "12px" }}>Complete your profile to unlock all features.</div>
              {profilePercent < 100 && (
                <button 
                  onClick={() => navigate("/student/profile")}
                  style={{ 
                    padding: "8px 16px", backgroundColor: "#3B82F6", color: "#FFFFFF", border: "none", 
                    borderRadius: "50px", fontSize: "12px", fontWeight: "600", cursor: "pointer",
                    display: "inline-flex", alignItems: "center", gap: "6px", transition: "background-color 0.2s"
                  }}
                  onMouseEnter={e => e.currentTarget.style.backgroundColor = "#2563EB"}
                  onMouseLeave={e => e.currentTarget.style.backgroundColor = "#3B82F6"}
                >
                  Complete Profile <ChevronRight size={14} />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right Side: Illustration */}
        <div style={{ flex: "1 1 400px", position: "relative", minHeight: "350px", background: "radial-gradient(circle at center, rgba(59,130,246,0.15) 0%, transparent 70%)" }}>
          <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", background: "linear-gradient(90deg, #101B31 0%, transparent 20%)", zIndex: 1 }}></div>
          <div style={{ position: "absolute", bottom: 0, left: 0, width: "100%", height: "20%", background: "linear-gradient(0deg, #101B31 0%, transparent 100%)", zIndex: 1 }}></div>
          <img 
            src={heroImg} 
            alt="School Student Innovation" 
            style={{ 
              position: "absolute", top: 0, left: 0, width: "100%", height: "100%", objectFit: "cover", 
              objectPosition: "center", mixBlendMode: "lighten", opacity: 0.95 
            }} 
          />
        </div>
      </div>

      {/* 2. KPI SECTION */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "20px", marginBottom: "32px" }}>
        <KPICard title="Registered Events" value={summary.registered} icon={Calendar} color="#3B82F6" glow="rgba(59, 130, 246, 0.3)" trend="↑ Active learning" />
        <KPICard title="Approved Events" value={summary.approved} icon={CheckCircle} color="#10B981" glow="rgba(16, 185, 129, 0.3)" trend="↑ Approved tasks" />
        <KPICard title="Pending Actions" value={summary.pendingActions} icon={Clock} color="#F59E0B" glow="rgba(245, 158, 11, 0.3)" trend="⏳ Pending status" />
        <KPICard title="Certificates Earned" value={summary.certificates} icon={Award} color="#8B5CF6" glow="rgba(139, 92, 246, 0.3)" trend="View achievements" />
        <KPICard title="Lab Access" value={summary.labRequests} icon={Shield} color="#EC4899" glow="rgba(236, 72, 153, 0.3)" trend="● Requested" />
      </div>

      {/* 3. MIDDLE SECTION: PROGRESS & ACTIVITY */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))", gap: "24px", marginBottom: "32px" }}>
        
        {/* Achievement Progress */}
        <div style={{ backgroundColor: "#101B31", borderRadius: "24px", padding: "32px", border: "1px solid rgba(255,255,255,0.05)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "32px" }}>
            <h2 style={{ fontSize: "18px", fontWeight: "700", display: "flex", alignItems: "center", gap: "10px", color: "#FFFFFF" }}>
              <TrendingUp size={20} color="#3B82F6" /> Achievement Progress
            </h2>
            <button style={{ background: "none", border: "none", color: "#94A3B8", fontSize: "12px", cursor: "pointer", display: "flex", alignItems: "center" }}>
              View Details <ChevronRight size={14} />
            </button>
          </div>
          
          <div style={{ display: "flex", gap: "32px", alignItems: "center" }}>
            {/* Overall Ring */}
            <div style={{ position: "relative", width: "120px", height: "120px", flexShrink: 0 }}>
              <svg viewBox="0 0 36 36" style={{ width: "100%", height: "100%", transform: "rotate(-90deg)" }}>
                <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#142445" strokeWidth="4" />
                <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#3B82F6" strokeWidth="4" strokeDasharray={`${achievementProgress.overall}, 100`} style={{ strokeLinecap: "round" }} />
              </svg>
              <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                <div style={{ fontSize: "28px", fontWeight: "800" }}>{achievementProgress.overall}%</div>
                <div style={{ fontSize: "10px", color: "#94A3B8", textTransform: "uppercase" }}>Overall Progress</div>
              </div>
            </div>
            
            {/* Category Bars */}
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "16px" }}>
              {achievementProgress.categories.map((cat, idx) => (
                <div key={idx}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px", fontSize: "12px", fontWeight: "600" }}>
                    <span style={{ color: "#E2E8F0" }}>{cat.name}</span>
                    <span style={{ color: "#94A3B8" }}>{cat.current} / {cat.max}</span>
                  </div>
                  <div style={{ width: "100%", height: "6px", backgroundColor: "#142445", borderRadius: "10px", overflow: "hidden" }}>
                    <div style={{ width: `${(cat.current/cat.max)*100}%`, height: "100%", backgroundColor: cat.color, borderRadius: "10px", boxShadow: `0 0 10px ${cat.color}` }}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div style={{ backgroundColor: "#101B31", borderRadius: "24px", padding: "32px", border: "1px solid rgba(255,255,255,0.05)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
            <h2 style={{ fontSize: "18px", fontWeight: "700", display: "flex", alignItems: "center", gap: "10px", color: "#FFFFFF" }}>
              <Activity size={20} color="#10B981" /> Recent Activity
            </h2>
            <button style={{ background: "none", border: "none", color: "#94A3B8", fontSize: "12px", cursor: "pointer", display: "flex", alignItems: "center" }}>
              View All <ChevronRight size={14} />
            </button>
          </div>
          
          <div style={{ display: "flex", flexDirection: "column", gap: "20px", position: "relative" }}>
            {recentActivity && recentActivity.length > 0 ? (
              recentActivity.slice(0, 4).map((act, i) => {
                const isApproved = act.status === 'Approved' || act.status === 'Success' || act.status === 'Generated';
                const color = isApproved ? '#10B981' : act.status === 'Pending' ? '#F59E0B' : '#3B82F6';
                const IconComponent = act.type === 'event' ? Calendar : act.type === 'certificate' ? Award : Shield;
                
                return (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                    <div style={{ 
                      width: "36px", height: "36px", borderRadius: "12px", backgroundColor: `${color}15`, 
                      display: "flex", alignItems: "center", justifyContent: "center", border: `1px solid ${color}30` 
                    }}>
                      <IconComponent size={16} color={color} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: "14px", fontWeight: "600", color: "#FFFFFF", marginBottom: "4px" }}>{act.title}</div>
                      <div style={{ fontSize: "12px", color: "#94A3B8" }}>{new Date(act.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })} • {new Date(act.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
                    </div>
                    <div style={{ 
                      padding: "4px 10px", borderRadius: "50px", fontSize: "10px", fontWeight: "700", 
                      textTransform: "uppercase", color: color, border: `1px solid ${color}40`, backgroundColor: `${color}10` 
                    }}>
                      {act.status}
                    </div>
                  </div>
                )
              })
            ) : (
              <div style={{ color: "#94A3B8", fontSize: "14px", textAlign: "center", padding: "20px" }}>No recent activity found.</div>
            )}
          </div>
        </div>
      </div>

      {/* 4. ACTIONS & AI CENTER */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))", gap: "24px", marginBottom: "32px" }}>
        
        {/* Quick Actions */}
        <div style={{ backgroundColor: "#101B31", borderRadius: "24px", padding: "32px", border: "1px solid rgba(255,255,255,0.05)" }}>
          <h2 style={{ fontSize: "18px", fontWeight: "700", display: "flex", alignItems: "center", gap: "10px", marginBottom: "24px", color: "#FFFFFF" }}>
            <Zap size={20} color="#3B82F6" /> Quick Actions
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "16px" }}>
            <ActionCard label="Join Live Event" icon={Play} color="#3B82F6" onClick={() => navigate("/student/events")} />
            <ActionCard label="Download Certificates" icon={Download} color="#10B981" onClick={() => navigate("/student/certificates")} />
            <ActionCard label="Request Lab Access" icon={Shield} color="#EC4899" onClick={() => navigate("/student/lab-access")} />
            <ActionCard label="AI Learning Tools" icon={BrainCircuit} color="#8B5CF6" onClick={() => setShowAIModal(true)} />
            <ActionCard label="Update Profile" icon={Target} color="#F59E0B" onClick={() => navigate("/student/profile")} />
            <ActionCard label="Give Feedback" icon={Lightbulb} color="#EAB308" onClick={() => {}} />
          </div>
        </div>

        {/* AI Learning Center */}
        <div style={{ backgroundColor: "#101B31", borderRadius: "24px", padding: "32px", border: "1px solid rgba(255,255,255,0.05)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
            <h2 style={{ fontSize: "18px", fontWeight: "700", display: "flex", alignItems: "center", gap: "10px", color: "#FFFFFF" }}>
              <BrainCircuit size={20} color="#8B5CF6" /> AI Learning Center
            </h2>
            <button onClick={() => setShowAIModal(true)} style={{ background: "none", border: "none", color: "#94A3B8", fontSize: "12px", cursor: "pointer", display: "flex", alignItems: "center" }}>
              View All <ChevronRight size={14} />
            </button>
          </div>
          <p style={{ fontSize: "13px", color: "#94A3B8", marginBottom: "24px" }}>Explore smart tools and resource lists to boost your curriculum learning.</p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
            <AIToolCard title="Flashcards" desc="Generate smart flashcards" icon={Lightbulb} color="#3B82F6" />
            <AIToolCard title="Concept Roadmap" desc="Visualize your learning path" icon={TrendingUp} color="#10B981" />
            <AIToolCard title="Practice MCQs" desc="Test your knowledge" icon={BookOpen} color="#F59E0B" />
            <AIToolCard title="Ask AI Tutor" desc="Get instant help from AI" icon={GraduationCap} color="#8B5CF6" />
          </div>
        </div>
      </div>

      {/* 5. EVENTS & CERTIFICATES */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))", gap: "24px", marginBottom: "32px" }}>
        
        {/* My Events */}
        <div style={{ backgroundColor: "#101B31", borderRadius: "24px", padding: "32px", border: "1px solid rgba(255,255,255,0.05)", display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
            <h2 style={{ fontSize: "18px", fontWeight: "700", display: "flex", alignItems: "center", gap: "10px", color: "#FFFFFF" }}>
              <Calendar size={20} color="#3B82F6" /> My Events
            </h2>
            <button onClick={() => navigate("/student/events")} style={{ background: "none", border: "none", color: "#94A3B8", fontSize: "12px", cursor: "pointer", display: "flex", alignItems: "center" }}>
              View All <ChevronRight size={14} />
            </button>
          </div>
          <div style={{ display: "flex", gap: "12px", marginBottom: "24px" }}>
            <div style={{ padding: "6px 16px", backgroundColor: "#3B82F6", color: "#FFF", borderRadius: "50px", fontSize: "12px", fontWeight: "600" }}>Upcoming</div>
            <div style={{ padding: "6px 16px", backgroundColor: "rgba(255,255,255,0.05)", color: "#94A3B8", borderRadius: "50px", fontSize: "12px", fontWeight: "600" }}>Registered</div>
            <div style={{ padding: "6px 16px", backgroundColor: "rgba(255,255,255,0.05)", color: "#94A3B8", borderRadius: "50px", fontSize: "12px", fontWeight: "600" }}>Past</div>
          </div>
          
          <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "20px", textAlign: "center" }}>
            {events.length > 0 ? (
              <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: "12px" }}>
                {events.slice(0,3).map((e, idx) => (
                  <div key={idx} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 16px", backgroundColor: "#142445", borderRadius: "12px", border: "1px solid rgba(255,255,255,0.05)" }}>
                    <div style={{ textAlign: "left" }}>
                      <div style={{ fontSize: "14px", fontWeight: "600", color: "#FFF" }}>{e.name}</div>
                      <div style={{ fontSize: "12px", color: "#94A3B8" }}>Status: {e.registrationStatus}</div>
                    </div>
                    <ChevronRight size={16} color="#64748B" />
                  </div>
                ))}
              </div>
            ) : (
              <>
                <Calendar size={48} color="#1E293B" style={{ marginBottom: "16px" }} />
                <h3 style={{ fontSize: "16px", fontWeight: "600", color: "#FFF", marginBottom: "8px" }}>No upcoming events</h3>
                <p style={{ fontSize: "13px", color: "#94A3B8", marginBottom: "16px" }}>Discover and join exciting events to enhance your skills.</p>
                <button onClick={() => navigate("/student/events")} style={{ padding: "8px 24px", backgroundColor: "rgba(59, 130, 246, 0.1)", color: "#3B82F6", border: "1px solid rgba(59, 130, 246, 0.5)", borderRadius: "50px", fontSize: "13px", fontWeight: "600", cursor: "pointer" }}>Browse Events</button>
              </>
            )}
          </div>
        </div>

        {/* Certificate Preview */}
        <div style={{ backgroundColor: "#101B31", borderRadius: "24px", padding: "32px", border: "1px solid rgba(255,255,255,0.05)", display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
            <h2 style={{ fontSize: "18px", fontWeight: "700", display: "flex", alignItems: "center", gap: "10px", color: "#FFFFFF" }}>
              <Award size={20} color="#8B5CF6" /> Recent Certificates
            </h2>
            <button onClick={() => navigate("/student/certificates")} style={{ background: "none", border: "none", color: "#94A3B8", fontSize: "12px", cursor: "pointer", display: "flex", alignItems: "center" }}>
              View All <ChevronRight size={14} />
            </button>
          </div>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "20px", textAlign: "center" }}>
            {events.filter(e => e.certificate === "Available").length > 0 ? (
               <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: "12px" }}>
               {events.filter(e => e.certificate === "Available").slice(0,3).map((e, idx) => (
                 <div key={idx} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 16px", backgroundColor: "#142445", borderRadius: "12px", border: "1px solid rgba(255,255,255,0.05)" }}>
                   <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                     <div style={{ width: "40px", height: "30px", backgroundColor: "#081224", borderRadius: "4px", border: "1px solid #3B82F6", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <Award size={14} color="#3B82F6" />
                     </div>
                     <div style={{ textAlign: "left" }}>
                       <div style={{ fontSize: "14px", fontWeight: "600", color: "#FFF" }}>{e.name}</div>
                     </div>
                   </div>
                   <button style={{ padding: "6px", backgroundColor: "rgba(139, 92, 246, 0.1)", color: "#8B5CF6", borderRadius: "8px", border: "none", cursor: "pointer" }}><Download size={14}/></button>
                 </div>
               ))}
             </div>
            ) : (
              <>
                <Award size={48} color="#1E293B" style={{ marginBottom: "16px" }} />
                <h3 style={{ fontSize: "16px", fontWeight: "600", color: "#FFF", marginBottom: "8px" }}>No certificates yet</h3>
                <p style={{ fontSize: "13px", color: "#94A3B8", marginBottom: "16px" }}>Participate in events and complete programs to earn your certificates.</p>
                <button onClick={() => navigate("/student/events")} style={{ padding: "8px 24px", backgroundColor: "rgba(139, 92, 246, 0.1)", color: "#8B5CF6", border: "1px solid rgba(139, 92, 246, 0.5)", borderRadius: "50px", fontSize: "13px", fontWeight: "600", cursor: "pointer" }}>Explore Events</button>
              </>
            )}
          </div>
        </div>

      </div>

      {/* 6. TIMELINE */}
      <div style={{ backgroundColor: "#101B31", borderRadius: "24px", padding: "32px", border: "1px solid rgba(255,255,255,0.05)", overflowX: "auto" }}>
        <h2 style={{ fontSize: "18px", fontWeight: "700", display: "flex", alignItems: "center", gap: "10px", marginBottom: "40px", color: "#FFFFFF" }}>
          Your Innovation Journey <span style={{ fontSize: "12px", fontWeight: "400", color: "#94A3B8" }}>Track your milestones and accomplishments</span>
        </h2>
        
        {timelineData.length > 0 ? (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", minWidth: "800px", position: "relative" }}>
            {/* Connecting Line */}
            <div style={{ position: "absolute", top: "24px", left: "40px", right: "40px", height: "2px", backgroundColor: "#142445", zIndex: 0 }}></div>
            <div style={{ position: "absolute", top: "24px", left: "40px", right: "20%", height: "2px", background: "linear-gradient(90deg, #3B82F6, #8B5CF6)", zIndex: 1, borderStyle: "dashed", borderColor: "transparent" }}></div>
            
            {/* Timeline Nodes */}
            {timelineData.map((act, i) => {
              const isApproved = act.status === 'Approved' || act.status === 'Success' || act.status === 'Generated';
              const color = isApproved ? '#10B981' : act.status === 'Pending' ? '#F59E0B' : '#3B82F6';
              const IconComponent = act.type === 'event' ? Calendar : act.type === 'certificate' ? Award : Shield;
              
              return (
                <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", zIndex: 2, width: "120px" }}>
                  <div style={{ 
                    width: "48px", height: "48px", borderRadius: "50%", backgroundColor: "#081224", 
                    border: `2px solid ${color}`, display: "flex", alignItems: "center", justifyContent: "center",
                    marginBottom: "16px", boxShadow: `0 0 15px ${color}40`
                  }}>
                    <IconComponent size={20} color={color} />
                  </div>
                  <div style={{ fontSize: "13px", fontWeight: "700", color: "#FFFFFF", textAlign: "center", marginBottom: "4px" }}>
                    {act.type === 'event' ? 'Participated' : act.type === 'certificate' ? 'Certificate' : 'Lab Access'}
                  </div>
                  <div style={{ fontSize: "11px", color: "#94A3B8", textAlign: "center", whiteSpace: "nowrap" }}>
                    {new Date(act.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </div>
                </div>
              )
            })}
            
            {/* Future Node */}
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", zIndex: 2, width: "120px" }}>
              <div style={{ 
                width: "48px", height: "48px", borderRadius: "50%", backgroundColor: "#081224", 
                border: `2px dashed #F59E0B`, display: "flex", alignItems: "center", justifyContent: "center",
                marginBottom: "16px"
              }}>
                <Award size={20} color="#F59E0B" />
              </div>
              <div style={{ fontSize: "13px", fontWeight: "700", color: "#F59E0B", textAlign: "center", marginBottom: "4px" }}>
                Keep Innovating!
              </div>
              <div style={{ fontSize: "11px", color: "#94A3B8", textAlign: "center" }}>
                Your journey continues...
              </div>
            </div>
            
          </div>
        ) : (
          <div style={{ textAlign: "center", color: "#94A3B8", padding: "20px" }}>Your innovation journey will appear here once you start participating.</div>
        )}
      </div>

      {/* AI Learning Tools Subject Modal */}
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
            backgroundColor: "rgba(10, 16, 30, 0.75)", 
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
              backgroundColor: "#101B31", 
              borderRadius: "24px", 
              padding: "32px", 
              width: "100%", 
              maxWidth: "550px", 
              border: "1px solid rgba(139, 92, 246, 0.3)", 
              boxShadow: "0 25px 50px -12px rgba(0,0,0,0.5), 0 0 40px rgba(139, 92, 246, 0.15)",
              position: "relative"
            }} 
            onClick={e => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <h2 style={{ fontSize: "22px", fontWeight: "700", color: "#FFFFFF", display: "flex", alignItems: "center", gap: "12px", margin: 0 }}>
                <BrainCircuit color="#8B5CF6" size={28} /> Select Subject / Category
              </h2>
              <button 
                type="button"
                onClick={() => setShowAIModal(false)} 
                aria-label="Close modal"
                style={{ 
                  background: "transparent", 
                  border: "none", 
                  color: "#94A3B8", 
                  cursor: "pointer", 
                  display: "flex", 
                  alignItems: "center", 
                  justifyContent: "center", 
                  width: "32px", 
                  height: "32px", 
                  borderRadius: "8px", 
                  transition: "all 0.2s" 
                }} 
                onMouseEnter={e => { e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.1)"; e.currentTarget.style.color = "#FFFFFF"; }} 
                onMouseLeave={e => { e.currentTarget.style.backgroundColor = "transparent"; e.currentTarget.style.color = "#94A3B8"; }}
              >
                <X size={20} />
              </button>
            </div>
            <p style={{ color: "#94A3B8", fontSize: "14px", marginBottom: "24px", lineHeight: "1.6" }}>
              Choose a subject category to access smart AI tools and virtual resource roadmaps suited for your school grade.
            </p>
            
            <div style={{ display: "flex", flexDirection: "column", gap: "12px", maxHeight: "55vh", overflowY: "auto", paddingRight: "8px" }}>
              {[
                "Science & Technology",
                "Mathematics & Logic",
                "Computer Science & Coding",
                "Social Sciences & Humanities",
                "Innovation & Entrepreneurship"
              ].map((subject, i) => (
                <button 
                  key={i}
                  type="button"
                  style={{ 
                    padding: "16px 20px", backgroundColor: "#142445", border: "1px solid rgba(255,255,255,0.05)", 
                    borderRadius: "14px", color: "#E2E8F0", fontSize: "14px", fontWeight: "600",
                    textAlign: "left", cursor: "pointer", transition: "all 0.2s", display: "flex", alignItems: "center", justifyContent: "space-between",
                    gap: "12px"
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.backgroundColor = "rgba(139, 92, 246, 0.15)";
                    e.currentTarget.style.borderColor = "rgba(139, 92, 246, 0.4)";
                    e.currentTarget.style.color = "#FFFFFF";
                    e.currentTarget.style.transform = "translateX(4px)";
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.backgroundColor = "#142445";
                    e.currentTarget.style.borderColor = "rgba(255,255,255,0.05)";
                    e.currentTarget.style.color = "#E2E8F0";
                    e.currentTarget.style.transform = "none";
                  }}
                  onClick={() => {
                    setShowAIModal(false);
                    setSelectedSubjectForAI(subject);
                  }}
                >
                  <span style={{ flex: 1, textAlign: "left" }}>{subject}</span>
                  <ChevronRight size={18} color="#8B5CF6" style={{ flexShrink: 0 }} />
                </button>
              ))}
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* AI Tools List Modal */}
      {selectedSubjectForAI && typeof document !== "undefined" && createPortal(
        <div 
          style={{ 
            position: "fixed", 
            top: 0, 
            left: 0, 
            right: 0, 
            bottom: 0, 
            width: "100vw",
            height: "100vh",
            backgroundColor: "rgba(10, 16, 30, 0.75)", 
            backdropFilter: "blur(8px)", 
            WebkitBackdropFilter: "blur(8px)",
            display: "flex", 
            alignItems: "center", 
            justifyContent: "center", 
            zIndex: 999999, 
            padding: "20px",
            boxSizing: "border-box"
          }} 
          onClick={() => setSelectedSubjectForAI(null)}
        >
          <div 
            style={{ 
              backgroundColor: "#101B31", 
              borderRadius: "24px", 
              padding: "32px", 
              width: "100%", 
              maxWidth: "800px", 
              border: "1px solid rgba(139, 92, 246, 0.3)", 
              boxShadow: "0 25px 50px -12px rgba(0,0,0,0.5), 0 0 40px rgba(139, 92, 246, 0.15)", 
              maxHeight: "90vh", 
              display: "flex", 
              flexDirection: "column",
              position: "relative"
            }} 
            onClick={e => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "24px" }}>
              <div>
                <h2 style={{ fontSize: "22px", fontWeight: "700", color: "#FFFFFF", display: "flex", alignItems: "center", gap: "12px", margin: 0 }}>
                  <BrainCircuit color="#8B5CF6" size={28} /> AI Tools & Resources
                </h2>
                <div style={{ fontSize: "14px", color: "#94A3B8", marginTop: "4px" }}>Category: {selectedSubjectForAI}</div>
              </div>
              <button 
                type="button"
                onClick={() => setSelectedSubjectForAI(null)} 
                aria-label="Close modal"
                style={{ 
                  background: "transparent", 
                  border: "none", 
                  color: "#94A3B8", 
                  cursor: "pointer", 
                  display: "flex", 
                  alignItems: "center", 
                  justifyContent: "center", 
                  width: "32px", 
                  height: "32px", 
                  borderRadius: "8px", 
                  transition: "all 0.2s" 
                }} 
                onMouseEnter={e => { e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.1)"; e.currentTarget.style.color = "#FFFFFF"; }} 
                onMouseLeave={e => { e.currentTarget.style.backgroundColor = "transparent"; e.currentTarget.style.color = "#94A3B8"; }}
              >
                <X size={20} />
              </button>
            </div>
            
            <div style={{ overflowY: "auto", paddingRight: "8px", flex: 1 }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.1)", textAlign: "left" }}>
                    <th style={{ padding: "16px", color: "#E2E8F0", fontSize: "14px", fontWeight: "600", width: "30%" }}>AI Tool</th>
                    <th style={{ padding: "16px", color: "#E2E8F0", fontSize: "14px", fontWeight: "600" }}>Use Case</th>
                  </tr>
                </thead>
                <tbody>
                  {(() => {
                    let tools = [];
                    if (selectedSubjectForAI.includes("Science")) {
                      tools = [
                        { name: "ChatGPT", url: "https://chatgpt.com/", useCase: "Physics and Chemistry concepts explanations, Science question answering, Balancing equations" },
                        { name: "PhET Simulations", url: "https://phet.colorado.edu/", useCase: "Interactive physics, chemistry, and earth science lab simulations" },
                        { name: "Google Gemini", url: "https://gemini.google.com/", useCase: "Explaining scientific theories and summarizing school experiment guides" },
                        { name: "Perplexity AI", url: "https://www.perplexity.ai/", useCase: "Scientific facts lookup with verified references and citation search" }
                      ];
                    } else if (selectedSubjectForAI.includes("Mathematics")) {
                      tools = [
                        { name: "Wolfram Alpha", url: "https://www.wolframalpha.com/", useCase: "Step-by-step math solver, graphing, calculus, and algebra calculations" },
                        { name: "Symbolab", url: "https://www.symbolab.com/", useCase: "Algebra, calculus, and matrix step-by-step calculators" },
                        { name: "Khan Academy", url: "https://www.khanacademy.org/", useCase: "Comprehensive mathematics lessons, algebra/geometry practices, and quizzes" }
                      ];
                    } else if (selectedSubjectForAI.includes("Computer")) {
                      tools = [
                        { name: "Scratch", url: "https://scratch.mit.edu/", useCase: "Visual block programming for beginner game building and coding logic" },
                        { name: "Replit", url: "https://replit.com/", useCase: "Cloud IDE to practice writing Python, HTML, CSS, and Javascript code" },
                        { name: "GitHub", url: "https://github.com/", useCase: "Version control system to build a profile and showcase coding projects" },
                        { name: "LeetCode", url: "https://leetcode.com/", useCase: "Algorithmic challenges and data structures exercises to practice logic" }
                      ];
                    } else if (selectedSubjectForAI.includes("Social")) {
                      tools = [
                        { name: "Claude AI", url: "https://claude.ai/", useCase: "Helping with essay outlines, history writing, and creative project reports" },
                        { name: "Google Gemini", url: "https://gemini.google.com/", useCase: "Answering trivia, explaining historical events, and culture research" },
                        { name: "Notion", url: "https://www.notion.so/", useCase: "Note taking, organizing study plans, checklists, and summary templates" }
                      ];
                    } else if (selectedSubjectForAI.includes("Innovation")) {
                      tools = [
                        { name: "Canva", url: "https://www.canva.com/", useCase: "Designing posters, slide presentations, project banners, and branding materials" },
                        { name: "ChatGPT", url: "https://chatgpt.com/", useCase: "Brainstorming project ideas, naming ideas, drafting business plans" },
                        { name: "Google Slides", url: "https://slides.google.com/", useCase: "Drafting slides and presenting school science fair prototypes" }
                      ];
                    }
                    
                    return tools.map((tool, idx) => (
                      <tr key={idx} style={{ borderBottom: "1px solid rgba(255,255,255,0.05)", transition: "background-color 0.2s" }} onMouseEnter={e => e.currentTarget.style.backgroundColor = "rgba(139, 92, 246, 0.05)"} onMouseLeave={e => e.currentTarget.style.backgroundColor = "transparent"}>
                        <td style={{ padding: "16px" }}>
                          <div 
                            style={{ color: "#3B82F6", fontWeight: "600", fontSize: "15px", display: "flex", alignItems: "center", gap: "6px", cursor: "pointer", transition: "color 0.2s" }} 
                            onMouseEnter={e => { e.currentTarget.style.textDecoration = "underline"; e.currentTarget.style.color = "#60A5FA"; }} 
                            onMouseLeave={e => { e.currentTarget.style.textDecoration = "none"; e.currentTarget.style.color = "#3B82F6"; }}
                            onClick={() => window.open(tool.url, "_blank")}
                          >
                            {tool.name} <ExternalLink size={14} />
                          </div>
                        </td>
                        <td style={{ padding: "16px", color: "#94A3B8", fontSize: "14px", lineHeight: "1.6" }}>
                          {tool.useCase}
                        </td>
                      </tr>
                    ));
                  })()}
                </tbody>
              </table>
            </div>
            
            <div style={{ marginTop: "24px", display: "flex", justifyContent: "flex-end" }}>
              <button 
                type="button"
                onClick={() => { setSelectedSubjectForAI(null); setShowAIModal(true); }}
                style={{ padding: "10px 20px", backgroundColor: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px", color: "#E2E8F0", fontSize: "14px", fontWeight: "600", cursor: "pointer", transition: "all 0.2s" }}
                onMouseEnter={e => e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.1)"}
                onMouseLeave={e => e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.05)"}
              >
                Back to Subjects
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

const KPICard = ({ title, value, icon: Icon, color, glow, trend }) => (
  <div style={{ 
    backgroundColor: "#101B31", padding: "24px", borderRadius: "20px", 
    border: "1px solid rgba(255,255,255,0.05)", position: "relative", overflow: "hidden",
    boxShadow: `0 10px 30px rgba(0,0,0,0.3)`, transition: "transform 0.3s, box-shadow 0.3s", cursor: "default"
  }}
  onMouseEnter={e => {
    e.currentTarget.style.transform = "translateY(-4px)";
    e.currentTarget.style.boxShadow = `0 15px 35px rgba(0,0,0,0.4), 0 0 20px ${glow}`;
    e.currentTarget.style.borderColor = color;
  }}
  onMouseLeave={e => {
    e.currentTarget.style.transform = "none";
    e.currentTarget.style.boxShadow = `0 10px 30px rgba(0,0,0,0.3)`;
    e.currentTarget.style.borderColor = "rgba(255,255,255,0.05)";
  }}
  >
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "16px" }}>
      <div style={{ width: "48px", height: "48px", borderRadius: "16px", backgroundColor: `${color}15`, display: "flex", alignItems: "center", justifyContent: "center", border: `1px solid ${color}30` }}>
        <Icon size={24} color={color} />
      </div>
      <div style={{ 
        fontSize: "12px", fontWeight: "600", color: "#FFFFFF", 
        backgroundColor: `${color}20`, padding: "4px 10px", borderRadius: "50px", 
        border: `1px solid ${color}40`
      }}>
        {trend}
      </div>
    </div>
    <div style={{ fontSize: "13px", color: "#94A3B8", fontWeight: "600", marginBottom: "4px" }}>{title}</div>
    <div style={{ fontSize: "32px", fontWeight: "800", color: "#FFFFFF" }}>{value}</div>
  </div>
);

const ActionCard = ({ label, icon: Icon, color, onClick }) => (
  <button 
    onClick={onClick}
    style={{ 
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "12px",
      padding: "24px 16px", backgroundColor: "#142445", border: "1px solid rgba(255,255,255,0.05)",
      borderRadius: "16px", cursor: "pointer", transition: "all 0.2s"
    }}
    onMouseEnter={e => {
      e.currentTarget.style.backgroundColor = `${color}15`;
      e.currentTarget.style.borderColor = color;
      e.currentTarget.style.transform = "scale(1.02)";
    }}
    onMouseLeave={e => {
      e.currentTarget.style.backgroundColor = "#142445";
      e.currentTarget.style.borderColor = "rgba(255,255,255,0.05)";
      e.currentTarget.style.transform = "none";
    }}
  >
    <div style={{ padding: "12px", backgroundColor: "#081224", borderRadius: "12px", border: `1px solid ${color}30` }}>
      <Icon size={20} color={color} />
    </div>
    <div style={{ fontSize: "13px", fontWeight: "600", color: "#E2E8F0", textAlign: "center" }}>{label}</div>
  </button>
);

const AIToolCard = ({ title, desc, icon: Icon, color }) => (
  <div style={{ 
    display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: "12px",
    padding: "24px", backgroundColor: "#142445", border: "1px solid rgba(255,255,255,0.05)",
    borderRadius: "16px", cursor: "pointer", transition: "all 0.2s"
  }}
  onMouseEnter={e => {
    e.currentTarget.style.borderColor = color;
    e.currentTarget.style.boxShadow = `0 10px 20px ${color}15`;
  }}
  onMouseLeave={e => {
    e.currentTarget.style.borderColor = "rgba(255,255,255,0.05)";
    e.currentTarget.style.boxShadow = "none";
  }}
  >
    <div style={{ width: "48px", height: "48px", borderRadius: "12px", background: `linear-gradient(135deg, ${color}20, ${color}10)`, display: "flex", alignItems: "center", justifyContent: "center", border: `1px solid ${color}40` }}>
      <Icon size={24} color={color} />
    </div>
    <div>
      <div style={{ fontSize: "14px", fontWeight: "700", color: "#FFFFFF", marginBottom: "4px" }}>{title}</div>
      <div style={{ fontSize: "12px", color: "#94A3B8" }}>{desc}</div>
    </div>
  </div>
);

export default SchoolDashboard;