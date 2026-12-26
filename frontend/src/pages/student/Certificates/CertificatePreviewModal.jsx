import React from "react";
import { createPortal } from "react-dom";
import { X, Download, Calendar, Building, FileCheck } from "lucide-react";
import API_BASE_URL from "../../../config/api";

const InfoItem = ({ icon: Icon, label, value }) => (
  <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
    <div style={{ color: "#059669", backgroundColor: "#f0fdf4", padding: "8px", borderRadius: "8px" }}>
      <Icon size={18} />
    </div>
    <div>
      <div style={{ fontSize: "11px", color: "#64748b", textTransform: "uppercase", letterSpacing: "1px", fontWeight: "700" }}>{label}</div>
      <div style={{ fontSize: "14px", color: "#1f2937", fontWeight: "600" }}>{value}</div>
    </div>
  </div>
);

const CertificatePreviewModal = ({ cert, isOpen, onClose, studentId }) => {
  if (!isOpen || !cert) return null;

  const downloadUrl = `${API_BASE_URL}/api/certificates/download_single.php?event_id=${cert.event_id}&student_id=${studentId}`;
  const previewUrl = `${API_BASE_URL}/api/certificates/view_certificate.php?event_id=${cert.event_id}&student_id=${studentId}`;

  const modalNode = (
    <div style={{ 
      position: "fixed", inset: 0, backgroundColor: "rgba(15, 23, 42, 0.65)", backdropFilter: "blur(6px)",
      WebkitBackdropFilter: "blur(6px)",
      display: "flex", alignItems: "center", justifyContent: "center", zIndex: 999999, padding: "20px"
    }} onClick={onClose}>
      <div style={{ 
        backgroundColor: "#ffffff", borderRadius: "24px", border: "1px solid #e2e8f0",
        width: "100%", maxWidth: "950px", display: "flex", flexDirection: "column",
        maxHeight: "95vh", boxShadow: "0 25px 50px -12px rgba(15, 23, 42, 0.25)", overflow: "hidden",
        position: "relative"
      }} onClick={e => e.stopPropagation()}>
        {/* Modal Header */}
        <div style={{ 
          display: "flex", justifyContent: "space-between", alignItems: "center",
          padding: "20px 24px", borderBottom: "1px solid #f1f5f9"
        }}>
          <div>
            <h3 style={{ fontSize: "18px", fontWeight: "700", color: "#1f2937", margin: 0 }}>{cert.event_name}</h3>
            <p style={{ fontSize: "13px", color: "#64748b", margin: "4px 0 0 0" }}>Official AICTE IDEA Lab Certificate Preview</p>
          </div>
          <button 
            type="button" 
            onClick={onClose} 
            aria-label="Close modal"
            style={{ 
              color: "#94a3b8", 
              backgroundColor: "transparent", 
              border: "none", 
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
            onMouseLeave={e => { e.currentTarget.style.backgroundColor = "transparent"; e.currentTarget.style.color = "#94a3b8"; }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Modal Body */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))", overflowY: "auto" }}>
          
          {/* Left: Preview Area */}
          <div style={{ padding: "24px", backgroundColor: "#f8fafc", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ position: "relative", width: "100%", height: "450px", backgroundColor: "#ffffff", borderRadius: "12px", border: "1px solid #e2e8f0", overflow: "hidden", boxShadow: "0 10px 15px -3px rgba(0,0,0,0.1)" }}>
              <iframe 
                src={previewUrl}
                title="Certificate Preview"
                style={{ width: "100%", height: "100%", border: "none" }}
              />
            </div>
          </div>

          {/* Right: Info Area */}
          <div style={{ padding: "24px", borderLeft: "1px solid #f1f5f9" }}>
            <h4 style={{ fontSize: "15px", fontWeight: "700", color: "#1f2937", marginBottom: "20px" }}>Document Details</h4>
            
            <div style={{ display: "flex", flexDirection: "column", gap: "16px", marginBottom: "32px" }}>
              <InfoItem icon={Calendar} label="Issue Date" value={cert.issued_at ? new Date(cert.issued_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : "Processing..."} />
              <InfoItem icon={Building} label="Institution" value={cert.institution_name || "Vel Tech High Tech Engineering College"} />
              <InfoItem icon={FileCheck} label="Certificate Identity" value={cert.certificate_number || "AIL-CERT-TBD"} />
              <InfoItem icon={FileCheck} label="Audit Status" value="Electronic Record Verified" />
            </div>

            <div style={{ padding: "16px", backgroundColor: "#f0fdf4", borderRadius: "12px", border: "1px solid #bbf7d0", marginBottom: "32px" }}>
              <p style={{ fontSize: "12px", color: "#166534", lineHeight: "1.6" }}>
                This is a secure electronic document. All downloads and access attempts are monitored and logged to ensure students' academic integrity.
              </p>
            </div>

            <button 
              onClick={() => window.open(downloadUrl, '_blank')}
              style={{ 
                width: "100%", padding: "14px", backgroundColor: "#059669", border: "none",
                borderRadius: "12px", color: "#ffffff", fontWeight: "700", fontSize: "15px",
                display: "flex", alignItems: "center", justifyContent: "center", gap: "10px",
                cursor: "pointer", boxShadow: "0 10px 15px -3px rgba(5,150,105,0.3)"
              }}
            >
              <Download size={18} /> Download High Quality PDF
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return typeof document !== "undefined" ? createPortal(modalNode, document.body) : modalNode;
};

export default CertificatePreviewModal;
