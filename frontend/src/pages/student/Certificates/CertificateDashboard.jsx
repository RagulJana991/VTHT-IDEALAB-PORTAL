import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import { 
  Award, FileCheck, Clock, Search, Info, ChevronDown, ChevronUp, 
  TrendingUp, CircleDot, Activity, Shield
} from "lucide-react";
import API_BASE_URL from "../../../config/api";
import authService from "../../../auth/authService";
import CertificateCard from "./CertificateCard";
import CertificatePreviewModal from "./CertificatePreviewModal";
import heroImg from "../../../assets/illustrations/certificate_hero.png";

const CertificateDashboard = () => {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [showPolicy, setShowPolicy] = useState(false);
  const [selectedCert, setSelectedCert] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const studentId = authService.getStudentId();

  useEffect(() => {
    fetchCertificates();
  }, [studentId]);

  const fetchCertificates = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_BASE_URL}/api/certificates/my_certificates.php?student_id=${studentId}`);
      if (response.data.status === "success") {
        setCertificates(response.data.data);
      } else {
        setError(response.data.message || "Failed to fetch certificates.");
      }
    } catch (err) {
      setError("Network error. Please try again later.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredCerts = certificates.filter(cert => {
    const matchesSearch = cert.event_name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === "all" || (cert.status && cert.status.toLowerCase() === filterStatus.toLowerCase());
    return matchesSearch && matchesFilter;
  });

  const stats = useMemo(() => {
    const total = certificates.length;
    const generated = certificates.filter(c => c.status && c.status.toUpperCase() === "AVAILABLE").length;
    const pending = total - generated;
    return { total, generated, pending };
  }, [certificates]);

  // Derived Achievement Progress
  const categories = useMemo(() => {
    const counts = { Workshops: 0, Hackathons: 0, Training: 0, Bootcamps: 0, Other: 0 };
    certificates.forEach(c => {
      const name = c.event_name.toLowerCase();
      if (name.includes("workshop")) counts.Workshops++;
      else if (name.includes("hackathon")) counts.Hackathons++;
      else if (name.includes("training") || name.includes("internship")) counts.Training++;
      else if (name.includes("bootcamp")) counts.Bootcamps++;
      else counts.Other++;
    });
    return Object.entries(counts).filter(([_, count]) => count > 0);
  }, [certificates]);

  // Derived Timeline (sorted by issued_at)
  const timelineCerts = useMemo(() => {
    return [...certificates]
      .filter(c => c.issued_at)
      .sort((a, b) => new Date(b.issued_at) - new Date(a.issued_at))
      .slice(0, 5); // top 5 recent
  }, [certificates]);

  if (loading) return (
    <div style={{ padding: "40px", textAlign: "center", color: "#94A3B8", backgroundColor: "#081224", minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
      <div className="animate-spin inline-block w-12 h-12 border-4 border-current border-t-transparent text-blue-500 rounded-full" role="status">
        <span className="sr-only">Loading...</span>
      </div>
      <p style={{ marginTop: "24px", fontSize: "16px", letterSpacing: "1px" }}>INITIALIZING ACHIEVEMENT PORTAL...</p>
    </div>
  );

  return (
    <div style={{ padding: "32px 32px 120px 32px", color: "#FFFFFF", backgroundColor: "#081224", minHeight: "100vh", fontFamily: "'Inter', sans-serif" }}>
      
      {/* 1. Hero Section */}
      <style>
        {`
          .hero-card {
            position: relative;
            display: flex;
            flex-wrap: wrap;
            background-color: #101B31;
            border-radius: 24px;
            margin-bottom: 40px;
            box-shadow: 0 20px 40px rgba(0,0,0,0.5);
            border: 1px solid rgba(255,255,255,0.05);
            overflow: hidden;
          }
          .hero-card-border {
            position: absolute;
            inset: 0;
            border-radius: 24px;
            padding: 3px;
            -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
            -webkit-mask-composite: xor;
            mask-composite: exclude;
            pointer-events: none;
            z-index: 10;
          }
          .hero-card-border::before {
            content: "";
            position: absolute;
            top: 50%; left: 50%;
            width: 300%; height: 300%;
            background: conic-gradient(#fdf497, #fd5949, #d6249f, #285aeb, #fdf497);
            transform: translate(-50%, -50%) rotate(0deg);
            animation: spinGradient 3s linear infinite;
          }
          @keyframes spinGradient {
            to { transform: translate(-50%, -50%) rotate(360deg); }
          }
        `}
      </style>
      <div className="hero-card">
        <div className="hero-card-border"></div>
        <div style={{ flex: "1 1 400px", padding: "48px", display: "flex", flexDirection: "column", justifyContent: "center", position: "relative", zIndex: 2 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", backgroundColor: "rgba(59, 130, 246, 0.1)", color: "#3B82F6", padding: "6px 12px", borderRadius: "50px", fontSize: "12px", fontWeight: "700", textTransform: "uppercase", letterSpacing: "1px", width: "fit-content", marginBottom: "20px" }}>
            <Award size={14} /> Achievements
          </div>
          <h1 style={{ fontSize: "42px", fontWeight: "800", color: "#FFFFFF", marginBottom: "16px", lineHeight: "1.1" }}>My Certificates</h1>
          <p style={{ fontSize: "16px", color: "#94A3B8", marginBottom: "32px", lineHeight: "1.6", maxWidth: "480px" }}>
            Track, manage, download, and showcase all earned certificates from events, workshops, hackathons, bootcamps, training programs, and competitions.
          </p>
          <div style={{ display: "flex", gap: "20px" }}>
            <div style={{ backgroundColor: "rgba(16, 185, 129, 0.1)", border: "1px solid rgba(16, 185, 129, 0.2)", padding: "16px 24px", borderRadius: "16px" }}>
              <div style={{ fontSize: "28px", fontWeight: "800", color: "#10B981" }}>{stats.total}</div>
              <div style={{ fontSize: "12px", color: "#94A3B8", textTransform: "uppercase", letterSpacing: "1px", fontWeight: "600" }}>Total Earned</div>
            </div>
          </div>
        </div>
        <div style={{ flex: "1 1 400px", position: "relative", minHeight: "350px", background: "radial-gradient(circle at center, rgba(59,130,246,0.1) 0%, transparent 70%)" }}>
          <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", background: "linear-gradient(90deg, #101B31 0%, transparent 20%)", zIndex: 1 }}></div>
          <img src={heroImg} alt="Certificate Illustration" style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
      </div>

      {/* 2. Statistics Section */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "24px", marginBottom: "40px" }}>
        <StatCard icon={Award} value={stats.total} label="Total Certificates" color="#3B82F6" glow="rgba(59, 130, 246, 0.3)" />
        <StatCard icon={FileCheck} value={stats.generated} label="Generated Certificates" color="#10B981" glow="rgba(16, 185, 129, 0.3)" />
        <StatCard icon={Clock} value={stats.pending} label="Pending Certificates" color="#F59E0B" glow="rgba(245, 158, 11, 0.3)" />
      </div>

      {/* Grid Layout for Progress and Timeline */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))", gap: "24px", marginBottom: "40px" }}>
        
        {/* 3. Achievement Progress Section */}
        <div style={{ backgroundColor: "#101B31", borderRadius: "24px", padding: "32px", border: "1px solid rgba(255,255,255,0.05)" }}>
          <h2 style={{ fontSize: "18px", fontWeight: "700", marginBottom: "24px", display: "flex", alignItems: "center", gap: "10px", color: "#FFFFFF" }}>
            <TrendingUp size={20} color="#3B82F6" /> Achievement Breakdown
          </h2>
          {categories.length > 0 ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              {categories.map(([name, count]) => {
                const percentage = Math.round((count / stats.total) * 100);
                return (
                  <div key={name}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px", fontSize: "13px", fontWeight: "600" }}>
                      <span style={{ color: "#E2E8F0" }}>{name}</span>
                      <span style={{ color: "#3B82F6" }}>{count} ({percentage}%)</span>
                    </div>
                    <div style={{ width: "100%", height: "6px", backgroundColor: "#142445", borderRadius: "10px", overflow: "hidden" }}>
                      <div style={{ width: `${percentage}%`, height: "100%", backgroundColor: "#3B82F6", borderRadius: "10px", boxShadow: "0 0 10px rgba(59, 130, 246, 0.5)" }}></div>
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div style={{ color: "#94A3B8", fontSize: "14px" }}>No category data available yet.</div>
          )}
        </div>

        {/* 4. Achievement Timeline */}
        <div style={{ backgroundColor: "#101B31", borderRadius: "24px", padding: "32px", border: "1px solid rgba(255,255,255,0.05)" }}>
          <h2 style={{ fontSize: "18px", fontWeight: "700", marginBottom: "24px", display: "flex", alignItems: "center", gap: "10px", color: "#FFFFFF" }}>
            <Activity size={20} color="#10B981" /> Recent Milestones
          </h2>
          {timelineCerts.length > 0 ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "20px", position: "relative" }}>
              <div style={{ position: "absolute", left: "9px", top: "10px", bottom: "10px", width: "2px", backgroundColor: "#142445" }}></div>
              {timelineCerts.map((cert, idx) => (
                <div key={idx} style={{ display: "flex", gap: "16px", position: "relative", zIndex: 1 }}>
                  <div style={{ width: "20px", height: "20px", borderRadius: "50%", backgroundColor: "#081224", border: "2px solid #10B981", display: "flex", alignItems: "center", justifyContent: "center", marginTop: "2px", boxShadow: "0 0 8px rgba(16, 185, 129, 0.4)" }}>
                    <div style={{ width: "8px", height: "8px", borderRadius: "50%", backgroundColor: "#10B981" }}></div>
                  </div>
                  <div>
                    <div style={{ fontSize: "14px", fontWeight: "700", color: "#E2E8F0", marginBottom: "4px" }}>{cert.event_name}</div>
                    <div style={{ fontSize: "12px", color: "#94A3B8" }}>{new Date(cert.issued_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: "#94A3B8", fontSize: "14px" }}>No recent milestones.</div>
          )}
        </div>
      </div>

      {/* 5. Search and Filters */}
      <div style={{ 
        display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "20px", 
        marginBottom: "32px", backgroundColor: "#101B31", padding: "20px", borderRadius: "20px", 
        border: "1px solid rgba(255,255,255,0.05)"
      }}>
        <div style={{ position: "relative", flex: "1 1 300px", maxWidth: "450px" }}>
          <Search size={18} style={{ position: "absolute", left: "16px", top: "50%", transform: "translateY(-50%)", color: "#64748B" }} />
          <input 
            type="text" 
            placeholder="Search certificate name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ 
              width: "100%", padding: "14px 16px 14px 44px", backgroundColor: "#081224",
              border: "1px solid rgba(255,255,255,0.05)", borderRadius: "12px", color: "#FFFFFF", outline: "none",
              fontSize: "14px", transition: "border-color 0.2s"
            }}
            onFocus={(e) => e.target.style.borderColor = "#3B82F6"}
            onBlur={(e) => e.target.style.borderColor = "rgba(255,255,255,0.05)"}
          />
        </div>
        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
          <FilterButton active={filterStatus === "all"} onClick={() => setFilterStatus("all")}>All</FilterButton>
          <FilterButton active={filterStatus === "available"} onClick={() => setFilterStatus("available")}>Generated</FilterButton>
          <FilterButton active={filterStatus === "pending_generation"} onClick={() => setFilterStatus("pending_generation")}>Pending</FilterButton>
        </div>
      </div>

      {/* 6. Certificate Grid */}
      <div style={{ marginBottom: "40px" }}>
        {filteredCerts.length > 0 ? (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "24px" }}>
            {filteredCerts.map((cert, index) => (
              <CertificateCard 
                key={index} 
                cert={cert} 
                studentId={studentId}
                onPreview={() => { setSelectedCert(cert); setShowModal(true); }}
              />
            ))}
          </div>
        ) : (
          <div style={{ textAlign: "center", padding: "100px 20px", backgroundColor: "#101B31", borderRadius: "24px", border: "1px dashed rgba(255,255,255,0.1)" }}>
            <div style={{ fontSize: "48px", marginBottom: "20px", opacity: 0.5 }}>🎓</div>
            <h3 style={{ fontSize: "20px", fontWeight: "700", color: "#FFFFFF", marginBottom: "8px" }}>No Certificates Found</h3>
            <p style={{ color: "#94A3B8" }}>{searchTerm ? "No match for your search." : "Earn certificates by participating in workshops and events."}</p>
          </div>
        )}
      </div>

      {/* 7. Certificate Policy Section */}
      <div>
        <button 
          onClick={() => setShowPolicy(!showPolicy)}
          style={{ 
            width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center",
            padding: "20px 24px", backgroundColor: "#101B31", border: "1px solid rgba(255,255,255,0.05)",
            borderRadius: showPolicy ? "16px 16px 0 0" : "16px", color: "#FFFFFF", cursor: "pointer",
            transition: "all 0.2s"
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <Shield size={20} color="#FBBF24" />
            <span style={{ fontWeight: "700", fontSize: "16px" }}>Certificate Policy & Verification</span>
          </div>
          {showPolicy ? <ChevronUp size={20} color="#94A3B8" /> : <ChevronDown size={20} color="#94A3B8" />}
        </button>
        {showPolicy && (
          <div style={{ 
            padding: "24px", backgroundColor: "#142445", border: "1px solid rgba(255,255,255,0.05)",
            borderTop: "none", borderRadius: "0 0 16px 16px", borderLeft: "4px solid #FBBF24"
          }}>
            <ul style={{ margin: 0, paddingLeft: "20px", color: "#94A3B8", fontSize: "14px", lineHeight: "2" }}>
              <li><strong style={{ color: "#E2E8F0" }}>Automated Generation:</strong> Certificates are generated automatically by the system upon completion.</li>
              <li><strong style={{ color: "#E2E8F0" }}>Eligibility Criteria:</strong> Requires approved registration, attendance, and feedback submission.</li>
              <li><strong style={{ color: "#E2E8F0" }}>No Manual Overrides:</strong> No manual requests or overrides are permitted to ensure integrity.</li>
              <li><strong style={{ color: "#E2E8F0" }}>Security Audit:</strong> Certificate downloads are audit logged for authenticity and fraud prevention.</li>
            </ul>
          </div>
        )}
      </div>

      {/* Preview Modal */}
      {showModal && (
        <CertificatePreviewModal 
          cert={selectedCert} 
          studentId={studentId}
          isOpen={showModal} 
          onClose={() => setShowModal(false)} 
        />
      )}
    </div>
  );
};

/* Internal Helper Components */

const StatCard = ({ icon: Icon, value, label, color, glow }) => (
  <div style={{ 
    padding: "32px", backgroundColor: "#101B31", borderRadius: "24px",
    border: `1px solid rgba(255,255,255,0.03)`, display: "flex", alignItems: "center", gap: "24px",
    boxShadow: `0 10px 30px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.05)`,
    transition: "transform 0.3s, box-shadow 0.3s",
    cursor: "default"
  }}
  onMouseEnter={(e) => {
    e.currentTarget.style.transform = "translateY(-4px)";
    e.currentTarget.style.boxShadow = `0 15px 35px rgba(0,0,0,0.4), 0 0 20px ${glow}, inset 0 1px 0 rgba(255,255,255,0.1)`;
    e.currentTarget.style.borderColor = color;
  }}
  onMouseLeave={(e) => {
    e.currentTarget.style.transform = "none";
    e.currentTarget.style.boxShadow = `0 10px 30px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.05)`;
    e.currentTarget.style.borderColor = "rgba(255,255,255,0.03)";
  }}
  >
    <div style={{ padding: "16px", backgroundColor: "rgba(255,255,255,0.03)", borderRadius: "16px", border: "1px solid rgba(255,255,255,0.05)" }}>
      <Icon size={32} color={color} />
    </div>
    <div>
      <div style={{ fontSize: "32px", fontWeight: "800", color: "#FFFFFF", lineHeight: "1.2" }}>{value}</div>
      <div style={{ fontSize: "13px", color: "#94A3B8", textTransform: "uppercase", letterSpacing: "1px", fontWeight: "600", marginTop: "4px" }}>{label}</div>
    </div>
  </div>
);

const FilterButton = ({ active, children, onClick }) => (
  <button 
    onClick={onClick}
    style={{ 
      padding: "10px 24px", borderRadius: "50px", fontSize: "13px", fontWeight: "700", letterSpacing: "0.5px",
      backgroundColor: active ? "rgba(59, 130, 246, 0.15)" : "rgba(255,255,255,0.03)",
      color: active ? "#3B82F6" : "#94A3B8",
      border: `1px solid ${active ? "rgba(59, 130, 246, 0.5)" : "rgba(255,255,255,0.05)"}`,
      cursor: "pointer", transition: "all 0.2s",
      boxShadow: active ? "0 0 15px rgba(59, 130, 246, 0.2)" : "none"
    }}
    onMouseEnter={(e) => { if (!active) e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.08)"; }}
    onMouseLeave={(e) => { if (!active) e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.03)"; }}
  >
    {children}
  </button>
);

export default CertificateDashboard;
