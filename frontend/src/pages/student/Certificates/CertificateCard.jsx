import React from "react";
import { ExternalLink, Download, FileText, Calendar, ShieldCheck, Award } from "lucide-react";

import API_BASE_URL from "../../../config/api";

const CertificateCard = ({ cert, onPreview, studentId }) => {
  const isGenerated = cert.status && cert.status.toUpperCase() === "AVAILABLE";
  const isPending = cert.status && cert.status.toUpperCase() === "PENDING_GENERATION";

  const downloadUrl = `${API_BASE_URL}/api/certificates/download_single.php?event_id=${cert.event_id}&student_id=${studentId}`;

  const getStatusBadge = () => {
    if (isGenerated) {
      return (
        <span style={{ 
          fontSize: "11px", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.5px",
          backgroundColor: "rgba(16, 185, 129, 0.15)", color: "#10B981", padding: "6px 12px", 
          borderRadius: "50px", border: "1px solid rgba(16, 185, 129, 0.3)",
          boxShadow: "0 0 10px rgba(16, 185, 129, 0.2)",
          display: "flex", alignItems: "center", gap: "6px"
        }}>
          <div style={{ width: "6px", height: "6px", borderRadius: "50%", backgroundColor: "#10B981", boxShadow: "0 0 6px #10B981" }}></div>
          Generated
        </span>
      );
    }
    return (
      <span style={{ 
        fontSize: "11px", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.5px",
        backgroundColor: "rgba(245, 158, 11, 0.15)", color: "#F59E0B", padding: "6px 12px", 
        borderRadius: "50px", border: "1px solid rgba(245, 158, 11, 0.3)",
        boxShadow: "0 0 10px rgba(245, 158, 11, 0.2)",
        display: "flex", alignItems: "center", gap: "6px"
      }}>
        <div style={{ width: "6px", height: "6px", borderRadius: "50%", backgroundColor: "#F59E0B", boxShadow: "0 0 6px #F59E0B" }}></div>
        Processing
      </span>
    );
  };

  return (
    <div 
      className="certificate-card"
      style={{ 
        backgroundColor: "#101B31", borderRadius: "16px", border: "1px solid rgba(59, 130, 246, 0.15)",
        padding: "24px", position: "relative", overflow: "hidden",
        boxShadow: "0 4px 24px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.05)",
        transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        display: "flex", flexDirection: "column",
        cursor: "default"
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "translateY(-4px)";
        e.currentTarget.style.borderColor = "rgba(59, 130, 246, 0.5)";
        e.currentTarget.style.boxShadow = "0 12px 32px rgba(0,0,0,0.5), 0 0 20px rgba(59, 130, 246, 0.15), inset 0 1px 0 rgba(255,255,255,0.1)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "none";
        e.currentTarget.style.borderColor = "rgba(59, 130, 246, 0.15)";
        e.currentTarget.style.boxShadow = "0 4px 24px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.05)";
      }}
    >
      {/* Background Graphic */}
      <div style={{ position: "absolute", right: "-15px", top: "-10px", opacity: 0.05, color: "#3B82F6", pointerEvents: "none" }}>
        <Award size={140} strokeWidth={1} />
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "20px", position: "relative", zIndex: 1 }}>
        {getStatusBadge()}
        <div style={{ backgroundColor: "rgba(255,255,255,0.05)", padding: "8px", borderRadius: "10px", backdropFilter: "blur(10px)" }}>
          <FileText size={18} color="#3B82F6" />
        </div>
      </div>

      <h3 style={{ fontSize: "18px", fontWeight: "700", color: "#FFFFFF", marginBottom: "16px", lineHeight: "1.4", position: "relative", zIndex: 1 }}>
        {cert.event_name}
      </h3>
      
      <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginBottom: "28px", position: "relative", zIndex: 1, flexGrow: 1 }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "13px", color: "#94A3B8" }}>
          <Calendar size={16} color="#3B82F6" opacity={0.8} />
          <span><strong style={{ color: "#E2E8F0", fontWeight: "600" }}>Issued:</strong> {cert.issued_at ? new Date(cert.issued_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : "In Processing"}</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "13px", color: "#94A3B8" }}>
          <ShieldCheck size={16} color="#FBBF24" opacity={0.8} />
          <span><strong style={{ color: "#E2E8F0", fontWeight: "600" }}>ID:</strong> <span style={{ fontFamily: "monospace", letterSpacing: "0.5px" }}>{cert.certificate_number || "TBD"}</span></span>
        </div>
      </div>

      <div style={{ display: "flex", gap: "12px", borderTop: "1px solid rgba(255,255,255,0.08)", paddingTop: "20px", position: "relative", zIndex: 1 }}>
        <button 
          onClick={onPreview}
          disabled={!isGenerated}
          style={{ 
            flex: "1", padding: "12px", borderRadius: "10px", backgroundColor: "transparent",
            border: `1px solid ${isGenerated ? "rgba(59, 130, 246, 0.4)" : "rgba(255,255,255,0.05)"}`, 
            color: isGenerated ? "#3B82F6" : "#475569",
            fontSize: "13px", fontWeight: "600", cursor: isGenerated ? "pointer" : "not-allowed",
            display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
            transition: "all 0.2s"
          }}
          onMouseEnter={(e) => {
            if(isGenerated) {
              e.currentTarget.style.backgroundColor = "rgba(59, 130, 246, 0.1)";
            }
          }}
          onMouseLeave={(e) => {
            if(isGenerated) {
              e.currentTarget.style.backgroundColor = "transparent";
            }
          }}
        >
          <ExternalLink size={16} /> Preview
        </button>
        <button 
          onClick={() => window.open(downloadUrl, '_blank')}
          disabled={!isGenerated}
          style={{ 
            flex: "1", padding: "12px", borderRadius: "10px", 
            backgroundColor: isGenerated ? "#3B82F6" : "rgba(255,255,255,0.03)",
            border: "1px solid transparent", 
            color: isGenerated ? "#FFFFFF" : "#475569",
            fontSize: "13px", fontWeight: "600", cursor: isGenerated ? "pointer" : "not-allowed",
            display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
            transition: "all 0.2s",
            boxShadow: isGenerated ? "0 4px 14px rgba(59, 130, 246, 0.3)" : "none"
          }}
          onMouseEnter={(e) => {
            if(isGenerated) {
              e.currentTarget.style.backgroundColor = "#2563EB";
              e.currentTarget.style.boxShadow = "0 6px 20px rgba(59, 130, 246, 0.4)";
            }
          }}
          onMouseLeave={(e) => {
            if(isGenerated) {
              e.currentTarget.style.backgroundColor = "#3B82F6";
              e.currentTarget.style.boxShadow = "0 4px 14px rgba(59, 130, 246, 0.3)";
            }
          }}
        >
          <Download size={16} /> Download
        </button>
      </div>
    </div>
  );
};

export default CertificateCard;
