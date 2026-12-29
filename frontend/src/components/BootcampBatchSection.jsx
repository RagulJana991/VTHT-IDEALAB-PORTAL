import React, { useRef, useState } from "react";
import {
  FolderPlus,
  UserPlus,
  Trash2,
  Sparkles,
  Send,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Download,
  Printer,
  Mail,
  Sliders,
  Palette,
  RefreshCw,
  ShieldCheck,
  ExternalLink,
  Building2,
} from "lucide-react";
import BootcampCertificateTemplate from "./BootcampCertificateTemplate";
import API_BASE_URL, { getCertificateVerificationUrl } from "../config/api";
import {
  buildBootcampCertificateHtml,
  captureCertificateJpeg,
  captureCertificateWebp,
  downloadBootcampPdfFromNode,
  embedCertificateStyle,
  formatCertificateDate,
  mergeDepartmentOption,
  updateContentWithNewDepartment,
} from "../utils/bootcampCertificateUtils";

const createEmptyStudent = (defaultDepartment) => ({
  uid: `stu-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
  name: "",
  email: "",
  department: defaultDepartment,
  rollNumber: "",
});

const createEmptyBootcamp = (defaultDepartment) => ({
  uid: `btc-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
  bootcampTitle: "",
  domain: "",
  defaultDepartment,
  fromDate: "",
  toDate: "",
  students: [
    createEmptyStudent(defaultDepartment),
    createEmptyStudent(defaultDepartment),
  ],
});

/**
 * BootcampBatchSection
 * Batch generator for Bootcamp certificates supporting students from different departments
 * in the same bootcamp, with a per-student department dropdown both during entry AND
 * during Preview & Review before emailing PDFs to students.
 */
