import { useState, useEffect, useRef } from "react";
import {
  FolderCheck,
  Award,
  Search,
  Filter,
  Download,
  Eye,
  PlusCircle,
  CheckCircle2,
  Clock,
  Printer,
  X,
  FileCheck,
  Building2,
  Calendar,
  Sparkles,
  QrCode,
  ShieldCheck,
  Layers,
  Users,
  Trash2,
  RotateCcw,
  Loader2
} from "lucide-react";
import Card from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import PageHeader from "../../components/ui/PageHeader";
import { captureCertificateJpeg } from "../../utils/internshipCertificateUtils";
import { downloadGeneralCertificatesZip, waitForRender } from "../../utils/bulkZipDownload";

// Legacy seeded dummy record identifiers to purge automatically from existing browser caches
const LEGACY_DUMMY_CODES = new Set([
  "il-agro-772",
  "il-med-419",
  "il-bio-105",
  "il-ai-883",
  "il-aero-214",
]);

const LEGACY_DUMMY_IDS = new Set([
  "prj-2026-001",
  "prj-2026-002",
  "prj-2026-003",
  "prj-2026-004",
  "prj-2026-005",
]);

// Helper to remove legacy dummy rows and filter out duplicate records by projectCode, id, or projectTitle
const sanitizeProjectRecords = (records) => {
  const seenCodes = new Set();
  const seenIds = new Set();
  const seenTitles = new Set();
  return (Array.isArray(records) ? records : []).filter((item) => {
    if (!item || typeof item !== "object") return false;
    const codeKey = (item.projectCode || "").trim().toLowerCase();
    const idKey = (item.id || "").trim().toLowerCase();
    const titleKey = (item.projectTitle || "").trim().toLowerCase();
    if (LEGACY_DUMMY_CODES.has(codeKey) || LEGACY_DUMMY_IDS.has(idKey)) return false;
    if (codeKey && seenCodes.has(codeKey)) return false;
    if (idKey && seenIds.has(idKey)) return false;
    if (titleKey && seenTitles.has(titleKey)) return false;
    if (codeKey) seenCodes.add(codeKey);
    if (idKey) seenIds.add(idKey);
    if (titleKey) seenTitles.add(titleKey);
    return true;
  });
};

