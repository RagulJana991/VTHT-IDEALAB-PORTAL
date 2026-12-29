import { useState, useEffect, useRef } from "react";
import { UserCheck, CalendarCheck, MessageSquare, BadgeCheck, Download, Loader2 } from "lucide-react";
import Card from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Table from "../../components/ui/Table";
import API_BASE_URL from "../../config/api";
import CertificateTemplate from "../../components/CertificateTemplate";
import { captureCertificateJpeg } from "../../utils/internshipCertificateUtils";
import { downloadEventCertificatesZip } from "../../utils/bulkZipDownload";

function AdminCertificates() {
  const certCanvasRef = useRef(null);
  const [events, setEvents] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState("");
  const [certificateData, setCertificateData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [previewStudent, setPreviewStudent] = useState(null);
  const [showLockModal, setShowLockModal] = useState(false);
  const [certificatesLocked, setCertificatesLocked] = useState(false);
  const [certificatesGenerated, setCertificatesGenerated] = useState(false);
  const [mailing, setMailing] = useState(false);
  const [downloadingAll, setDownloadingAll] = useState(false);

  /* ================= FETCH EVENTS ================= */
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/events/list.php`);
        const result = await res.json();
        if (result.status === "success") {
          setEvents(result.data);
          if (result.data.length > 0) {
            setSelectedEventId(result.data[0].id);
          }
        }
      } catch (err) {
        console.error("Error fetching events:", err);
      }
    };
    fetchEvents();
  }, []);

  /* ================= FETCH ELIGIBILITY ================= */
  const fetchEligibility = async (eventId) => {
    if (!eventId) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/certificates/list.php?event_id=${eventId}`);
      const result = await res.json();
      if (result.status === "success") {
        setCertificateData(result.data);
        // Detect if certificates were already generated for this event
        const hasAnyCert = result.data.some(s => s.certificate_number);
        setCertificatesGenerated(hasAnyCert);
      }
    } catch (err) {
      console.error("Error fetching eligibility:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedEventId) {
      fetchEligibility(selectedEventId);
    }
  }, [selectedEventId]);

  const handlePostCertificates = async () => {
    if (!selectedEventId) return;
    if (!confirm("Are you sure you want to send digital certificates to all eligible students via email?")) return;

    setMailing(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/certificates/send_bulk_mail.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ event_id: selectedEventId })
      });
      const result = await res.json();
      if (result.status === "success") {
        alert(`${result.message}\nSuccessfully sent: ${result.details.success}\nErrors: ${result.details.errors}`);
      } else {
        alert("Mailing failed: " + result.message);
      }
    } catch (err) {
      console.error("Error mailing certificates:", err);
      alert("Network error occurred during mailing.");
    } finally {
      setMailing(false);
    }
  };

  const handleDownloadAllZip = async () => {
    if (!selectedEventId) return;
    setDownloadingAll(true);
    try {
      await downloadEventCertificatesZip({
        eventId: selectedEventId,
        eventName: selectedEvent?.event_name || "Event",
      });
    } catch (err) {
      console.error("Download all error:", err);
      alert("Failed to download ZIP: " + (err.message || "Unknown error"));
    } finally {
      setDownloadingAll(false);
    }
  };

  const selectedEvent = events.find(e => e.id == selectedEventId);

  const stats = {
    approved: certificateData.length,
    present: certificateData.filter(d => d.attendance_status === "Present").length,
    feedback: certificateData.filter(d => d.feedback_status === "Submitted").length,
    eligible: certificateData.filter(d => d.eligibility === "Eligible").length
  };

  const columns = [
    "Roll No",
    "Student Name",
    "Attendance",
    "Feedback",
    "Eligibility",
    { title: "Action", align: "center" },
  ];

  const tableData = certificateData.map((row) => [
    row.roll_number,
    row.name,
    <Badge
      label={row.attendance_status || "Marking Pend."}
      type={row.attendance_status === "Present" ? "success" : "warning"}
    />,
    <Badge
      label={row.feedback_status}
      type={row.feedback_status === "Submitted" ? "success" : "warning"}
    />,
    <Badge
      label={row.eligibility}
      type={row.eligibility === "Eligible" ? "success" : "danger"}
    />,
    row.eligibility === "Eligible" ? (
      <Button size="sm" variant="secondary" onClick={() => setPreviewStudent(row)}>
        Preview
      </Button>
    ) : (
      "—"
    ),
  ]);

  return (
    <>
      {/* ================= HEADER ================= */}
      <Card>
        <div className="header-flex">
          <div>
            <div style={{ fontSize: "20px", fontWeight: "700" }}>Certificates</div>
            <div style={{ fontSize: "13px", color: "#6b7280" }}>
              Certificate Generation & Eligibility Governance
            </div>
          </div>
          <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
            <select
              value={selectedEventId}
              onChange={(e) => setSelectedEventId(e.target.value)}
              style={{
                padding: "8px 12px",
                border: "1px solid #d1d5db",
                borderRadius: "6px",
                fontSize: "13px",
                minWidth: "240px"
              }}
            >
              <option value="">Select Event</option>
              {events.map(event => (
                <option key={event.id} value={event.id}>
                  {event.event_name}
                </option>
              ))}
            </select>
            {selectedEvent && (
              <Badge
                label={certificatesLocked ? "Locked" : (certificatesGenerated ? "Generated" : "Drafting")}
                type={certificatesLocked ? "danger" : "success"}
              />
            )}
          </div>
        </div>
      </Card>

      {/* ================= SUMMARY ================= */}
      {selectedEvent && (
        <Card>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
              gap: "24px",
            }}
          >
            <div>
              <div style={{ fontSize: "12px", color: "#6b7280", marginBottom: "4px", display: "flex", alignItems: "center", gap: "8px" }}>
                <UserCheck size={16} /> Approved Reg.
              </div>
              <div style={{ fontSize: "20px", fontWeight: "700" }}>{stats.approved}</div>
            </div>
            <div>
              <div style={{ fontSize: "12px", color: "#6b7280", marginBottom: "4px", display: "flex", alignItems: "center", gap: "8px" }}>
                <CalendarCheck size={16} /> Attended
              </div>
              <div style={{ fontSize: "20px", fontWeight: "700" }}>{stats.present}</div>
            </div>
            <div>
              <div style={{ fontSize: "12px", color: "#6b7280", marginBottom: "4px", display: "flex", alignItems: "center", gap: "8px" }}>
                <MessageSquare size={16} /> Feedback Result
              </div>
              <div style={{ fontSize: "20px", fontWeight: "700" }}>{stats.feedback}</div>
            </div>
            <div>
              <div style={{ fontSize: "12px", color: "#16a34a", fontWeight: "600", marginBottom: "4px", display: "flex", alignItems: "center", gap: "8px" }}>
                <BadgeCheck size={16} /> Final Eligible
              </div>
              <div style={{ fontSize: "24px", fontWeight: "800", color: "#16a34a" }}>{stats.eligible}</div>
            </div>
          </div>
        </Card>
      )}

      {/* ================= CONTROLS ================= */}
      {selectedEvent && (
        <Card>
          <h3 style={sectionHeading}>Certificate Governance</h3>
          <div style={{ display: "flex", gap: "16px" }}>
            <Button
              disabled={stats.eligible === 0 || certificatesLocked || loading}
              onClick={async () => {
                setLoading(true);
                try {
                  const res = await fetch(`${API_BASE_URL}/api/certificates/generate.php`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ event_id: selectedEventId })
                  });
                  const result = await res.json();
                  if (result.status === "success") {
                    setCertificatesGenerated(true);
                    alert(`${result.message}\nNew: ${result.details.generated}\nExisting: ${result.details.existing}`);
                  } else {
                    alert("Failed: " + result.message);
                  }
                } catch {
                  alert("Error generating certificates");
                } finally {
                  setLoading(false);
                }
              }}
            >
              {loading ? "Processing..." : (certificatesGenerated ? "Re-generate Certificates" : "Generate Certificates")}
            </Button>
            <Button
              variant="secondary"
              disabled={!certificatesGenerated || certificatesLocked}
              onClick={() => setShowLockModal(true)}
            >
              Lock Certificates
            </Button>
          </div>
          <div style={{ fontSize: "12px", color: "#6b7280", marginTop: "12px" }}>
            Only students who have both <strong>Present</strong> attendance and <strong>Submitted</strong> feedback are listed as eligible.
          </div>
        </Card>
      )}

      {/* ================= TABLE ================= */}
      {selectedEvent && (
        <Card>
          <h3 style={sectionHeading}>Eligibility List (Real-time)</h3>
          <Table columns={columns} data={tableData} />
        </Card>
      )}

      {/* ================= DOWNLOAD ================= */}
      {selectedEvent && certificatesGenerated && (
        <Card>
          <h3 style={sectionHeading}>Distribution Options</h3>
          <div style={{ display: "flex", gap: "16px", flexWrap: "wrap", alignItems: "center" }}>
            <Button
              style={{ background: "#059669", color: "white", display: "inline-flex", alignItems: "center", gap: "8px" }}
              disabled={!certificatesGenerated || downloadingAll || stats.eligible === 0}
              onClick={handleDownloadAllZip}
            >
              {downloadingAll ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
              {downloadingAll ? "Preparing ZIP..." : `Download All (PDF + Excel ZIP)`}
            </Button>
            <Button
              style={{ background: "#7c3aed", color: "white" }}
              disabled={!certificatesGenerated || mailing}
              onClick={handlePostCertificates}
            >
              {mailing ? "Mailing in Progress..." : "Post Certificates (Mails)"}
            </Button>
          </div>
          <div style={{ fontSize: "12px", color: "#6b7280", marginTop: "10px" }}>
            Download All packages every issued certificate as a PDF inside <code>certificates/</code> along with an Excel (<code>.xlsx</code>) sheet of all student details.
          </div>
        </Card>
      )}

      {/* ================= PREVIEW MODAL ================= */}
      {previewStudent && (
        <div style={overlayStyle}>
          <div style={modalStyle}>
            <h3 style={{ marginBottom: "16px" }}>Certificate Design Workspace</h3>
            <div style={{ marginBottom: "12px" }}>
              <strong>Previewing for:</strong> {previewStudent.name}
            </div>

            <div style={previewContainer}>
              <CertificateTemplate ref={certCanvasRef} data={previewStudent} />
            </div>

            <div style={{ display: "flex", gap: "10px", marginTop: "20px", justifyContent: "flex-end" }}>
              <Button
                size="sm"
                style={{ background: "#059669", color: "white" }}
                onClick={async () => {
                  try {
                    const node = certCanvasRef.current || document.getElementById("certificate-to-download");
                    const dataUrl = await captureCertificateJpeg(node, {
                      quality: 0.96,
                      targetWidth: 2048,
                    });
                    const link = document.createElement("a");
                    link.download = `Certificate_${(previewStudent.name || "Student").replace(/\s+/g, "_")}.jpg`;
                    link.href = dataUrl;
                    link.click();
                  } catch (error) {
                    console.error("Certificate JPEG export failed:", error);
                    alert("Failed to generate image. Try PDF download.");
                  }
                }}
              >
                Download JPEG
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  window.open(`${API_BASE_URL}/api/certificates/download_single.php?event_id=${selectedEventId}&student_id=${previewStudent.student_id}`, '_blank');
                }}
              >
                Download PDF
              </Button>
              <Button size="sm" variant="danger" onClick={() => setPreviewStudent(null)}>Close</Button>
            </div>
          </div>
        </div>
      )}
      {/* ================= LOCK MODAL ================= */}
      {showLockModal && (
        <div style={overlayStyle}>
          <div style={{ ...modalStyle, maxWidth: "420px", height: "auto" }}>
            <h3>Lock Certificates?</h3>
            <p style={{ fontSize: "13px", marginTop: "12px", color: "#4b5563" }}>
              Locking will mark certificates as finalized and irreversible. This action cannot be undone.
            </p>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "24px" }}>
              <Button variant="secondary" onClick={() => setShowLockModal(false)}>Cancel</Button>
              <Button onClick={() => { setCertificatesLocked(true); setShowLockModal(false); }}>Confirm Lock</Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/* ====== Shared modal styles ====== */