export default function BootcampBatchSection({
  departments = [],
  existingCertNumbers = [],
  verificationHost,
  onCertificatesGenerated,
}) {
  const initialDept =
    departments[0]?.name || "Computer Science and Engineering";

  const [bootcamps, setBootcamps] = useState([createEmptyBootcamp(initialDept)]);
  const [fontSizePt, setFontSizePt] = useState(16);
  const [textColor, setTextColor] = useState("#1e293b");

  const [generatedCerts, setGeneratedCerts] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSendingAll, setIsSendingAll] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);
  const [busyCertId, setBusyCertId] = useState(null);
  const [updatingDeptId, setUpdatingDeptId] = useState(null);

  const certRefs = useRef({});

  const updateBootcampField = (bootcampUid, field, value) => {
    setBootcamps((prev) =>
      prev.map((b) => (b.uid === bootcampUid ? { ...b, [field]: value } : b))
    );
  };

  const applyDefaultDepartmentToAll = (bootcampUid) => {
    setBootcamps((prev) =>
      prev.map((b) => {
        if (b.uid !== bootcampUid) return b;
        return {
          ...b,
          students: b.students.map((s) => ({
            ...s,
            department: b.defaultDepartment,
          })),
        };
      })
    );
  };

  const addBootcamp = () => {
    setBootcamps((prev) => [...prev, createEmptyBootcamp(initialDept)]);
  };

  const removeBootcamp = (bootcampUid) => {
    setBootcamps((prev) =>
      prev.length > 1 ? prev.filter((b) => b.uid !== bootcampUid) : prev
    );
  };

  const addStudent = (bootcampUid) => {
    setBootcamps((prev) =>
      prev.map((b) =>
        b.uid === bootcampUid
          ? {
              ...b,
              students: [
                ...b.students,
                createEmptyStudent(b.defaultDepartment || initialDept),
              ],
            }
          : b
      )
    );
  };

  const removeStudent = (bootcampUid, studentUid) => {
    setBootcamps((prev) =>
      prev.map((b) => {
        if (b.uid !== bootcampUid) return b;
        const remaining = b.students.filter((s) => s.uid !== studentUid);
        return {
          ...b,
          students:
            remaining.length > 0
              ? remaining
              : [createEmptyStudent(b.defaultDepartment || initialDept)],
        };
      })
    );
  };

  const updateStudentField = (bootcampUid, studentUid, field, value) => {
    setBootcamps((prev) =>
      prev.map((b) => {
        if (b.uid !== bootcampUid) return b;
        return {
          ...b,
          students: b.students.map((s) =>
            s.uid === studentUid ? { ...s, [field]: value } : s
          ),
        };
      })
    );
  };

  const allocateUniqueCertNumber = (usedSet) => {
    let candidate = "";
    let attempts = 0;
    do {
      const num = Math.floor(1000 + Math.random() * 9000);
      candidate = `VTHT-IDEA-BTC-2026-${num}`;
      attempts += 1;
    } while (usedSet.has(candidate) && attempts < 100);
    usedSet.add(candidate);
    return candidate;
  };

  const persistCertificate = async (payload) => {
    const res = await fetch(
      `${API_BASE_URL}/api/certificates/save_bootcamp_certificate.php`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    );
    return res.json();
  };

  // Step 1: Generate certificates for all students under all bootcamps & save to DB
  const handleGenerateCertificates = async (e) => {
    e.preventDefault();
    setStatusMessage(null);

    const rowsToGenerate = [];
    for (let bIdx = 0; bIdx < bootcamps.length; bIdx += 1) {
      const btc = bootcamps[bIdx];
      const label = btc.bootcampTitle.trim() || `Bootcamp #${bIdx + 1}`;
      if (!btc.bootcampTitle.trim()) {
        alert(`Please enter the Bootcamp Title for "${label}".`);
        return;
      }
      if (!btc.fromDate || !btc.toDate) {
        alert(`Please select both From Date and To Date for "${label}".`);
        return;
      }

      const validStudents = btc.students.filter(
        (s) => s.name.trim() || s.email.trim()
      );
      if (validStudents.length === 0) {
        alert(`Please add at least one student under "${label}".`);
        return;
      }

      for (let sIdx = 0; sIdx < validStudents.length; sIdx += 1) {
        const stu = validStudents[sIdx];
        if (!stu.name.trim()) {
          alert(
            `Please enter the Student Name for student #${sIdx + 1} under "${label}".`
          );
          return;
        }
        if (!stu.email.trim() || !stu.email.includes("@")) {
          alert(
            `Please enter a valid Email for "${stu.name.trim()}" under "${label}".`
          );
          return;
        }
        rowsToGenerate.push({ btc, stu });
      }
    }

    setIsGenerating(true);
    try {
      const usedCertNumbers = new Set(existingCertNumbers);
      const created = [];
      let failedSaves = 0;

      for (const { btc, stu } of rowsToGenerate) {
        const certificateNumber = allocateUniqueCertNumber(usedCertNumbers);
        const studentName = stu.name.trim();
        const email = stu.email.trim();
        const rollNumber = stu.rollNumber.trim();
        const department =
          (stu.department || btc.defaultDepartment || initialDept).trim();
        const bootcampTitle = btc.bootcampTitle.trim();
        const domain = btc.domain.trim() || bootcampTitle;
        const fromDateFmt = formatCertificateDate(btc.fromDate);
        const toDateFmt = formatCertificateDate(btc.toDate);

        const contentHtml = buildBootcampCertificateHtml({
          studentName,
          department,
          bootcampTitle,
          domain,
          fromDate: btc.fromDate,
          toDate: btc.toDate,
        });
        const storedHtml = embedCertificateStyle(
          contentHtml,
          fontSizePt,
          textColor
        );
        const verificationUrl = getCertificateVerificationUrl(
          certificateNumber,
          studentName,
          { type: "bootcamp", rollNumber, domain: bootcampTitle, department },
          verificationHost
        );

        let saveOk = false;
        let saveErr = "";
        try {
          const resData = await persistCertificate({
            certificate_number: certificateNumber,
            student_name: studentName,
            roll_number: rollNumber,
            email,
            bootcamp_name: bootcampTitle,
            certificate_content: storedHtml,
            institution:
              "Vel Tech High Tech Dr. Rangarajan Dr. Sakunthala Engineering College",
            department,
            domain,
            start_date: fromDateFmt,
            end_date: toDateFmt,
            font_size_pt: fontSizePt,
            text_color: textColor,
            status: "Issued",
          });
          saveOk = resData.status === "success";
          if (!saveOk) saveErr = resData.message || "Database save failed";
        } catch (err) {
          saveErr = err.message || "Network error";
        }

        if (!saveOk) failedSaves += 1;

        created.push({
          certificateNumber,
          studentName,
          email,
          rollNumber,
          bootcampTitle,
          domain,
          department,
          rawFromDate: btc.fromDate,
          rawToDate: btc.toDate,
          fromDate: fromDateFmt,
          toDate: toDateFmt,
          contentHtml,
          fontSizePt,
          textColor,
          verificationUrl,
          saveOk,
          saveErr,
          deptUpdatedAfterSend: false,
          mailStatus: "pending", // pending | sending | sent | error
          mailMessage: "",
          issueDate: new Date().toISOString().split("T")[0],
        });
      }

      setGeneratedCerts(created);
      if (onCertificatesGenerated) {
        onCertificatesGenerated(created);
      }

      setStatusMessage({
        type: failedSaves === 0 ? "success" : "warning",
        text:
          failedSaves === 0
            ? `${created.length} bootcamp certificate(s) generated and saved. Review each preview (you can still change any student's department below), then click "Send via Mail".`
            : `${created.length} certificate(s) generated (${failedSaves} failed DB save). Verify below before sending.`,
      });
    } finally {
      setIsGenerating(false);
    }
  };

  // Inline department change right inside the Preview & Review card
  const handlePreviewDepartmentChange = async (certNumber, newDept) => {
    const target = generatedCerts.find(
      (c) => c.certificateNumber === certNumber
    );
    if (!target) return;

    const updatedHtml = updateContentWithNewDepartment(
      target.contentHtml,
      newDept
    );
    const updatedVerificationUrl = getCertificateVerificationUrl(
      target.certificateNumber,
      target.studentName,
      {
        type: "bootcamp",
        rollNumber: target.rollNumber,
        domain: target.bootcampTitle,
        department: newDept,
      },
      verificationHost
    );

    // Optimistically update preview immediately
    setGeneratedCerts((prev) =>
      prev.map((c) =>
        c.certificateNumber === certNumber
          ? {
              ...c,
              department: newDept,
              contentHtml: updatedHtml,
              verificationUrl: updatedVerificationUrl,
              deptUpdatedAfterSend: c.mailStatus === "sent",
            }
          : c
      )
    );

    // Persist updated department to database
    setUpdatingDeptId(certNumber);
    try {
      const storedHtml = embedCertificateStyle(
        updatedHtml,
        target.fontSizePt,
        target.textColor
      );
      await persistCertificate({
        certificate_number: target.certificateNumber,
        student_name: target.studentName,
        roll_number: target.rollNumber,
        email: target.email,
        bootcamp_name: target.bootcampTitle,
        certificate_content: storedHtml,
        institution:
          "Vel Tech High Tech Dr. Rangarajan Dr. Sakunthala Engineering College",
        department: newDept,
        domain: target.domain,
        start_date: target.fromDate,
        end_date: target.toDate,
        font_size_pt: target.fontSizePt,
        text_color: target.textColor,
        status: "Issued",
      });
      if (onCertificatesGenerated) {
        onCertificatesGenerated();
      }
    } catch (err) {
      console.warn("Could not persist updated department:", err);
    } finally {
      setUpdatingDeptId((curr) => (curr === certNumber ? null : curr));
    }
  };

  // Send a single generated certificate PDF to its respective student email
  const sendSingleCertificateMail = async (cert) => {
    const node = certRefs.current[cert.certificateNumber];
    if (!node) {
      return { ok: false, message: "Certificate preview canvas not mounted." };
    }

    setGeneratedCerts((prev) =>
      prev.map((c) =>
        c.certificateNumber === cert.certificateNumber
          ? {
              ...c,
              mailStatus: "sending",
              mailMessage: "Generating PDF & sending...",
            }
          : c
      )
    );

    try {
      const dataUrl = await captureCertificateJpeg(node, {
        quality: 0.97,
        targetWidth: 2048,
      });

      const response = await fetch(
        `${API_BASE_URL}/api/certificates/mail_bootcamp_certificate.php`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: cert.email,
            student_name: cert.studentName,
            certificate_number: cert.certificateNumber,
            department: cert.department,
            bootcamp_name: cert.bootcampTitle,
            domain: cert.domain || cert.bootcampTitle || "Bootcamp Program",
            organization: "AICTE IDEA LAB, Vel Tech High Tech",
            from_date: cert.fromDate,
            to_date: cert.toDate,
            image_base64: dataUrl,
          }),
        }
      );

      const result = await response.json();
      const ok = result.status === "success";

      setGeneratedCerts((prev) =>
        prev.map((c) =>
          c.certificateNumber === cert.certificateNumber
            ? {
                ...c,
                mailStatus: ok ? "sent" : "error",
                deptUpdatedAfterSend: false,
                mailMessage: ok
                  ? `Sent to ${cert.email}`
                  : result.message || "Failed to send mail",
              }
            : c
        )
      );
      return { ok, message: result.message };
    } catch (err) {
      const message = err.message || "Network error while sending email";
      setGeneratedCerts((prev) =>
        prev.map((c) =>
          c.certificateNumber === cert.certificateNumber
            ? { ...c, mailStatus: "error", mailMessage: message }
            : c
        )
      );
      return { ok: false, message };
    }
  };

  // Step 2: Send all unsent/failed certificates at once to each student's email
  const handleSendAllViaMail = async () => {
    const targets = generatedCerts.filter((c) => c.mailStatus !== "sent");
    if (targets.length === 0) {
      alert("All generated certificates have already been emailed.");
      return;
    }

    setIsSendingAll(true);
    setStatusMessage(null);
    let sentCount = 0;
    let failCount = 0;

    for (const cert of targets) {
      const res = await sendSingleCertificateMail(cert);
      if (res.ok) sentCount += 1;
      else failCount += 1;
    }

    setIsSendingAll(false);
    setStatusMessage({
      type: failCount === 0 ? "success" : "warning",
      text:
        failCount === 0
          ? `Successfully emailed ${sentCount} bootcamp certificate(s) to their respective student emails.`
          : `Sent ${sentCount} certificate(s); ${failCount} failed (you can retry failed ones below).`,
    });
  };

  const handleDownloadSinglePdf = async (cert) => {
    const node = certRefs.current[cert.certificateNumber];
    if (!node) return;
    try {
      setBusyCertId(cert.certificateNumber);
      await downloadBootcampPdfFromNode({
        node,
        studentName: cert.studentName,
        certificateNumber: cert.certificateNumber,
      });
    } catch (err) {
      console.error("PDF download failed:", err);
      alert("Failed to download PDF. Please check your backend connection.");
    } finally {
      setBusyCertId(null);
    }
  };

  const handleDownloadSingleJpeg = async (cert) => {
    const node = certRefs.current[cert.certificateNumber];
    if (!node) return;
    try {
      setBusyCertId(cert.certificateNumber);
      const dataUrl = await captureCertificateJpeg(node, {
        quality: 0.98,
        targetWidth: 2048,
      });
      const safeName =
        cert.studentName.replace(/[^a-zA-Z0-9_-]/g, "_") || "Candidate";
      const link = document.createElement("a");
      link.download = `Bootcamp_Certificate_${safeName}_${cert.certificateNumber}.jpg`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error("JPEG download failed:", err);
      alert("Failed to export JPEG.");
    } finally {
      setBusyCertId(null);
    }
  };

  const handleDownloadSingleWebp = async (cert) => {
    const node = certRefs.current[cert.certificateNumber];
    if (!node) return;
    try {
      setBusyCertId(cert.certificateNumber);
      const dataUrl = await captureCertificateWebp(node, {
        quality: 0.98,
        targetWidth: 2048,
      });
      const safeName =
        cert.studentName.replace(/[^a-zA-Z0-9_-]/g, "_") || "Candidate";
      const link = document.createElement("a");
      link.download = `Bootcamp_Certificate_${safeName}_${cert.certificateNumber}.webp`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error("WebP download failed:", err);
      alert(err.message || "Failed to export WebP.");
    } finally {
      setBusyCertId(null);
    }
  };

  const unsentCount = generatedCerts.filter(
    (c) => c.mailStatus !== "sent"
  ).length;
  const sentCount = generatedCerts.filter(
    (c) => c.mailStatus === "sent"
  ).length;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "22px" }}>
      {/* ================= FORM: BOOTCAMP DETAILS + STUDENTS WITH PER-STUDENT DEPARTMENT ================= */}
      <form
        onSubmit={handleGenerateCertificates}
        style={{
          background: "#ffffff",
          borderRadius: "16px",
          border: "1px solid #e2e8f0",
          padding: "22px",
          boxShadow: "0 4px 16px rgba(15, 23, 42, 0.04)",
          display: "flex",
          flexDirection: "column",
          gap: "18px",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "12px",
            paddingBottom: "14px",
            borderBottom: "1px solid #f1f5f9",
          }}
        >
          <div>
            <h3
              style={{
                margin: 0,
                fontSize: "16px",
                fontWeight: "700",
                color: "#0f172a",
              }}
            >
              Bootcamp Batch Certificate Generator
            </h3>
            <p
              style={{
                margin: "4px 0 0 0",
                fontSize: "12.5px",
                color: "#64748b",
              }}
            >
              Add bootcamp participants from any department using each
              student&apos;s own <strong>Department dropdown</strong>. Click{" "}
              <strong>Generate Certificates</strong> to preview, review/adjust
              departments if needed, and email each student their PDF.
            </p>
          </div>

          <button
            type="button"
            onClick={addBootcamp}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              padding: "8px 14px",
              borderRadius: "8px",
              border: "1px solid #bfdbfe",
              background: "#eff6ff",
              color: "#1d4ed8",
              fontSize: "12.5px",
              fontWeight: "700",
              cursor: "pointer",
            }}
          >
            <FolderPlus size={15} />
            Add Another Bootcamp
          </button>
        </div>

        {/* Bootcamp Cards */}
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {bootcamps.map((btc, bIndex) => {
            const deptOptions = mergeDepartmentOption(
              departments,
              btc.defaultDepartment
            );

            return (
              <div
                key={btc.uid}
                style={{
                  background: "#f8fafc",
                  borderRadius: "12px",
                  border: "1px solid #cbd5e1",
                  padding: "16px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "14px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span
                    style={{
                      fontSize: "12.5px",
                      fontWeight: "800",
                      color: "#1e3a8a",
                      textTransform: "uppercase",
                      letterSpacing: "0.04em",
                    }}
                  >
                    Bootcamp #{bIndex + 1}
                  </span>
                  {bootcamps.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeBootcamp(btc.uid)}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "4px",
                        padding: "4px 10px",
                        borderRadius: "6px",
                        border: "1px solid #fecaca",
                        background: "#fff5f5",
                        color: "#dc2626",
                        fontSize: "11.5px",
                        fontWeight: "600",
                        cursor: "pointer",
                      }}
                    >
                      <Trash2 size={13} />
                      Remove Bootcamp
                    </button>
                  )}
                </div>

                {/* Bootcamp Metadata Row */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns:
                      "repeat(auto-fit, minmax(200px, 1fr))",
                    gap: "12px",
                  }}
                >
                  <div>
                    <label
                      style={{
                        display: "block",
                        fontSize: "12px",
                        fontWeight: "600",
                        color: "#334155",
                        marginBottom: "4px",
                      }}
                    >
                      Bootcamp Title *
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 5-Day Innovation & IoT Bootcamp"
                      value={btc.bootcampTitle}
                      onChange={(e) =>
                        updateBootcampField(
                          btc.uid,
                          "bootcampTitle",
                          e.target.value
                        )
                      }
                      required
                      style={{
                        width: "100%",
                        padding: "8px 10px",
                        borderRadius: "7px",
                        border: "1px solid #cbd5e1",
                        fontSize: "13px",
                        background: "#ffffff",
                      }}
                    />
                  </div>

                  <div>
                    <label
                      style={{
                        display: "block",
                        fontSize: "12px",
                        fontWeight: "600",
                        color: "#334155",
                        marginBottom: "4px",
                      }}
                    >
                      Domain / Focus Area (optional)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Rapid Prototyping & Embedded Systems"
                      value={btc.domain}
                      onChange={(e) =>
                        updateBootcampField(btc.uid, "domain", e.target.value)
                      }
                      style={{
                        width: "100%",
                        padding: "8px 10px",
                        borderRadius: "7px",
                        border: "1px solid #cbd5e1",
                        fontSize: "13px",
                        background: "#ffffff",
                      }}
                    />
                  </div>

                  <div>
                    <label
                      style={{
                        display: "block",
                        fontSize: "12px",
                        fontWeight: "600",
                        color: "#334155",
                        marginBottom: "4px",
                      }}
                    >
                      Default Department (for new rows)
                    </label>
                    <div style={{ display: "flex", gap: "6px" }}>
                      <select
                        value={btc.defaultDepartment}
                        onChange={(e) =>
                          updateBootcampField(
                            btc.uid,
                            "defaultDepartment",
                            e.target.value
                          )
                        }
                        style={{
                          flex: 1,
                          minWidth: 0,
                          padding: "8px 10px",
                          borderRadius: "7px",
                          border: "1px solid #cbd5e1",
                          fontSize: "13px",
                          background: "#ffffff",
                        }}
                      >
                        {deptOptions.map((dept) => (
                          <option key={dept.id || dept.name} value={dept.name}>
                            {dept.name}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => applyDefaultDepartmentToAll(btc.uid)}
                        title="Apply this department to every student row below"
                        style={{
                          padding: "0 10px",
                          borderRadius: "7px",
                          border: "1px solid #bfdbfe",
                          background: "#eff6ff",
                          color: "#1d4ed8",
                          fontSize: "11px",
                          fontWeight: "700",
                          cursor: "pointer",
                          whiteSpace: "nowrap",
                        }}
                      >
                        Apply All
                      </button>
                    </div>
                  </div>

                  <div>
                    <label
                      style={{
                        display: "block",
                        fontSize: "12px",
                        fontWeight: "600",
                        color: "#334155",
                        marginBottom: "4px",
                      }}
                    >
                      From Date *
                    </label>
                    <input
                      type="date"
                      value={btc.fromDate}
                      onChange={(e) =>
                        updateBootcampField(btc.uid, "fromDate", e.target.value)
                      }
                      required
                      style={{
                        width: "100%",
                        padding: "8px 10px",
                        borderRadius: "7px",
                        border: "1px solid #cbd5e1",
                        fontSize: "13px",
                        background: "#ffffff",
                      }}
                    />
                  </div>

                  <div>
                    <label
                      style={{
                        display: "block",
                        fontSize: "12px",
                        fontWeight: "600",
                        color: "#334155",
                        marginBottom: "4px",
                      }}
                    >
                      To Date *
                    </label>
                    <input
                      type="date"
                      value={btc.toDate}
                      onChange={(e) =>
                        updateBootcampField(btc.uid, "toDate", e.target.value)
                      }
                      required
                      style={{
                        width: "100%",
                        padding: "8px 10px",
                        borderRadius: "7px",
                        border: "1px solid #cbd5e1",
                        fontSize: "13px",
                        background: "#ffffff",
                      }}
                    />
                  </div>
                </div>

                {/* Students Under This Bootcamp */}
                <div
                  style={{
                    background: "#ffffff",
                    borderRadius: "10px",
                    border: "1px solid #e2e8f0",
                    padding: "12px",
                    display: "flex",
                    flexDirection: "column",
                    gap: "10px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <span
                      style={{
                        fontSize: "12px",
                        fontWeight: "700",
                        color: "#334155",
                      }}
                    >
                      Students in this Bootcamp ({btc.students.length}) — select
                      department individually for each student
                    </span>
                    <button
                      type="button"
                      onClick={() => addStudent(btc.uid)}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "5px",
                        padding: "5px 10px",
                        borderRadius: "6px",
                        border: "1px solid #bbf7d0",
                        background: "#f0fdf4",
                        color: "#15803d",
                        fontSize: "11.5px",
                        fontWeight: "700",
                        cursor: "pointer",
                      }}
                    >
                      <UserPlus size={13} />
                      Add Student
                    </button>
                  </div>

                  {/* Column Labels on wider viewports */}
                  <div
                    style={{
                      overflowX: "auto",
                      display: "flex",
                      flexDirection: "column",
                      gap: "8px",
                    }}
                  >
                    {btc.students.map((stu, sIdx) => {
                      const stuDeptOptions = mergeDepartmentOption(
                        departments,
                        stu.department
                      );
                      return (
                        <div
                          key={stu.uid}
                          style={{
                            display: "grid",
                            gridTemplateColumns:
                              "minmax(170px, 1.1fr) minmax(190px, 1.25fr) minmax(190px, 1.2fr) minmax(120px, 0.75fr) auto",
                            gap: "8px",
                            alignItems: "center",
                          }}
                        >
                          <input
                            type="text"
                            placeholder={`Student #${sIdx + 1} Full Name *`}
                            value={stu.name}
                            onChange={(e) =>
                              updateStudentField(
                                btc.uid,
                                stu.uid,
                                "name",
                                e.target.value
                              )
                            }
                            required
                            style={{
                              padding: "8px 10px",
                              borderRadius: "6px",
                              border: "1px solid #cbd5e1",
                              fontSize: "13px",
                            }}
                          />
                          <input
                            type="email"
                            placeholder="Student Email *"
                            value={stu.email}
                            onChange={(e) =>
                              updateStudentField(
                                btc.uid,
                                stu.uid,
                                "email",
                                e.target.value
                              )
                            }
                            required
                            style={{
                              padding: "8px 10px",
                              borderRadius: "6px",
                              border: "1px solid #cbd5e1",
                              fontSize: "13px",
                            }}
                          />
                          <select
                            aria-label={`Department for student ${sIdx + 1}`}
                            value={stu.department}
                            onChange={(e) =>
                              updateStudentField(
                                btc.uid,
                                stu.uid,
                                "department",
                                e.target.value
                              )
                            }
                            style={{
                              padding: "8px 10px",
                              borderRadius: "6px",
                              border: "1px solid #93c5fd",
                              background: "#eff6ff",
                              color: "#1e3a8a",
                              fontSize: "12.5px",
                              fontWeight: "600",
                            }}
                          >
                            {stuDeptOptions.map((dept) => (
                              <option
                                key={dept.id || dept.name}
                                value={dept.name}
                              >
                                {dept.name}
                              </option>
                            ))}
                          </select>
                          <input
                            type="text"
                            placeholder="Roll / VH No"
                            value={stu.rollNumber}
                            onChange={(e) =>
                              updateStudentField(
                                btc.uid,
                                stu.uid,
                                "rollNumber",
                                e.target.value
                              )
                            }
                            style={{
                              padding: "8px 10px",
                              borderRadius: "6px",
                              border: "1px solid #cbd5e1",
                              fontSize: "13px",
                            }}
                          />
                          <button
                            type="button"
                            onClick={() => removeStudent(btc.uid, stu.uid)}
                            title="Remove student"
                            style={{
                              padding: "8px",
                              borderRadius: "6px",
                              border: "1px solid #fecaca",
                              background: "#fff5f5",
                              color: "#ef4444",
                              cursor: "pointer",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Typography & Generate Action Row */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "14px",
            paddingTop: "10px",
            borderTop: "1px solid #f1f5f9",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "16px",
              flexWrap: "wrap",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <Sliders size={14} style={{ color: "#2563eb" }} />
              <span
                style={{
                  fontSize: "12px",
                  fontWeight: "700",
                  color: "#334155",
                }}
              >
                Text Size:
              </span>
              {[16, 17, 18].map((pt) => (
                <button
                  key={pt}
                  type="button"
                  onClick={() => setFontSizePt(pt)}
                  style={{
                    padding: "4px 10px",
                    fontSize: "11.5px",
                    fontWeight: fontSizePt === pt ? "700" : "500",
                    borderRadius: "6px",
                    border:
                      fontSizePt === pt
                        ? "1.5px solid #2563eb"
                        : "1px solid #cbd5e1",
                    background: fontSizePt === pt ? "#eff6ff" : "#ffffff",
                    color: fontSizePt === pt ? "#1d4ed8" : "#475569",
                    cursor: "pointer",
                  }}
                >
                  {pt} pt
                </button>
              ))}
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <Palette size={14} style={{ color: "#2563eb" }} />
              <span
                style={{
                  fontSize: "12px",
                  fontWeight: "700",
                  color: "#334155",
                }}
              >
                Base Color:
              </span>
              {[
                { name: "Slate", value: "#1e293b" },
                { name: "Navy", value: "#0f172a" },
                { name: "Black", value: "#000000" },
              ].map((c) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => setTextColor(c.value)}
                  style={{
                    padding: "4px 9px",
                    fontSize: "11.5px",
                    fontWeight: textColor === c.value ? "700" : "500",
                    borderRadius: "6px",
                    border:
                      textColor === c.value
                        ? "1.5px solid #2563eb"
                        : "1px solid #cbd5e1",
                    background: textColor === c.value ? "#eff6ff" : "#ffffff",
                    color: textColor === c.value ? "#1d4ed8" : "#475569",
                    cursor: "pointer",
                  }}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={isGenerating}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              padding: "11px 22px",
              borderRadius: "9px",
              border: "none",
              background: isGenerating
                ? "#94a3b8"
                : "linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)",
              color: "#ffffff",
              fontSize: "13.5px",
              fontWeight: "700",
              cursor: isGenerating ? "not-allowed" : "pointer",
              boxShadow: "0 4px 12px rgba(37, 99, 235, 0.28)",
            }}
          >
            {isGenerating ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Sparkles size={16} />
            )}
            {isGenerating
              ? "Generating Certificates..."
              : "Generate Certificates"}
          </button>
        </div>
      </form>

      {/* Status Banner */}
      {statusMessage && (
        <div
          style={{
            padding: "12px 16px",
            borderRadius: "10px",
            fontSize: "13px",
            fontWeight: "600",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            background:
              statusMessage.type === "success" ? "#f0fdf4" : "#fffbeb",
            color: statusMessage.type === "success" ? "#166534" : "#92400e",
            border:
              statusMessage.type === "success"
                ? "1.5px solid #86efac"
                : "1.5px solid #fcd34d",
          }}
        >
          {statusMessage.type === "success" ? (
            <CheckCircle2 size={18} />
          ) : (
            <AlertCircle size={18} />
          )}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* ================= STEP 2: PREVIEW, REVIEW (WITH PER-STUDENT DEPARTMENT DROPDOWN) & SEND ALL VIA MAIL ================= */}
      {generatedCerts.length > 0 && (
        <div
          style={{
            background: "#ffffff",
            borderRadius: "16px",
            border: "1px solid #e2e8f0",
            padding: "22px",
            boxShadow: "0 4px 16px rgba(15, 23, 42, 0.04)",
            display: "flex",
            flexDirection: "column",
            gap: "18px",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "12px",
              paddingBottom: "14px",
              borderBottom: "1px solid #f1f5f9",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <ShieldCheck size={20} color="#16a34a" />
              <div>
                <h3
                  style={{
                    margin: 0,
                    fontSize: "16px",
                    fontWeight: "700",
                    color: "#0f172a",
                  }}
                >
                  Preview &amp; Review Certificates ({generatedCerts.length})
                </h3>
                <p
                  style={{
                    margin: "2px 0 0 0",
                    fontSize: "12px",
                    color: "#64748b",
                  }}
                >
                  Sent: <strong>{sentCount}</strong> / {generatedCerts.length}{" "}
                  — Review each certificate and use the{" "}
                  <strong>Department dropdown</strong> on any card to update a
                  student&apos;s department before emailing.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSendAllViaMail}
              disabled={isSendingAll || unsentCount === 0}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                padding: "11px 20px",
                borderRadius: "9px",
                border: "none",
                background:
                  isSendingAll || unsentCount === 0
                    ? "#94a3b8"
                    : "linear-gradient(135deg, #059669 0%, #047857 100%)",
                color: "#ffffff",
                fontSize: "13.5px",
                fontWeight: "700",
                cursor:
                  isSendingAll || unsentCount === 0 ? "not-allowed" : "pointer",
                boxShadow: "0 4px 12px rgba(5, 150, 105, 0.25)",
              }}
            >
              {isSendingAll ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Send size={16} />
              )}
              {isSendingAll
                ? "Sending Certificates..."
                : unsentCount === 0
                  ? "All Certificates Sent"
                  : `Send via Mail (${unsentCount})`}
            </button>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(360px, 1fr))",
              gap: "18px",
            }}
          >
            {generatedCerts.map((cert) => {
              const cardDeptOptions = mergeDepartmentOption(
                departments,
                cert.department
              );

              return (
                <div
                  key={cert.certificateNumber}
                  style={{
                    border: "1px solid #cbd5e1",
                    borderRadius: "12px",
                    padding: "14px",
                    background: "#f8fafc",
                    display: "flex",
                    flexDirection: "column",
                    gap: "12px",
                  }}
                >
                  {/* Certificate Meta & Mail Status Header */}
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      gap: "10px",
                      flexWrap: "wrap",
                    }}
                  >
                    <div>
                      <div
                        style={{
                          fontSize: "14px",
                          fontWeight: "800",
                          color: "#0f172a",
                        }}
                      >
                        {cert.studentName}
                      </div>
                      <div
                        style={{
                          fontSize: "12px",
                          color: "#2563eb",
                          fontWeight: "600",
                          display: "flex",
                          alignItems: "center",
                          gap: "4px",
                        }}
                      >
                        <Mail size={12} />
                        {cert.email}
                      </div>
                      <div
                        style={{
                          fontSize: "11.5px",
                          color: "#475569",
                          marginTop: "2px",
                        }}
                      >
                        {cert.bootcampTitle} • {cert.fromDate} to {cert.toDate}
                      </div>
                    </div>

                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "flex-end",
                        gap: "4px",
                      }}
                    >
                      <span
                        style={{
                          fontFamily: "monospace",
                          fontSize: "11.5px",
                          fontWeight: "700",
                          background: "#eff6ff",
                          color: "#1e3a8a",
                          padding: "3px 8px",
                          borderRadius: "6px",
                        }}
                      >
                        {cert.certificateNumber}
                      </span>

                      <span
                        style={{
                          fontSize: "11px",
                          fontWeight: "700",
                          padding: "2px 8px",
                          borderRadius: "10px",
                          background: cert.deptUpdatedAfterSend
                            ? "#fef3c7"
                            : cert.mailStatus === "sent"
                              ? "#dcfce7"
                              : cert.mailStatus === "error"
                                ? "#fee2e2"
                                : cert.mailStatus === "sending"
                                  ? "#dbeafe"
                                  : "#f1f5f9",
                          color: cert.deptUpdatedAfterSend
                            ? "#92400e"
                            : cert.mailStatus === "sent"
                              ? "#166534"
                              : cert.mailStatus === "error"
                                ? "#b91c1c"
                                : cert.mailStatus === "sending"
                                  ? "#1d4ed8"
                                  : "#475569",
                        }}
                      >
                        {cert.deptUpdatedAfterSend
                          ? "Dept Changed — Resend Recommended"
                          : cert.mailStatus === "sent"
                            ? "✓ Sent"
                            : cert.mailStatus === "error"
                              ? `✕ ${cert.mailMessage || "Failed"}`
                              : cert.mailStatus === "sending"
                                ? "Sending..."
                                : "Ready — Verify & Send"}
                      </span>
                    </div>
                  </div>

                  {/* Per-Student Department Dropdown right inside Preview & Review */}
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      background: "#ffffff",
                      border: "1px solid #bfdbfe",
                      borderRadius: "8px",
                      padding: "7px 10px",
                      flexWrap: "wrap",
                    }}
                  >
                    <Building2 size={14} color="#1d4ed8" />
                    <label
                      htmlFor={`dept-review-${cert.certificateNumber}`}
                      style={{
                        fontSize: "11.5px",
                        fontWeight: "700",
                        color: "#1e3a8a",
                        whiteSpace: "nowrap",
                      }}
                    >
                      Department:
                    </label>
                    <select
                      id={`dept-review-${cert.certificateNumber}`}
                      value={cert.department}
                      onChange={(e) =>
                        handlePreviewDepartmentChange(
                          cert.certificateNumber,
                          e.target.value
                        )
                      }
                      style={{
                        flex: 1,
                        minWidth: "200px",
                        padding: "5px 8px",
                        borderRadius: "6px",
                        border: "1px solid #cbd5e1",
                        fontSize: "12px",
                        fontWeight: "600",
                        color: "#0f172a",
                        background: "#f8fafc",
                      }}
                    >
                      {cardDeptOptions.map((dept) => (
                        <option key={dept.id || dept.name} value={dept.name}>
                          {dept.name}
                        </option>
                      ))}
                    </select>
                    {updatingDeptId === cert.certificateNumber && (
                      <span
                        style={{
                          fontSize: "11px",
                          color: "#2563eb",
                          fontWeight: "600",
                        }}
                      >
                        Saving...
                      </span>
                    )}
                  </div>

                  {/* Live Certificate Preview Canvas */}
                  <div style={{ display: "flex", justifyContent: "center" }}>
                    <BootcampCertificateTemplate
                      ref={(el) => {
                        if (el) certRefs.current[cert.certificateNumber] = el;
                      }}
                      onQrClick={() =>
                        window.open(
                          cert.verificationUrl,
                          "_blank",
                          "noopener,noreferrer"
                        )
                      }
                      data={{
                        contentHtml: cert.contentHtml,
                        studentName: cert.studentName,
                        certificateNumber: cert.certificateNumber,
                        fontSizePt: cert.fontSizePt,
                        textColor: cert.textColor,
                        verificationUrl: cert.verificationUrl,
                        rollNumber: cert.rollNumber,
                        domain: cert.domain,
                        department: cert.department,
                        bootcampTitle: cert.bootcampTitle,
                      }}
                    />
                  </div>

                  {/* Card Footer Actions */}
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: "8px",
                    }}
                  >
                    <a
                      href={cert.verificationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "4px",
                        fontSize: "11.5px",
                        fontWeight: "600",
                        color: "#1e40af",
                        textDecoration: "none",
                      }}
                    >
                      <ExternalLink size={12} />
                      Verify QR Link
                    </a>

                    <div
                      style={{
                        display: "flex",
                        gap: "6px",
                        flexWrap: "wrap",
                      }}
                    >
                      <button
                        type="button"
                        disabled={busyCertId === cert.certificateNumber}
                        onClick={() => handleDownloadSingleJpeg(cert)}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "4px",
                          padding: "5px 10px",
                          borderRadius: "6px",
                          border: "1px solid #cbd5e1",
                          background: "#ffffff",
                          color: "#334155",
                          fontSize: "11.5px",
                          fontWeight: "600",
                          cursor: "pointer",
                        }}
                      >
                        <Download size={12} />
                        JPEG
                      </button>
                      <button
                        type="button"
                        disabled={busyCertId === cert.certificateNumber}
                        onClick={() => handleDownloadSingleWebp(cert)}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "4px",
                          padding: "5px 10px",
                          borderRadius: "6px",
                          border: "1px solid #cbd5e1",
                          background: "#ffffff",
                          color: "#334155",
                          fontSize: "11.5px",
                          fontWeight: "600",
                          cursor: "pointer",
                        }}
                      >
                        <Download size={12} />
                        WebP
                      </button>
                      <button
                        type="button"
                        disabled={busyCertId === cert.certificateNumber}
                        onClick={() => handleDownloadSinglePdf(cert)}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "4px",
                          padding: "5px 10px",
                          borderRadius: "6px",
                          border: "1px solid #cbd5e1",
                          background: "#ffffff",
                          color: "#334155",
                          fontSize: "11.5px",
                          fontWeight: "600",
                          cursor: "pointer",
                        }}
                      >
                        <Printer size={12} />
                        PDF
                      </button>
                      <button
                        type="button"
                        disabled={isSendingAll || cert.mailStatus === "sending"}
                        onClick={() => sendSingleCertificateMail(cert)}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "4px",
                          padding: "5px 10px",
                          borderRadius: "6px",
                          border: "1px solid #86efac",
                          background:
                            cert.mailStatus === "sent" &&
                            !cert.deptUpdatedAfterSend
                              ? "#f0fdf4"
                              : "#059669",
                          color:
                            cert.mailStatus === "sent" &&
                            !cert.deptUpdatedAfterSend
                              ? "#166534"
                              : "#ffffff",
                          fontSize: "11.5px",
                          fontWeight: "700",
                          cursor:
                            isSendingAll || cert.mailStatus === "sending"
                              ? "not-allowed"
                              : "pointer",
                        }}
                      >
                        {cert.mailStatus === "sent" ? (
                          <RefreshCw size={12} />
                        ) : (
                          <Send size={12} />
                        )}
                        {cert.mailStatus === "sent" ? "Resend" : "Send Mail"}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
