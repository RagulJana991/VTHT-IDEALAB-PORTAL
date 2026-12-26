import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import authService from "../../auth/authService";
import API_BASE_URL from "../../config/api";
import certificateHeroImg from "../../assets/illustrations/certificate_hero.png";
import {
  Award,
  Clock,
  Download,
  CheckCircle,
  AlertTriangle,
  Eye,
  Info,
  ChevronDown,
  ChevronUp,
  Compass,
  Lock,
  ArrowRight,
  TrendingUp,
  FileCheck
} from "lucide-react";

/* ================= CERTIFICATE STATUS ENUM ================= */
const CERTIFICATE_STATUS = {
  AVAILABLE: "AVAILABLE",
  PENDING: "PENDING_GENERATION",
  NOT_ELIGIBLE: "NOT_ELIGIBLE",
};

function Certificates() {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCert, setSelectedCert] = useState(null);
  const [downloadMsg, setDownloadMsg] = useState("");
  const [filterType, setFilterType] = useState("ALL"); // ALL, AVAILABLE, PENDING, NOT_ELIGIBLE
  const [isComplianceOpen, setIsComplianceOpen] = useState(false);

  // Read/persist total downloads in localStorage
  const [downloadsCount, setDownloadsCount] = useState(() => {
    return parseInt(localStorage.getItem("downloads_count") || "0", 10);
  });

  /* ================= FETCH CERTIFICATES ================= */
  useEffect(() => {
    const fetchCerts = async () => {
      setLoading(true);
      try {
        const studentId = authService.getStudentId() || 11;
        const res = await fetch(`${API_BASE_URL}/api/certificates/my_certificates.php?student_id=${studentId}`);
        const result = await res.json();
        if (result.status === "success") {
          setCertificates(result.data);
        }
      } catch (err) {
        console.error("Error fetching certificates:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchCerts();
  }, []);

  const handleDownload = (cert) => {
    setDownloadMsg(
      `Certificate download initiated for "${cert.event_name}". This activity is logged by the system.`
    );

    const studentId = authService.getStudentId() || 11;
    window.open(`${API_BASE_URL}/api/certificates/download_single.php?event_id=${cert.event_id}&student_id=${studentId}`, '_blank');

    // Increment and persist downloads count
    setDownloadsCount((prev) => {
      const next = prev + 1;
      localStorage.setItem("downloads_count", next.toString());
      return next;
    });

    setTimeout(() => {
      setDownloadMsg("");
    }, 3500);
  };

  /* ================= STATISTICS CALCULATIONS ================= */
  const totalCertsCount = certificates.length;
  const generatedCertsCount = certificates.filter(
    (c) => c.status === CERTIFICATE_STATUS.AVAILABLE
  ).length;
  const pendingCertsCount = certificates.filter(
    (c) => c.status === CERTIFICATE_STATUS.PENDING
  ).length;

  /* ================= ELIGIBILITY CALCULATIONS ================= */
  const presentEvents = certificates.filter((c) => c.attendance_status === "Present").length;
  const attendancePct = totalCertsCount > 0 ? Math.round((presentEvents / totalCertsCount) * 100) : 0;
  
  const feedbackSubmitted = certificates.filter((c) => c.feedback_status === "Submitted").length;
  const feedbackPct = totalCertsCount > 0 ? Math.round((feedbackSubmitted / totalCertsCount) * 100) : 0;
  
  const completionPct = totalCertsCount > 0 ? Math.round((generatedCertsCount / totalCertsCount) * 100) : 0;
  const overallProgress = totalCertsCount > 0 ? Math.round((attendancePct + feedbackPct + completionPct) / 3) : 0;

  /* ================= FILTER LOGIC ================= */
  const filteredCertificates = certificates.filter((c) => {
    if (filterType === "ALL") return true;
    return c.status === filterType;
  });

  return (
    <div className="certificate-center-container">
      {/* ================= INJECT STYLES ================= */}
      <style>{`
        .certificate-center-container {
          padding: 24px;
          display: flex;
          flex-direction: column;
          gap: 28px;
          font-family: 'Plus Jakarta Sans', sans-serif;
          color: #1e293b;
        }

        /* Hero Header */
        .cert-hero {
          position: relative;
          padding: 2px;
          border-radius: 24px;
          overflow: hidden;
          margin-bottom: 32px;
          background: rgba(255, 255, 255, 0.08);
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4);
          display: flex;
          transition: background 0.3s ease;
        }

        .cert-hero::after {
          content: '';
          position: absolute;
          top: 50%;
          left: 50%;
          width: 150%;
          aspect-ratio: 1;
          border-radius: 50%;
          background: conic-gradient(
            from 0deg,
            #f09433,
            #e6683c,
            #dc2743,
            #cc2366,
            #bc1888,
            #8a3ab9,
            #4c68d7,
            #bc1888,
            #cc2366,
            #dc2743,
            #e6683c,
            #f09433
          );
          z-index: 0;
          transform: translate(-50%, -50%) rotate(0deg);
          opacity: 0;
          transition: opacity 0.3s ease;
        }

        .cert-hero:hover::after {
          opacity: 1;
          animation: spin-gradient 4s linear infinite;
        }

        .cert-hero-inner {
          display: flex;
          flex-wrap: wrap;
          width: 100%;
          background-color: #101B31;
          border-radius: 22px;
          overflow: hidden;
          position: relative;
          z-index: 1;
        }

        @keyframes spin-gradient {
          0% {
            transform: translate(-50%, -50%) rotate(0deg);
          }
          100% {
            transform: translate(-50%, -50%) rotate(360deg);
          }
        }

        .hero-text-side {
          flex: 1 1 400px;
          padding: 48px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          position: relative;
          z-index: 2;
        }

        .hero-badge {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: rgba(139, 92, 246, 0.1);
          color: #8B5CF6;
          padding: 6px 12px;
          border-radius: 50px;
          font-size: 12px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 1px;
          width: fit-content;
          margin-bottom: 20px;
        }

        .hero-title {
          font-size: 48px;
          font-weight: 800;
          color: #FFFFFF;
          margin: 0 0 16px 0;
          line-height: 1.1;
        }

        .hero-subtitle {
          font-size: 16px;
          color: #94A3B8;
          margin: 0;
          line-height: 1.6;
          max-width: 480px;
        }

        .hero-image-side {
          flex: 1 1 400px;
          position: relative;
          min-height: 350px;
          background: radial-gradient(circle at center, rgba(59, 130, 246, 0.15) 0%, transparent 70%);
        }

        .hero-fade-left {
          position: absolute;
          top: 0;
          left: 0;
          width: 25%;
          height: 100%;
          background: linear-gradient(90deg, #101B31 0%, transparent 100%);
          z-index: 1;
        }

        .hero-fade-right {
          position: absolute;
          top: 0;
          right: 0;
          width: 25%;
          height: 100%;
          background: linear-gradient(270deg, #101B31 0%, transparent 100%);
          z-index: 1;
        }

        .hero-fade-top {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 25%;
          background: linear-gradient(180deg, #101B31 0%, transparent 100%);
          z-index: 1;
        }

        .hero-fade-bottom {
          position: absolute;
          bottom: 0;
          left: 0;
          width: 100%;
          height: 25%;
          background: linear-gradient(0deg, #101B31 0%, transparent 100%);
          z-index: 1;
        }

        .hero-merged-img {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          object-fit: contain;
          object-position: center;
          mix-blend-mode: lighten;
          opacity: 0.95;
        }

        /* Stats Grid */
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 20px;
        }

        .stat-item-card {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 14px;
          padding: 20px;
          display: flex;
          align-items: center;
          gap: 16px;
          box-shadow: 0 8px 20px -6px rgba(0, 0, 0, 0.04);
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .stat-item-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 16px 28px -8px rgba(59, 130, 246, 0.15);
          border-color: rgba(59, 130, 246, 0.3);
        }

        .stat-icon-wrapper {
          width: 50px;
          height: 50px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 20px;
          flex-shrink: 0;
        }

        .stat-icon-total { background: rgba(59, 130, 246, 0.1); color: #2563eb; }
        .stat-icon-generated { background: rgba(16, 185, 129, 0.1); color: #10b981; }
        .stat-icon-pending { background: rgba(245, 158, 11, 0.1); color: #f59e0b; }
        .stat-icon-downloads { background: rgba(139, 92, 246, 0.1); color: #8b5cf6; }

        .stat-data {
          display: flex;
          flex-direction: column;
        }

        .stat-number {
          font-size: 26px;
          font-weight: 800;
          color: #0f172a;
          line-height: 1.1;
        }

        .stat-label {
          font-size: 13px;
          font-weight: 700;
          color: #334155;
          margin-top: 3px;
        }

        .stat-subtext {
          font-size: 11px;
          color: #64748b;
          margin-top: 2px;
        }

        /* Eligibility Card */
        .eligibility-card {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 16px;
          padding: 24px;
          box-shadow: 0 10px 25px -10px rgba(0, 0, 0, 0.05);
        }

        .eligibility-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid #f1f5f9;
          padding-bottom: 16px;
          margin-bottom: 20px;
          flex-wrap: wrap;
          gap: 16px;
        }

        .eligibility-title-group {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .eligibility-title-icon {
          color: #2563eb;
          background: rgba(37, 99, 235, 0.1);
          padding: 8px;
          border-radius: 8px;
        }

        .eligibility-title {
          font-size: 18px;
          font-weight: 700;
          color: #0f172a;
          margin: 0;
        }

        .eligibility-subtitle {
          font-size: 13px;
          color: #64748b;
          margin: 2px 0 0 0;
        }

        .overall-progress-badge {
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 10px;
          padding: 8px 16px;
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .overall-progress-label {
          font-size: 13px;
          font-weight: 600;
          color: #475569;
        }

        .overall-progress-val {
          font-size: 18px;
          font-weight: 800;
          color: #2563eb;
        }

        .requirements-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 20px;
        }

        .requirement-card {
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          padding: 16px;
          display: flex;
          flex-direction: column;
        }

        .req-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 12px;
        }

        .req-title-wrapper {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .req-icon {
          padding: 6px;
          border-radius: 6px;
        }

        .req-icon-attendance { background: rgba(59, 130, 246, 0.1); color: #3b82f6; }
        .req-icon-feedback { background: rgba(139, 92, 246, 0.1); color: #8b5cf6; }
        .req-icon-completion { background: rgba(245, 158, 11, 0.1); color: #f59e0b; }

        .req-title {
          font-size: 13px;
          font-weight: 700;
          color: #1e293b;
        }

        .req-status-badge {
          font-size: 10px;
          font-weight: 700;
          padding: 2px 8px;
          border-radius: 6px;
          text-transform: uppercase;
        }

        .badge-completed { background: rgba(16, 185, 129, 0.1); color: #10b981; }
        .badge-in-progress { background: rgba(245, 158, 11, 0.1); color: #f59e0b; }

        .req-value-text {
          font-size: 13px;
          font-weight: 600;
          color: #0f172a;
          margin-bottom: 8px;
        }

        .req-progress-bg {
          width: 100%;
          height: 6px;
          background: #e2e8f0;
          border-radius: 9999px;
          overflow: hidden;
        }

        .req-progress-bar {
          height: 100%;
          border-radius: 9999px;
          transition: width 0.5s ease-out;
        }

        .bar-attendance { background: #3b82f6; }
        .bar-feedback { background: #8b5cf6; }
        .bar-completion { background: #f59e0b; }

        .eligibility-info-banner {
          margin-top: 18px;
          background: rgba(59, 130, 246, 0.05);
          border: 1px solid rgba(59, 130, 246, 0.1);
          border-radius: 8px;
          padding: 12px 16px;
          font-size: 13px;
          color: #2563eb;
          display: flex;
          align-items: center;
          gap: 10px;
        }

        /* Split Layout */
        .dashboard-split {
          display: grid;
          grid-template-columns: 1.85fr 0.85fr;
          gap: 24px;
          align-items: start;
        }

        /* Certificate Gallery Card */
        .gallery-section-card {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 16px;
          padding: 24px;
          box-shadow: 0 10px 25px -10px rgba(0, 0, 0, 0.05);
          min-height: 400px;
          display: flex;
          flex-direction: column;
        }

        .gallery-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
          border-bottom: 1px solid #f1f5f9;
          padding-bottom: 16px;
          flex-wrap: wrap;
          gap: 12px;
        }

        .gallery-title-wrapper {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .gallery-title-icon {
          color: #8b5cf6;
          background: rgba(139, 92, 246, 0.1);
          padding: 6px;
          border-radius: 6px;
        }

        .gallery-title {
          font-size: 18px;
          font-weight: 700;
          color: #0f172a;
          margin: 0;
        }

        .gallery-sub {
          font-size: 12px;
          color: #64748b;
          margin-top: 2px;
        }

        .gallery-filters {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .filter-select {
          padding: 8px 12px;
          border-radius: 8px;
          border: 1px solid #cbd5e1;
          background: #ffffff;
          color: #334155;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          outline: none;
          transition: all 0.2s;
        }

        .filter-select:focus {
          border-color: #3b82f6;
        }

        /* Certificate Grid */
        .cert-responsive-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
          gap: 18px;
        }

        .cert-item-card {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          padding: 18px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          min-height: 250px;
          box-shadow: 0 4px 12px -5px rgba(0, 0, 0, 0.05);
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          position: relative;
          overflow: hidden;
        }

        .cert-item-card::after {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 4px;
          background: #cbd5e1;
        }

        .cert-item-card.available::after { background: linear-gradient(90deg, #10b981, #059669); }
        .cert-item-card.pending::after { background: linear-gradient(90deg, #f59e0b, #d97706); }
        .cert-item-card.not-eligible::after { background: linear-gradient(90deg, #ef4444, #dc2626); }

        .cert-item-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 15px 30px -10px rgba(0, 0, 0, 0.1);
          border-color: rgba(59, 130, 246, 0.25);
        }

        .cert-card-header {
          margin-bottom: 12px;
        }

        .cert-type-text {
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: #64748b;
          margin-bottom: 4px;
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .cert-card-title {
          font-size: 14px;
          font-weight: 700;
          color: #0f172a;
          line-height: 1.4;
          margin: 0;
        }

        .cert-card-event {
          font-size: 13px;
          color: #475569;
          font-weight: 600;
          margin-top: 6px;
        }

        .cert-card-meta {
          font-size: 11px;
          color: #94a3b8;
          display: flex;
          align-items: center;
          gap: 6px;
          margin-top: 8px;
        }

        .cert-card-status-row {
          margin: 12px 0;
        }

        .cert-status-pill {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          font-size: 10px;
          font-weight: 700;
          padding: 3px 8px;
          border-radius: 9999px;
          text-transform: uppercase;
        }

        .pill-available { background: rgba(16, 185, 129, 0.1); color: #059669; }
        .pill-pending { background: rgba(245, 158, 11, 0.1); color: #d97706; }
        .pill-not-eligible { background: rgba(239, 44, 68, 0.1); color: #dc2626; }

        .cert-reason-text {
          font-size: 11px;
          color: #94a3b8;
          margin-top: 4px;
          font-style: italic;
        }

        .cert-actions {
          display: flex;
          gap: 8px;
          margin-top: auto;
        }

        .btn-preview {
          flex: 1;
          padding: 8px 10px;
          border-radius: 6px;
          border: 1px solid #cbd5e1;
          background: #ffffff;
          color: #334155;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 4px;
        }

        .btn-preview:hover {
          background: #f8fafc;
          border-color: #94a3b8;
        }

        .btn-download {
          flex: 1.2;
          padding: 8px 10px;
          border-radius: 6px;
          border: none;
          background: #000b80;
          color: #ffffff;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 4px;
        }

        .btn-download:hover {
          background: #1d2696;
        }

        /* Quick Insights Card */
        .insights-card {
          background: linear-gradient(135deg, #090e1a 0%, #161737 100%);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 16px;
          padding: 24px;
          color: #ffffff;
          box-shadow: 0 10px 25px -10px rgba(0, 0, 0, 0.3);
        }

        .insights-title-group {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 20px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
          padding-bottom: 12px;
        }

        .insights-title {
          font-size: 16px;
          font-weight: 700;
          color: #ffffff;
          margin: 0;
        }

        .insights-list {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .insight-item {
          display: flex;
          gap: 12px;
          align-items: flex-start;
        }

        .insight-icon-container {
          width: 32px;
          height: 32px;
          border-radius: 8px;
          background: rgba(59, 130, 246, 0.15);
          color: #3b82f6;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 16px;
          flex-shrink: 0;
        }

        .insight-content {
          display: flex;
          flex-direction: column;
        }

        .insight-heading {
          font-size: 13px;
          font-weight: 700;
          color: #f8fafc;
        }

        .insight-desc {
          font-size: 12px;
          color: #94a3b8;
          margin-top: 2px;
          line-height: 1.4;
        }

        .insights-quote-block {
          margin-top: 20px;
          border-top: 1px solid rgba(255, 255, 255, 0.08);
          padding-top: 16px;
          font-style: italic;
          font-size: 11px;
          color: #cbd5e1;
          text-align: center;
          position: relative;
        }

        /* Empty State Achieving Vault */
        .empty-vault-card {
          text-align: center;
          padding: 40px 20px;
          border: 2px dashed #cbd5e1;
          border-radius: 12px;
          background: #f8fafc;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          margin: auto 0;
        }

        .empty-vault-icon-container {
          width: 64px;
          height: 64px;
          background: rgba(59, 130, 246, 0.1);
          color: #3b82f6;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 16px;
          font-size: 28px;
        }

        .empty-vault-title {
          font-size: 16px;
          font-weight: 700;
          color: #0f172a;
          margin: 0 0 8px 0;
        }

        .empty-vault-desc {
          font-size: 13px;
          color: #64748b;
          max-width: 380px;
          margin: 0 0 20px 0;
          line-height: 1.5;
        }

        .empty-cta-btn {
          padding: 8px 20px;
          font-weight: 700;
          font-size: 12px;
          text-decoration: none;
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }

        /* Compliance Notice Accordion */
        .compliance-accordion-card {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          box-shadow: 0 4px 15px -3px rgba(0, 0, 0, 0.03);
          overflow: hidden;
        }

        .accordion-header-btn {
          width: 100%;
          padding: 16px 20px;
          background: none;
          border: none;
          display: flex;
          align-items: center;
          justify-content: space-between;
          cursor: pointer;
          text-align: left;
          outline: none;
        }

        .accordion-title-group {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .accordion-title-icon {
          color: #2563eb;
          background: rgba(37, 99, 235, 0.1);
          padding: 6px;
          border-radius: 6px;
        }

        .accordion-title-text {
          font-size: 14px;
          font-weight: 700;
          color: #0f172a;
        }

        .accordion-chevron {
          color: #64748b;
          transition: transform 0.2s;
        }

        .accordion-chevron.expanded {
          transform: rotate(180deg);
        }

        .accordion-content {
          padding: 0 20px 20px 20px;
          border-top: 1px solid #f1f5f9;
          background: #f8fafc;
        }

        .accordion-list {
          margin: 12px 0 0 0;
          padding-left: 20px;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .accordion-list li {
          font-size: 13px;
          color: #475569;
          line-height: 1.5;
        }

        /* Modal Overlay */
        .modal-overlay {
          position: fixed;
          inset: 0;
          background-color: rgba(15, 23, 42, 0.75);
          backdrop-filter: blur(8px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 999999;
        }

        .modal-content-card {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 16px;
          width: 90%;
          max-width: 460px;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
          overflow: hidden;
        }

        .modal-header {
          background: linear-gradient(135deg, #090b1f 0%, #1e1b4b 100%);
          padding: 20px 24px;
          color: #ffffff;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .modal-title-text {
          font-size: 16px;
          font-weight: 700;
          margin: 0;
        }

        .modal-body {
          padding: 24px;
        }

        .modal-meta-table {
          display: flex;
          flex-direction: column;
          gap: 12px;
          margin-bottom: 24px;
        }

        .modal-meta-row {
          display: flex;
          justify-content: space-between;
          padding-bottom: 8px;
          border-bottom: 1px solid #f1f5f9;
          font-size: 13px;
        }

        .modal-meta-label {
          color: #64748b;
          font-weight: 500;
        }

        .modal-meta-value {
          color: #0f172a;
          font-weight: 700;
          max-width: 65%;
          text-align: right;
        }

        .modal-footer {
          display: flex;
          justify-content: flex-end;
        }

        .modal-close-btn {
          padding: 8px 20px;
          font-size: 13px;
          font-weight: 700;
        }

        /* Toast Message */
        .toast-msg-card {
          background: rgba(16, 185, 129, 0.1);
          border: 1px solid rgba(16, 185, 129, 0.25);
          color: #059669;
          font-weight: 600;
          font-size: 13px;
          padding: 12px 20px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          gap: 10px;
        }

        /* Responsive Breakpoints */
        @media (max-width: 1024px) {
          .stats-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          .requirements-grid {
            grid-template-columns: 1fr;
            gap: 16px;
          }
          .dashboard-split {
            grid-template-columns: 1fr;
          }
          .hero-image-side {
            display: none;
          }
          .hero-text-side {
            padding: 30px;
          }
        }

        @media (max-width: 640px) {
          .stats-grid {
            grid-template-columns: 1fr;
          }
          .hero-text-side {
            padding: 24px;
          }
          .hero-title {
            font-size: 28px;
          }
        }
      `}</style>

      {/* ================= SECTION 1: HERO HEADER ================= */}
      <div className="cert-hero">
        <div className="cert-hero-inner">
          <div className="hero-text-side">
            <div className="hero-badge">
              <Award size={14} /> AICTE IDEA Lab Achievements
            </div>
            <h2 style={{ fontSize: "20px", color: "#94A3B8", marginBottom: "8px", fontWeight: "500" }}>Your Achievements. Your Future.</h2>
            <h1 className="hero-title">Certificate Center</h1>
            <p className="hero-subtitle">
              Track, manage, and download certificates earned through AICTE IDEA Lab events,
              workshops, hackathons, FDPs, and training programs.
            </p>
          </div>
          <div className="hero-image-side">
            <div className="hero-fade-left"></div>
            <div className="hero-fade-right"></div>
            <div className="hero-fade-top"></div>
            <div className="hero-fade-bottom"></div>
            <img
              src={certificateHeroImg}
              alt="Certificate Stand Mockup"
              className="hero-merged-img"
            />
          </div>
        </div>
      </div>

      {/* ================= SECTION 2: STATISTICS OVERVIEW ================= */}
      <div className="stats-grid">
        {/* Card 1: Total Certificates */}
        <div className="stat-item-card">
          <div className="stat-icon-wrapper stat-icon-total">
            <Award size={24} />
          </div>
          <div className="stat-data">
            <span className="stat-number">
              {loading ? "..." : String(totalCertsCount).padStart(2, "0")}
            </span>
            <span className="stat-label">Total Certificates</span>
            <span className="stat-subtext">All time certificates</span>
          </div>
        </div>

        {/* Card 2: Generated Certificates */}
        <div className="stat-item-card">
          <div className="stat-icon-wrapper stat-icon-generated">
            <FileCheck size={24} />
          </div>
          <div className="stat-data">
            <span className="stat-number">
              {loading ? "..." : String(generatedCertsCount).padStart(2, "0")}
            </span>
            <span className="stat-label">Generated Certificates</span>
            <span className="stat-subtext">Successfully generated</span>
          </div>
        </div>

        {/* Card 3: Pending Certificates */}
        <div className="stat-item-card">
          <div className="stat-icon-wrapper stat-icon-pending">
            <Clock size={24} />
          </div>
          <div className="stat-data">
            <span className="stat-number">
              {loading ? "..." : String(pendingCertsCount).padStart(2, "0")}
            </span>
            <span className="stat-label">Pending Certificates</span>
            <span className="stat-subtext">Awaiting eligibility</span>
          </div>
        </div>

        {/* Card 4: Total Downloads */}
        <div className="stat-item-card">
          <div className="stat-icon-wrapper stat-icon-downloads">
            <Download size={24} />
          </div>
          <div className="stat-data">
            <span className="stat-number">
              {String(downloadsCount).padStart(2, "0")}
            </span>
            <span className="stat-label">Total Downloads</span>
            <span className="stat-subtext">All time downloads</span>
          </div>
        </div>
      </div>

      {/* ================= SECTION 3: ELIGIBILITY TRACKER ================= */}
      <div className="eligibility-card">
        <div className="eligibility-header">
          <div className="eligibility-title-group">
            <div className="eligibility-title-icon">
              <TrendingUp size={20} />
            </div>
            <div>
              <h3 className="eligibility-title">Certificate Eligibility Progress</h3>
              <p className="eligibility-subtitle">Complete all requirements to unlock your certificates</p>
            </div>
          </div>
          <div className="overall-progress-badge">
            <span className="overall-progress-label">Overall Progress</span>
            <span className="overall-progress-val">
              {loading ? "0%" : `${overallProgress}%`}
            </span>
          </div>
        </div>

        <div className="requirements-grid">
          {/* Requirement 1: Attendance */}
          <div className="requirement-card">
            <div className="req-header">
              <div className="req-title-wrapper">
                <div className="req-icon req-icon-attendance">
                  <CheckCircle size={16} />
                </div>
                <span className="req-title">Attendance Requirement</span>
              </div>
              <span className={`req-status-badge ${attendancePct >= 75 && totalCertsCount > 0 ? "badge-completed" : "badge-in-progress"}`}>
                {attendancePct >= 75 && totalCertsCount > 0 ? "Completed" : "In Progress"}
              </span>
            </div>
            <span className="req-value-text">
              {loading ? "0% overall attendance" : `${attendancePct}% overall attendance`}
            </span>
            <div className="req-progress-bg">
              <div
                className="req-progress-bar bar-attendance"
                style={{ width: `${attendancePct}%` }}
              ></div>
            </div>
          </div>

          {/* Requirement 2: Feedback */}
          <div className="requirement-card">
            <div className="req-header">
              <div className="req-title-wrapper">
                <div className="req-icon req-icon-feedback">
                  <CheckCircle size={16} />
                </div>
                <span className="req-title">Feedback Requirement</span>
              </div>
              <span className={`req-status-badge ${feedbackPct === 100 && totalCertsCount > 0 ? "badge-completed" : "badge-in-progress"}`}>
                {feedbackPct === 100 && totalCertsCount > 0 ? "Completed" : "In Progress"}
              </span>
            </div>
            <span className="req-value-text">
              {loading ? "Feedback submitted" : `${feedbackSubmitted} of ${totalCertsCount} feedbacks submitted`}
            </span>
            <div className="req-progress-bg">
              <div
                className="req-progress-bar bar-feedback"
                style={{ width: `${feedbackPct}%` }}
              ></div>
            </div>
          </div>

          {/* Requirement 3: Event Completion */}
          <div className="requirement-card">
            <div className="req-header">
              <div className="req-title-wrapper">
                <div className="req-icon req-icon-completion">
                  <CheckCircle size={16} />
                </div>
                <span className="req-title">Event Completion</span>
              </div>
              <span className={`req-status-badge ${completionPct === 100 && totalCertsCount > 0 ? "badge-completed" : "badge-in-progress"}`}>
                {completionPct === 100 && totalCertsCount > 0 ? "Completed" : "In Progress"}
              </span>
            </div>
            <span className="req-value-text">
              {loading ? "Complete remaining activities" : `${generatedCertsCount} of ${totalCertsCount} events completed`}
            </span>
            <div className="req-progress-bg">
              <div
                className="req-progress-bar bar-completion"
                style={{ width: `${completionPct}%` }}
              ></div>
            </div>
          </div>
        </div>

        <div className="eligibility-info-banner">
          <Info size={16} />
          <span>Eligibility is evaluated for each event. Meet all criteria to generate your certificate.</span>
        </div>
      </div>

      {/* ================= SPLIT LAYOUT (GALLERY & QUICK INSIGHTS) ================= */}
      <div className="dashboard-split">
        
        {/* ================= SECTION 4: CERTIFICATE GALLERY ================= */}
        <div className="gallery-section-card">
          <div className="gallery-header">
            <div className="gallery-title-wrapper">
              <div className="gallery-title-icon">
                <Award size={20} />
              </div>
              <div>
                <h3 className="gallery-title">Your Certificates</h3>
                <p className="gallery-sub">View, preview and download your earned certificates</p>
              </div>
            </div>
            <div className="gallery-filters">
              <select
                className="filter-select"
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
              >
                <option value="ALL">All Certificates</option>
                <option value={CERTIFICATE_STATUS.AVAILABLE}>Generated</option>
                <option value={CERTIFICATE_STATUS.PENDING}>Pending</option>
                <option value={CERTIFICATE_STATUS.NOT_ELIGIBLE}>Not Eligible</option>
              </select>
            </div>
          </div>

          {/* DOWNLOAD MESSAGE BANNER */}
          {downloadMsg && (
            <div style={{ marginBottom: "16px" }}>
              <div className="toast-msg-card">
                <CheckCircle size={16} />
                <span>{downloadMsg}</span>
              </div>
            </div>
          )}

          {/* LOADING STATE */}
          {loading && (
            <div style={{ display: "flex", flex: 1, alignItems: "center", justifyContent: "center", minHeight: "200px" }}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "10px" }}>
                <Clock size={28} className="stat-icon-pending" style={{ animation: "spin 2s linear infinite" }} />
                <span style={{ fontSize: "14px", fontWeight: "600", color: "#64748b" }}>Loading certificates...</span>
              </div>
            </div>
          )}

          {/* EMPTY STATE */}
          {!loading && filteredCertificates.length === 0 && (
            <div className="empty-vault-card">
              <div className="empty-vault-icon-container">
                <Lock size={28} />
              </div>
              <h4 className="empty-vault-title">Your Achievement Vault is Empty</h4>
              <p className="empty-vault-desc">
                {filterType === "ALL"
                  ? "You haven't earned any certificates yet. Participate in events, maintain attendance, and complete feedback to unlock your achievements."
                  : `No certificates found matching the "${filterType.replace("_", " ")}" filter status.`}
              </p>
              {filterType === "ALL" && (
                <Link to="/student/events" className="empty-cta-btn">
                  <Button style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
                    <Compass size={16} />
                    Explore Upcoming Events
                    <ArrowRight size={16} />
                  </Button>
                </Link>
              )}
            </div>
          )}

          {/* CERTIFICATES LIST */}
          {!loading && filteredCertificates.length > 0 && (
            <div className="cert-responsive-grid">
              {filteredCertificates.map((cert) => {
                const cardClass = 
                  cert.status === CERTIFICATE_STATUS.AVAILABLE
                    ? "available"
                    : cert.status === CERTIFICATE_STATUS.PENDING
                    ? "pending"
                    : "not-eligible";

                return (
                  <div key={cert.event_id} className={`cert-item-card ${cardClass}`}>
                    <div className="cert-card-header">
                      <div className="cert-type-text">
                        <Award size={10} /> 
                        {cert.status === CERTIFICATE_STATUS.AVAILABLE 
                          ? "Achievement Certificate" 
                          : "Participation Certificate"}
                      </div>
                      <h4 className="cert-card-title">
                        {cert.certificate_number ? "Certificate of Achievement" : "Certificate of Completion"}
                      </h4>
                      <div className="cert-card-event">{cert.event_name}</div>
                      <div className="cert-card-meta">
                        <Clock size={12} />
                        <span>Event: {cert.start_date} to {cert.end_date}</span>
                      </div>
                    </div>

                    <div className="cert-card-status-row">
                      {/* AVAILABLE */}
                      {cert.status === CERTIFICATE_STATUS.AVAILABLE && (
                        <div className="cert-status-pill pill-available">
                          <CheckCircle size={12} /> Generated & Finalized
                        </div>
                      )}

                      {/* PENDING */}
                      {cert.status === CERTIFICATE_STATUS.PENDING && (
                        <>
                          <div className="cert-status-pill pill-pending">
                            <Clock size={12} /> Awaiting Generation
                          </div>
                          <div className="cert-reason-text">Pending approval/generation.</div>
                        </>
                      )}

                      {/* NOT ELIGIBLE */}
                      {cert.status === CERTIFICATE_STATUS.NOT_ELIGIBLE && (
                        <>
                          <div className="cert-status-pill pill-not-eligible">
                            <AlertTriangle size={12} /> Not Eligible
                          </div>
                          <div className="cert-reason-text">
                            {cert.reason || "Eligibility criteria not met"}
                          </div>
                        </>
                      )}
                    </div>

                    <div className="cert-actions">
                      <button
                        className="btn-preview"
                        onClick={() => setSelectedCert(cert)}
                      >
                        <Eye size={14} /> Details
                      </button>

                      {cert.status === CERTIFICATE_STATUS.AVAILABLE && (
                        <button
                          className="btn-download"
                          onClick={() => handleDownload(cert)}
                        >
                          <Download size={14} /> Download
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* ================= QUICK INSIGHTS CARD ================= */}
        <div className="insights-card">
          <div className="insights-title-group">
            <div className="insight-icon-container">
              <Info size={16} />
            </div>
            <h4 className="insights-title">Quick Insights</h4>
          </div>

          <div className="insights-list">
            {/* Item 1 */}
            <div className="insight-item">
              <div className="insight-icon-container">
                <Compass size={16} />
              </div>
              <div className="insight-content">
                <span className="insight-heading">Attend Events</span>
                <span className="insight-desc">Maintain minimum 75% attendance in approved events.</span>
              </div>
            </div>

            {/* Item 2 */}
            <div className="insight-item">
              <div className="insight-icon-container">
                <FileCheck size={16} />
              </div>
              <div className="insight-content">
                <span className="insight-heading">Submit Feedback</span>
                <span className="insight-desc">Provide feedback for the event you participated in.</span>
              </div>
            </div>

            {/* Item 3 */}
            <div className="insight-item">
              <div className="insight-icon-container">
                <Award size={16} />
              </div>
              <div className="insight-content">
                <span className="insight-heading">Earn Certificates</span>
                <span className="insight-desc">Certificates will be generated automatically once eligible.</span>
              </div>
            </div>

            {/* Item 4 */}
            <div className="insight-item">
              <div className="insight-icon-container">
                <Download size={16} />
              </div>
              <div className="insight-content">
                <span className="insight-heading">Download & Share</span>
                <span className="insight-desc">Download your certificate and share your achievements.</span>
              </div>
            </div>
          </div>

          <div className="insights-quote-block">
            "Every certificate is a step towards your innovation journey."
          </div>
        </div>
      </div>

      {/* ================= SECTION 6: COMPLIANCE NOTICE (ACCORDION) ================= */}
      <div className="compliance-accordion-card">
        <button
          className="accordion-header-btn"
          onClick={() => setIsComplianceOpen((prev) => !prev)}
        >
          <div className="accordion-title-group">
            <div className="accordion-title-icon">
              <Info size={16} />
            </div>
            <span className="accordion-title-text">Compliance Notice & Policy Guidelines</span>
          </div>
          <div className={`accordion-chevron ${isComplianceOpen ? "expanded" : ""}`}>
            <ChevronDown size={18} />
          </div>
        </button>
        {isComplianceOpen && (
          <div className="accordion-content">
            <ul className="accordion-list">
              <li>Certificates are generated automatically by the system.</li>
              <li>
                Eligibility is strictly based on approved registration, attendance
                submission, and mandatory feedback.
              </li>
              <li>
                No manual requests, edits, or overrides are permitted at any stage.
              </li>
              <li>All certificate access and downloads are audit-logged.</li>
            </ul>
          </div>
        )}
      </div>

      {/* ================= DETAIL MODAL ================= */}
      {selectedCert && (
        <div className="modal-overlay">
          <div className="modal-content-card">
            <div className="modal-header">
              <h3 className="modal-title-text">Certificate Details</h3>
              <button
                style={{ background: "none", border: "none", color: "#ffffff", cursor: "pointer", fontSize: "18px" }}
                onClick={() => setSelectedCert(null)}
              >
                &times;
              </button>
            </div>
            <div className="modal-body">
              <div className="modal-meta-table">
                <div className="modal-meta-row">
                  <span className="modal-meta-label">Event Name</span>
                  <span className="modal-meta-value">{selectedCert.event_name}</span>
                </div>
                <div className="modal-meta-row">
                  <span className="modal-meta-label">Institution</span>
                  <span className="modal-meta-value">{selectedCert.institution_name || "AICTE IDEA Lab"}</span>
                </div>
                <div className="modal-meta-row">
                  <span className="modal-meta-label">Event Dates</span>
                  <span className="modal-meta-value">{`${selectedCert.start_date} to ${selectedCert.end_date}`}</span>
                </div>
                <div className="modal-meta-row">
                  <span className="modal-meta-label">Certificate No</span>
                  <span className="modal-meta-value">{selectedCert.certificate_number || "---"}</span>
                </div>
                <div className="modal-meta-row">
                  <span className="modal-meta-label">Status</span>
                  <span className="modal-meta-value" style={{ color: selectedCert.status === CERTIFICATE_STATUS.AVAILABLE ? "#10b981" : "#f59e0b" }}>
                    {selectedCert.status === CERTIFICATE_STATUS.AVAILABLE 
                      ? "Generated & Finalized" 
                      : selectedCert.status === CERTIFICATE_STATUS.PENDING 
                      ? "Awaiting Generation" 
                      : "Not Eligible"}
                  </span>
                </div>
              </div>
              <div className="modal-footer">
                <Button className="modal-close-btn" onClick={() => setSelectedCert(null)}>
                  Close
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Certificates;