const overlayStyle = {
  position: "fixed",
  inset: 0,
  backgroundColor: "rgba(0,0,0,0.7)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  zIndex: 1100,
  padding: "20px",
  overflow: "hidden"
};

const modalStyle = {
  background: "#fff",
  padding: "32px",
  borderRadius: "16px",
  boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
  width: "95%",
  maxWidth: "1100px",
  maxHeight: "95vh",
  display: "flex",
  flexDirection: "column",
  position: "relative"
};

const sectionHeading = {
  fontSize: "20px",
  fontWeight: "700",
  marginBottom: "16px",
  color: "#111827",
};

const previewContainer = {
  marginTop: "16px",
  marginBottom: "16px",
  background: "#f1f5f9",
  border: "1px solid #e2e8f0",
  borderRadius: "12px",
  flex: 1,
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "center",
  padding: "24px",
  overflow: "auto",
  minHeight: "0" // Critical for flex-shrink/scroll
};

/* ================= RESPONSIVE STYLES ================= */
const responsiveStyles = `
  .header-flex {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  @media (max-width: 768px) {
    .header-flex {
      flex-direction: column;
      align-items: flex-start;
      gap: 16px;
    }
    .header-flex select, 
    .header-flex div:last-child {
      width: 100% !important;
      min-width: unset !important;
    }
  }
`;

if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.appendChild(document.createTextNode(responsiveStyles));
  document.head.appendChild(style);
}

export default AdminCertificates;