export default function AdminProjectCompletionCertificate() {
  const [projects, setProjects] = useState(() => {
    try {
      const saved = localStorage.getItem("aicte_project_certificates");
      if (saved) {
        const parsed = JSON.parse(saved);
        return sanitizeProjectRecords(parsed);
      }
    } catch (e) {
      console.warn("Could not load from localStorage:", e);
    }
    return [];
  });

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [labFilter, setLabFilter] = useState("ALL");
  const [previewCert, setPreviewCert] = useState(null);
  const [showIssueModal, setShowIssueModal] = useState(false);
  const [isDownloadingAll, setIsDownloadingAll] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState("");
  const [zipCaptureRecord, setZipCaptureRecord] = useState(null);
  const zipCaptureRef = useRef(null);

  // New Project Certificate Form State
  const [newCert, setNewCert] = useState({
    projectTitle: "",
    projectCode: "",
    teamLead: "",
    teamMembers: "",
    labFacility: "Robotics & Automation Lab",
    guide: "Dr. S. Rajamanickam",
    completionDate: "",
    prototypeStatus: "Operational Prototype",
  });

  useEffect(() => {
    const unique = sanitizeProjectRecords(projects);
    localStorage.setItem("aicte_project_certificates", JSON.stringify(unique));
  }, [projects]);

  const filteredProjects = projects.filter((item) => {
    const matchesSearch =
      item.projectTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.teamLead.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.labFacility.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.certificateNumber && item.certificateNumber.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStatus =
      statusFilter === "ALL" ? true : item.status === statusFilter;

    const matchesLab =
      labFilter === "ALL" ? true : item.labFacility === labFilter;

    return matchesSearch && matchesStatus && matchesLab;
  });

  const stats = {
    total: projects.length,
    issued: projects.filter((p) => p.status === "Issued").length,
    pending: projects.filter((p) => p.status === "Pending Verification").length,
    labs: [...new Set(projects.map((p) => p.labFacility))].length,
  };

  const handleIssueCertificate = (id) => {
    setProjects((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const certNum = `IL-PRJ-2026-${Math.floor(1000 + Math.random() * 9000)}`;
          const today = new Date().toISOString().split("T")[0];
          return {
            ...item,
            status: "Issued",
            certificateNumber: certNum,
            issueDate: today,
          };
        }
        return item;
      })
    );
  };

  const handleDeleteRecord = (id) => {
    if (window.confirm("Are you sure you want to remove this project completion record?")) {
      setProjects((prev) => prev.filter((item) => item.id !== id));
    }
  };

  const handleCleanDuplicates = () => {
    const cleaned = sanitizeProjectRecords(projects);
    const removedCount = projects.length - cleaned.length;
    setProjects(cleaned);
    localStorage.setItem("aicte_project_certificates", JSON.stringify(cleaned));
    if (removedCount > 0) {
      alert(`Removed ${removedCount} duplicate/dummy record(s).`);
    } else {
      alert("No duplicate or dummy records found.");
    }
  };

  // Download all issued project completion certificates (PDFs + Excel .xlsx) as a single ZIP
  const handleDownloadAllZip = async () => {
    const targets = projects.filter((p) => p.status === "Issued");
    if (targets.length === 0) {
      alert("No issued project completion certificates available to download.");
      return;
    }

    setIsDownloadingAll(true);
    setDownloadProgress(`Preparing 0 / ${targets.length}...`);
    try {
      const payloadItems = [];
      for (let i = 0; i < targets.length; i += 1) {
        const rec = targets[i];
        setDownloadProgress(`Preparing ${i + 1} / ${targets.length}...`);
        setZipCaptureRecord(rec);
        await waitForRender(160);

        let imageBase64 = "";
        if (zipCaptureRef.current) {
          imageBase64 = await captureCertificateJpeg(zipCaptureRef.current, {
            quality: 0.9,
            pixelRatio: 1.8,
          });
        }

        payloadItems.push({
          certificate_number: rec.certificateNumber,
          student_name: rec.teamLead,
          team_lead: rec.teamLead,
          team_members: rec.teamMembers || "",
          project_code: rec.projectCode || "",
          project_title: rec.projectTitle || "",
          lab_facility: rec.labFacility || "",
          guide: rec.guide || "",
          prototype_status: rec.prototypeStatus || "",
          completion_date: rec.completionDate || "",
          issue_date: rec.issueDate || "",
          status: rec.status || "Issued",
          image_base64: imageBase64,
        });
      }

      setZipCaptureRecord(null);
      setDownloadProgress("Building ZIP...");
      await downloadGeneralCertificatesZip({
        section: "project-completion",
        items: payloadItems,
      });
    } catch (err) {
      console.error("Project completion bulk ZIP error:", err);
      alert("Failed to download ZIP: " + (err.message || "Unknown error"));
    } finally {
      setZipCaptureRecord(null);
      setIsDownloadingAll(false);
      setDownloadProgress("");
    }
  };

  // Reusable official certificate canvas used for both preview modal and ZIP PDF capture
  const renderCertificateCanvas = (record, refProp = null) => (
    <div
      ref={refProp}
      style={{
        background: "linear-gradient(135deg, #ffffff 0%, #fafafa 100%)",
        border: "8px double #1e3a8a",
        borderRadius: "12px",
        padding: "40px 48px",
        position: "relative",
        textAlign: "center",
        boxShadow: "inset 0 0 40px rgba(30, 58, 138, 0.05)",
      }}
    >
      {/* Header Logos */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "2px solid #e2e8f0", paddingBottom: "20px", marginBottom: "28px" }}>
        <div style={{ textAlign: "left" }}>
          <div style={{ fontSize: "18px", fontWeight: "900", color: "#d97706", letterSpacing: "1px" }}>AICTE</div>
          <div style={{ fontSize: "11px", fontWeight: "600", color: "#64748b" }}>Govt. of India</div>
        </div>
        <div>
          <div style={{ fontSize: "22px", fontWeight: "900", color: "#1e3a8a", letterSpacing: "1px" }}>AICTE IDEA LAB</div>
          <div style={{ fontSize: "12px", color: "#64748b", fontWeight: "600" }}>Innovation, Design, Entrepreneurship and Acceleration</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: "16px", fontWeight: "800", color: "#2563eb" }}>VEL TECH</div>
          <div style={{ fontSize: "11px", fontWeight: "600", color: "#64748b" }}>Campus Hub</div>
        </div>
      </div>

      {/* Certificate Title */}
      <div style={{ marginBottom: "24px" }}>
        <span
          style={{
            display: "inline-block",
            padding: "4px 16px",
            background: "rgba(37, 99, 235, 0.1)",
            color: "#1d4ed8",
            borderRadius: "20px",
            fontSize: "12px",
            fontWeight: "800",
            letterSpacing: "1.5px",
            textTransform: "uppercase",
            marginBottom: "8px",
          }}
        >
          Certificate of Project Completion
        </span>
        <h1 style={{ fontSize: "28px", fontWeight: "800", color: "#0f172a", margin: "6px 0", fontFamily: "serif" }}>
          Excellence in Product Prototyping
        </h1>
        <p style={{ fontSize: "13px", color: "#64748b", fontStyle: "italic", margin: 0 }}>
          This credential is proud to certify the successful design, prototyping, and completion of the technical project
        </p>
      </div>

      {/* Project Highlight */}
      <div style={{ margin: "20px 0" }}>
        <div
          style={{
            fontSize: "22px",
            fontWeight: "800",
            color: "#1e3a8a",
            borderBottom: "2px solid #cbd5e1",
            display: "inline-block",
            paddingBottom: "6px",
            maxWidth: "700px",
          }}
        >
          &ldquo;{record.projectTitle}&rdquo;
        </div>
        <div style={{ fontSize: "13.5px", color: "#475569", marginTop: "12px" }}>
          Project Code: <strong style={{ color: "#0f172a" }}>{record.projectCode}</strong> | Facility: <strong style={{ color: "#0f172a" }}>{record.labFacility}</strong>
        </div>
      </div>

      {/* Team Details & Description */}
      <p style={{ fontSize: "14.5px", lineHeight: "1.7", color: "#334155", maxWidth: "680px", margin: "0 auto 32px auto" }}>
        Successfully developed by Team Lead <strong style={{ color: "#1e3a8a" }}>{record.teamLead}</strong> and team members{" "}
        <em>{record.teamMembers}</em> under the technical mentorship of{" "}
        <strong style={{ color: "#0f172a" }}>{record.guide}</strong>. The prototype was validated as an{" "}
        <strong style={{ color: "#059669" }}>{record.prototypeStatus}</strong> on{" "}
        <strong>{record.completionDate}</strong>.
      </p>

      {/* Bottom Signatures */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginTop: "40px", paddingTop: "20px", borderTop: "1px dashed #cbd5e1" }}>
        <div style={{ textAlign: "center", width: "160px" }}>
          <div style={{ borderBottom: "1px solid #0f172a", width: "120px", margin: "0 auto 6px auto", fontStyle: "italic", color: "#2563eb", fontWeight: "700" }}>
            S. Rajamanickam
          </div>
          <div style={{ fontSize: "12px", fontWeight: "700", color: "#0f172a" }}>Lab Coordinator</div>
          <div style={{ fontSize: "10.5px", color: "#64748b" }}>AICTE IDEA Lab</div>
        </div>

        <div style={{ textAlign: "center" }}>
          <div style={{ padding: "6px", background: "#f8fafc", borderRadius: "8px", border: "1px solid #e2e8f0", display: "inline-block" }}>
            <QrCode size={48} color="#0f172a" />
          </div>
          <div style={{ fontSize: "11px", fontFamily: "monospace", color: "#64748b", marginTop: "4px" }}>
            {record.certificateNumber}
          </div>
        </div>

        <div style={{ textAlign: "center", width: "160px" }}>
          <div style={{ borderBottom: "1px solid #0f172a", width: "120px", margin: "0 auto 6px auto", fontStyle: "italic", color: "#2563eb", fontWeight: "700" }}>
            Tech Guru
          </div>
          <div style={{ fontSize: "12px", fontWeight: "700", color: "#0f172a" }}>Tech Guru / Dean R&D</div>
          <div style={{ fontSize: "10.5px", color: "#64748b" }}>AICTE IDEA Lab Hub</div>
        </div>
      </div>
    </div>
  );

  const handleCreateSubmit = (e) => {
    e.preventDefault();
    if (!newCert.projectTitle || !newCert.teamLead || !newCert.completionDate) {
      alert("Please fill in all required fields.");
      return;
    }

    const code = newCert.projectCode || `IL-PRJ-${Math.floor(100 + Math.random() * 900)}`;

    // Check duplicate title or code
    const isDup = projects.some(
      (item) =>
        item.projectTitle.trim().toLowerCase() === newCert.projectTitle.trim().toLowerCase() ||
        item.projectCode.trim().toLowerCase() === code.trim().toLowerCase()
    );

    if (isDup) {
      alert("A project with this title or project code already exists.");
      return;
    }

    const newItem = {
      id: `PRJ-${Date.now()}`,
      projectCode: code,
      ...newCert,
      certificateNumber: `IL-PRJ-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      status: "Issued",
      issueDate: new Date().toISOString().split("T")[0],
    };

    setProjects([newItem, ...projects]);
    setShowIssueModal(false);
    setNewCert({
      projectTitle: "",
      projectCode: "",
      teamLead: "",
      teamMembers: "",
      labFacility: "Robotics & Automation Lab",
      guide: "Dr. S. Rajamanickam",
      completionDate: "",
      prototypeStatus: "Operational Prototype",
    });
  };

  return (
    <div style={{ paddingBottom: "40px" }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "16px", marginBottom: "24px" }}>
        <PageHeader
          title="General Certificates — Project Completion"
          subtitle="Validate, issue, and archive official project completion certificates for innovative prototypes developed at AICTE IDEA Lab."
        />
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <button
            type="button"
            disabled={isDownloadingAll || stats.issued === 0}
            onClick={handleDownloadAllZip}
            title="Download all issued project completion certificates (PDFs) + details (Excel .xlsx) as ZIP"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              padding: "10px 14px",
              background: isDownloadingAll || stats.issued === 0 ? "#94a3b8" : "linear-gradient(135deg, #059669 0%, #047857 100%)",
              color: "#ffffff",
              border: "none",
              borderRadius: "10px",
              fontSize: "13px",
              fontWeight: "700",
              cursor: isDownloadingAll || stats.issued === 0 ? "not-allowed" : "pointer",
              boxShadow: "0 2px 8px rgba(5, 150, 105, 0.25)",
            }}
          >
            {isDownloadingAll ? <Loader2 size={15} className="animate-spin" /> : <Download size={15} />}
            {isDownloadingAll ? downloadProgress || "Building ZIP..." : `Download All (${stats.issued})`}
          </button>
          <button
            onClick={handleCleanDuplicates}
            title="Remove any duplicate records"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              padding: "10px 14px",
              background: "#ffffff",
              color: "#475569",
              border: "1px solid #cbd5e1",
              borderRadius: "10px",
              fontSize: "13px",
              fontWeight: "600",
              cursor: "pointer",
            }}
          >
            <RotateCcw size={15} />
            Clean Duplicates
          </button>
          <Button
            variant="primary"
            onClick={() => setShowIssueModal(true)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              padding: "10px 18px",
              background: "linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)",
              color: "#fff",
              borderRadius: "10px",
              fontWeight: "600",
              boxShadow: "0 4px 14px rgba(37, 99, 235, 0.3)",
            }}
          >
            <PlusCircle size={18} />
            Issue Project Certificate
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "16px",
          marginBottom: "24px",
        }}
      >
        <div style={{ background: "#ffffff", padding: "20px", borderRadius: "14px", border: "1px solid #e2e8f0", boxShadow: "0 4px 12px rgba(15, 23, 42, 0.03)" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "10px" }}>
            <span style={{ fontSize: "13px", fontWeight: "600", color: "#64748b" }}>Unique Projects</span>
            <div style={{ width: "36px", height: "36px", borderRadius: "8px", background: "rgba(37, 99, 235, 0.1)", display: "flex", alignItems: "center", justifyContent: "center", color: "#2563eb" }}>
              <FolderCheck size={20} />
            </div>
          </div>
          <div style={{ fontSize: "28px", fontWeight: "800", color: "#0f172a" }}>{stats.total}</div>
          <span style={{ fontSize: "12px", color: "#10b981", fontWeight: "500" }}>Distinct prototypes at IDEA Lab</span>
        </div>

        <div style={{ background: "#ffffff", padding: "20px", borderRadius: "14px", border: "1px solid #e2e8f0", boxShadow: "0 4px 12px rgba(15, 23, 42, 0.03)" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "10px" }}>
            <span style={{ fontSize: "13px", fontWeight: "600", color: "#64748b" }}>Certificates Issued</span>
            <div style={{ width: "36px", height: "36px", borderRadius: "8px", background: "rgba(16, 185, 129, 0.1)", display: "flex", alignItems: "center", justifyContent: "center", color: "#10b981" }}>
              <CheckCircle2 size={20} />
            </div>
          </div>
          <div style={{ fontSize: "28px", fontWeight: "800", color: "#0f172a" }}>{stats.issued}</div>
          <span style={{ fontSize: "12px", color: "#64748b" }}>Issued to project leads & teams</span>
        </div>

        <div style={{ background: "#ffffff", padding: "20px", borderRadius: "14px", border: "1px solid #e2e8f0", boxShadow: "0 4px 12px rgba(15, 23, 42, 0.03)" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "10px" }}>
            <span style={{ fontSize: "13px", fontWeight: "600", color: "#64748b" }}>Pending Verification</span>
            <div style={{ width: "36px", height: "36px", borderRadius: "8px", background: "rgba(245, 158, 11, 0.1)", display: "flex", alignItems: "center", justifyContent: "center", color: "#f59e0b" }}>
              <Clock size={20} />
            </div>
          </div>
          <div style={{ fontSize: "28px", fontWeight: "800", color: "#0f172a" }}>{stats.pending}</div>
          <span style={{ fontSize: "12px", color: "#f59e0b" }}>Reviewing evaluation & outcomes</span>
        </div>

        <div style={{ background: "#ffffff", padding: "20px", borderRadius: "14px", border: "1px solid #e2e8f0", boxShadow: "0 4px 12px rgba(15, 23, 42, 0.03)" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "10px" }}>
            <span style={{ fontSize: "13px", fontWeight: "600", color: "#64748b" }}>Distinct Facilities</span>
            <div style={{ width: "36px", height: "36px", borderRadius: "8px", background: "rgba(168, 85, 247, 0.1)", display: "flex", alignItems: "center", justifyContent: "center", color: "#a855f7" }}>
              <Layers size={20} />
            </div>
          </div>
          <div style={{ fontSize: "28px", fontWeight: "800", color: "#0f172a" }}>{stats.labs}</div>
          <span style={{ fontSize: "12px", color: "#64748b" }}>Distinct research & testing facilities</span>
        </div>
      </div>

      {/* Filters Toolbar */}
      <Card style={{ marginBottom: "20px", padding: "16px 20px" }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "14px", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", gap: "10px", flex: "1", minWidth: "260px" }}>
            <div style={{ position: "relative", width: "100%", maxWidth: "380px" }}>
              <Search size={18} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "#94a3b8" }} />
              <input
                type="text"
                placeholder="Search by project title, team lead, or certificate ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  width: "100%",
                  padding: "9px 12px 9px 38px",
                  borderRadius: "8px",
                  border: "1px solid #cbd5e1",
                  fontSize: "13.5px",
                  outline: "none",
                }}
              />
            </div>

            <select
              value={labFilter}
              onChange={(e) => setLabFilter(e.target.value)}
              style={{
                padding: "9px 12px",
                borderRadius: "8px",
                border: "1px solid #cbd5e1",
                fontSize: "13px",
                color: "#334155",
                background: "#ffffff",
              }}
            >
              <option value="ALL">All Lab Facilities</option>
              <option value="Robotics & Automation Lab">Robotics & Automation Lab</option>
              <option value="Embedded & Sensor Systems Lab">Embedded & Sensor Systems Lab</option>
              <option value="3D Printing & Additive Mfg">3D Printing & Additive Mfg</option>
              <option value="AI & Digital Twin Lab">AI & Digital Twin Lab</option>
              <option value="Aerospace & Drone Testing Facility">Aerospace & Drone Testing Facility</option>
            </select>
          </div>

          <div style={{ display: "flex", gap: "8px" }}>
            {["ALL", "Issued", "Pending Verification"].map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                style={{
                  padding: "6px 14px",
                  borderRadius: "6px",
                  border: "1px solid",
                  borderColor: statusFilter === status ? "#2563eb" : "#e2e8f0",
                  backgroundColor: statusFilter === status ? "#2563eb" : "#f8fafc",
                  color: statusFilter === status ? "#ffffff" : "#475569",
                  fontSize: "12.5px",
                  fontWeight: "600",
                  cursor: "pointer",
                  transition: "all 0.2s ease",
                }}
              >
                {status}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Projects Table */}
      <div style={{ background: "#ffffff", borderRadius: "14px", border: "1px solid #e2e8f0", overflow: "hidden", boxShadow: "0 4px 16px rgba(15, 23, 42, 0.04)" }}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: "13.5px" }}>
            <thead>
              <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0", color: "#475569", fontWeight: "600" }}>
                <th style={{ padding: "14px 18px" }}>Project Details</th>
                <th style={{ padding: "14px 18px" }}>Team & Guide</th>
                <th style={{ padding: "14px 18px" }}>Lab & Prototype</th>
                <th style={{ padding: "14px 18px" }}>Certificate No.</th>
                <th style={{ padding: "14px 18px" }}>Status</th>
                <th style={{ padding: "14px 18px", textAlign: "center" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredProjects.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ padding: "32px", textAlign: "center", color: "#64748b" }}>
                    {projects.length === 0
                      ? 'No project completion certificates yet. Click "Issue Project Certificate" to add one.'
                      : "No project completion records found matching your query."}
                  </td>
                </tr>
              ) : (
                filteredProjects.map((record) => (
                  <tr
                    key={record.id}
                    style={{
                      borderBottom: "1px solid #f1f5f9",
                      transition: "background 0.15s ease",
                    }}
                  >
                    <td style={{ padding: "14px 18px", maxWidth: "300px" }}>
                      <div style={{ fontWeight: "700", color: "#0f172a", marginBottom: "4px" }}>{record.projectTitle}</div>
                      <span style={{ fontSize: "11px", fontWeight: "600", background: "#f1f5f9", color: "#475569", padding: "2px 8px", borderRadius: "4px" }}>
                        {record.projectCode}
                      </span>
                    </td>

                    <td style={{ padding: "14px 18px" }}>
                      <div style={{ fontWeight: "600", color: "#1e293b" }}>Lead: {record.teamLead}</div>
                      <div style={{ fontSize: "12px", color: "#64748b" }}>Members: {record.teamMembers}</div>
                      <div style={{ fontSize: "11.5px", color: "#2563eb", marginTop: "2px" }}>Guide: {record.guide}</div>
                    </td>

                    <td style={{ padding: "14px 18px" }}>
                      <div style={{ fontWeight: "600", color: "#334155" }}>{record.labFacility}</div>
                      <div style={{ fontSize: "12px", color: "#059669" }}>{record.prototypeStatus}</div>
                      <div style={{ fontSize: "11px", color: "#64748b" }}>Completed: {record.completionDate}</div>
                    </td>

                    <td style={{ padding: "14px 18px" }}>
                      {record.certificateNumber ? (
                        <span style={{ fontFamily: "monospace", fontWeight: "600", color: "#2563eb", background: "#eff6ff", padding: "4px 8px", borderRadius: "6px" }}>
                          {record.certificateNumber}
                        </span>
                      ) : (
                        <span style={{ color: "#94a3b8", fontSize: "12px" }}>— Unassigned —</span>
                      )}
                    </td>

                    <td style={{ padding: "14px 18px" }}>
                      <span
                        style={{
                          display: "inline-block",
                          padding: "4px 10px",
                          borderRadius: "12px",
                          fontSize: "12px",
                          fontWeight: "600",
                          background: record.status === "Issued" ? "#ecfdf5" : "#fffbeb",
                          color: record.status === "Issued" ? "#059669" : "#d97706",
                        }}
                      >
                        {record.status}
                      </span>
                    </td>

                    <td style={{ padding: "14px 18px", textAlign: "center" }}>
                      <div style={{ display: "flex", gap: "8px", justifyContent: "center" }}>
                        {record.status === "Issued" ? (
                          <button
                            onClick={() => setPreviewCert(record)}
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "4px",
                              padding: "6px 12px",
                              borderRadius: "6px",
                              border: "1px solid #cbd5e1",
                              background: "#ffffff",
                              color: "#2563eb",
                              fontSize: "12.5px",
                              fontWeight: "600",
                              cursor: "pointer",
                            }}
                          >
                            <Eye size={14} />
                            Preview
                          </button>
                        ) : (
                          <button
                            onClick={() => handleIssueCertificate(record.id)}
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "4px",
                              padding: "6px 12px",
                              borderRadius: "6px",
                              border: "none",
                              background: "#10b981",
                              color: "#ffffff",
                              fontSize: "12.5px",
                              fontWeight: "600",
                              cursor: "pointer",
                            }}
                          >
                            <CheckCircle2 size={14} />
                            Issue Now
                          </button>
                        )}
                        <button
                          onClick={() => handleDeleteRecord(record.id)}
                          title="Remove record"
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            padding: "6px 8px",
                            borderRadius: "6px",
                            border: "1px solid #fecaca",
                            background: "#fff5f5",
                            color: "#ef4444",
                            cursor: "pointer",
                          }}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ================= ISSUE PROJECT CERTIFICATE MODAL ================= */}
      {showIssueModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.5)",
            backdropFilter: "blur(4px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
            padding: "20px",
          }}
        >
          <div
            style={{
              background: "#ffffff",
              borderRadius: "16px",
              width: "100%",
              maxWidth: "580px",
              padding: "28px",
              boxShadow: "0 20px 40px rgba(0, 0, 0, 0.2)",
              maxHeight: "90vh",
              overflowY: "auto",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <div style={{ width: "36px", height: "36px", borderRadius: "8px", background: "rgba(37, 99, 235, 0.1)", display: "flex", alignItems: "center", justifyContent: "center", color: "#2563eb" }}>
                  <FolderCheck size={20} />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: "18px", fontWeight: "700", color: "#0f172a" }}>Issue Project Completion Certificate</h3>
                  <span style={{ fontSize: "12px", color: "#64748b" }}>Enter completed project & prototype credentials</span>
                </div>
              </div>
              <button
                onClick={() => setShowIssueModal(false)}
                style={{ background: "transparent", border: "none", cursor: "pointer", color: "#64748b" }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              <div>
                <label style={{ display: "block", fontSize: "12.5px", fontWeight: "600", color: "#334155", marginBottom: "4px" }}>
                  Project Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Smart IoT-Enabled Agriculture Automation"
                  value={newCert.projectTitle}
                  onChange={(e) => setNewCert({ ...newCert, projectTitle: e.target.value })}
                  style={{ width: "100%", padding: "9px 12px", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "13.5px" }}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                <div>
                  <label style={{ display: "block", fontSize: "12.5px", fontWeight: "600", color: "#334155", marginBottom: "4px" }}>
                    Project Identifier / Code
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. IL-PRJ-501"
                    value={newCert.projectCode}
                    onChange={(e) => setNewCert({ ...newCert, projectCode: e.target.value })}
                    style={{ width: "100%", padding: "9px 12px", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "13.5px" }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "12.5px", fontWeight: "600", color: "#334155", marginBottom: "4px" }}>
                    Lab Facility Used
                  </label>
                  <select
                    value={newCert.labFacility}
                    onChange={(e) => setNewCert({ ...newCert, labFacility: e.target.value })}
                    style={{ width: "100%", padding: "9px 12px", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "13.5px", background: "#fff" }}
                  >
                    <option value="Robotics & Automation Lab">Robotics & Automation Lab</option>
                    <option value="Embedded & Sensor Systems Lab">Embedded & Sensor Systems Lab</option>
                    <option value="3D Printing & Additive Mfg">3D Printing & Additive Mfg</option>
                    <option value="AI & Digital Twin Lab">AI & Digital Twin Lab</option>
                    <option value="Aerospace & Drone Testing Facility">Aerospace & Drone Testing Facility</option>
                  </select>
                </div>
              </div>

              <div>
                <label style={{ display: "block", fontSize: "12.5px", fontWeight: "600", color: "#334155", marginBottom: "4px" }}>
                  Team Lead Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Vigneshwaran K."
                  value={newCert.teamLead}
                  onChange={(e) => setNewCert({ ...newCert, teamLead: e.target.value })}
                  style={{ width: "100%", padding: "9px 12px", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "13.5px" }}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: "12.5px", fontWeight: "600", color: "#334155", marginBottom: "4px" }}>
                  All Team Members (comma separated)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Vigneshwaran K., Kavitha S., Manoj Kumar"
                  value={newCert.teamMembers}
                  onChange={(e) => setNewCert({ ...newCert, teamMembers: e.target.value })}
                  style={{ width: "100%", padding: "9px 12px", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "13.5px" }}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                <div>
                  <label style={{ display: "block", fontSize: "12.5px", fontWeight: "600", color: "#334155", marginBottom: "4px" }}>
                    Completion Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={newCert.completionDate}
                    onChange={(e) => setNewCert({ ...newCert, completionDate: e.target.value })}
                    style={{ width: "100%", padding: "9px 12px", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "13.5px" }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "12.5px", fontWeight: "600", color: "#334155", marginBottom: "4px" }}>
                    Lab Mentor / Guide
                  </label>
                  <input
                    type="text"
                    value={newCert.guide}
                    onChange={(e) => setNewCert({ ...newCert, guide: e.target.value })}
                    style={{ width: "100%", padding: "9px 12px", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "13.5px" }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: "block", fontSize: "12.5px", fontWeight: "600", color: "#334155", marginBottom: "4px" }}>
                  Prototype Status
                </label>
                <select
                  value={newCert.prototypeStatus}
                  onChange={(e) => setNewCert({ ...newCert, prototypeStatus: e.target.value })}
                  style={{ width: "100%", padding: "9px 12px", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "13.5px", background: "#fff" }}
                >
                  <option value="Operational Prototype">Operational Prototype</option>
                  <option value="TRL-6 Working Model">TRL-6 Working Model</option>
                  <option value="Fabricated Prototype">Fabricated Prototype</option>
                  <option value="Benchmarked Prototype">Benchmarked Prototype</option>
                </select>
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "16px" }}>
                <Button variant="secondary" onClick={() => setShowIssueModal(false)} type="button">
                  Cancel
                </Button>
                <Button variant="primary" type="submit">
                  Generate & Issue Certificate
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= CERTIFICATE PREVIEW MODAL ================= */}
      {previewCert && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.7)",
            backdropFilter: "blur(6px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1100,
            padding: "20px",
          }}
        >
          <div
            style={{
              background: "#ffffff",
              borderRadius: "16px",
              width: "100%",
              maxWidth: "880px",
              padding: "24px",
              boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
              maxHeight: "95vh",
              overflowY: "auto",
            }}
          >
            {/* Modal Controls Header */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <ShieldCheck size={20} color="#2563eb" />
                <span style={{ fontWeight: "700", color: "#0f172a", fontSize: "16px" }}>Project Completion Credential Preview</span>
              </div>
              <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                <button
                  onClick={() => window.print()}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                    padding: "8px 16px",
                    borderRadius: "8px",
                    background: "#2563eb",
                    color: "#ffffff",
                    border: "none",
                    fontWeight: "600",
                    fontSize: "13px",
                    cursor: "pointer",
                  }}
                >
                  <Printer size={16} />
                  Print / Download PDF
                </button>
                <button
                  onClick={() => setPreviewCert(null)}
                  style={{
                    background: "#f1f5f9",
                    border: "none",
                    borderRadius: "8px",
                    padding: "8px",
                    cursor: "pointer",
                    color: "#64748b",
                  }}
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Certificate Canvas */}
            {renderCertificateCanvas(previewCert)}
          </div>
        </div>
      )}

      {/* Off-screen staging canvas for Download All ZIP PDF capture */}
      {zipCaptureRecord && (
        <div
          aria-hidden="true"
          style={{
            position: "fixed",
            left: "-99999px",
            top: 0,
            width: "920px",
            pointerEvents: "none",
            zIndex: -1,
          }}
        >
          {renderCertificateCanvas(zipCaptureRecord, zipCaptureRef)}
        </div>
      )}
    </div>
  );
}
