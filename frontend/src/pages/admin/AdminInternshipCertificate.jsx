import React, { useState, useEffect, useRef } from "react";
import {
  GraduationCap,
  Award,
  Search,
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
  Mail,
  User,
  Trash2,
  RotateCcw,
  Send,
  Sliders,
  FileSpreadsheet,
  Check,
  Loader2,
  Maximize2,
  Bold,
  Italic,
  Underline,
  Type,
  FileText,
  AlignJustify,
  Palette,
  ExternalLink,
  Settings,
  Globe,
  Wifi,
  RefreshCw,
  AlertCircle,
  Copy,
  Users
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import Card from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import PageHeader from "../../components/ui/PageHeader";
import InternshipCertificateTemplate from "../../components/InternshipCertificateTemplate";
import InternshipProjectBatchSection from "../../components/InternshipProjectBatchSection";
import API_BASE_URL, { getCertificateVerificationUrl } from "../../config/api";
import {
  STYLE_META_REGEX,
  parseCertificateStyle,
  embedCertificateStyle,
  captureCertificateJpeg,
  captureCertificateWebp,
  downloadCertificatePdfFromNode,
} from "../../utils/internshipCertificateUtils";
import { downloadGeneralCertificatesZip, waitForRender } from "../../utils/bulkZipDownload";

const DEFAULT_CONTENT_HTML = `This is to certify that <b>ADITYA S. NAIR</b> of <b>Vel Tech High Tech Dr. Rangarajan Dr. Sakunthala Engineering College</b>, Department of <b>Computer Science & Engineering</b>, has successfully completed the internship in <span style="color: #7e22ce;"><b>EMBEDDED SYSTEMS & IOT</b></span> from <b>10-01-2026</b> to <b>10-03-2026</b>. During the internship, the student demonstrated dedication, enthusiasm, and professional commitment while acquiring practical knowledge and hands-on experience in the relevant domain.`;

// Curated academic & certificate color palette
const COLOR_SWATCHES = [
  { name: "Deep Navy", value: "#1e3a8a" },
  { name: "AICTE Blue", value: "#2563eb" },
  { name: "Lab Purple", value: "#7e22ce" },
  { name: "Emerald Green", value: "#059669" },
  { name: "Crimson Red", value: "#dc2626" },
  { name: "Amber Gold", value: "#d97706" },
  { name: "Slate Charcoal", value: "#0f172a" },
];

// Utility to extract student name from the first bold tag in HTML
const extractStudentName = (html) => {
  if (!html) return "";
  const certB = html.match(/This is to certify that\s*<b[^>]*>(.*?)<\/b>/i);
  if (certB && certB[1]) {
    return certB[1].replace(/<[^>]+>/g, "").trim();
  }
  const match = html.match(/<(?:b|strong)[^>]*>(.*?)<\/(?:b|strong)>/i);
  if (match && match[1]) {
    return match[1].replace(/<[^>]+>/g, "").trim();
  }
  return "";
};

// Utility to extract department name from HTML content
const extractDepartment = (html) => {
  if (!html) return "Computer Science & Engineering";
  const match =
    html.match(/Department\s+of\s*<(?:b|strong)[^>]*>(.*?)<\/(?:b|strong)>/i) ||
    html.match(/Department\s+of\s+([^,<\.]+)/i);
  if (match && match[1]) {
    return match[1].replace(/<[^>]+>/g, "").trim();
  }
  return "Computer Science & Engineering";
};

// Utility to extract domain from HTML content
const extractDomain = (html) => {
  if (!html) return "Embedded Systems & IoT";
  const match =
    html.match(/internship\s+in\s*(?:<[^>]+>\s*)*<(?:b|strong)[^>]*>(.*?)<\/(?:b|strong)>/i) ||
    html.match(/internship\s+in\s+([^,<\.]+)/i);
  if (match && match[1]) {
    return match[1].replace(/<[^>]+>/g, "").trim();
  }
  return "Embedded Systems & IoT";
};

// Utility to extract dates from HTML content
const extractDates = (html) => {
  const result = { startDate: "", endDate: "" };
  if (!html) return result;
  const match =
    html.match(/from\s*<(?:b|strong)[^>]*>(.*?)<\/(?:b|strong)>\s*to\s*<(?:b|strong)[^>]*>(.*?)<\/(?:b|strong)>/i) ||
    html.match(/from\s+([0-9]{2}[\-\/][0-9]{2}[\-\/][0-9]{4})\s+to\s+([0-9]{2}[\-\/][0-9]{2}[\-\/][0-9]{4})/i);
  if (match) {
    result.startDate = match[1].replace(/<[^>]+>/g, "").trim();
    result.endDate = match[2].replace(/<[^>]+>/g, "").trim();
  }
  return result;
};

// Utility to update student name inside HTML content dynamically while preserving all colors and formatting
const updateContentWithNewName = (html, oldName, newName) => {
  if (!html || !html.trim()) {
    return `This is to certify that <b>${newName}</b> of <b>Vel Tech High Tech Dr. Rangarajan Dr. Sakunthala Engineering College</b>, Department of <b>Computer Science & Engineering</b>, has successfully completed the internship in <span style="color: #7e22ce;"><b>EMBEDDED SYSTEMS & IOT</b></span> from <b>10-01-2026</b> to <b>10-03-2026</b>. During the internship, the student demonstrated dedication, enthusiasm, and professional commitment while acquiring practical knowledge and hands-on experience in the relevant domain.`;
  }

  // Anchor strictly to the student name between "This is to certify that" and "of / ,"
  // This preserves any opening/closing tags like <b>, <font color="...">, <span style="...">!
  const certifyRegex = /(This is to certify that\s*)((?:<[^>]+>\s*)*)([\s\S]*?)((?:\s*<\/[^>]+>)*)(\s+of\b|\s*,)/i;
  if (certifyRegex.test(html)) {
    return html.replace(certifyRegex, `$1$2${newName}$4$5`);
  }

  // Fallback: If "of" is not present, match first bold tag content
  const firstBRegex = /(<b[^>]*>)((?:<[^>]+>\s*)*)([\s\S]*?)((?:\s*<\/[^>]+>)*)(<\/b>)/i;
  if (firstBRegex.test(html)) {
    return html.replace(firstBRegex, `$1$2${newName}$4$5`);
  }

  return html;
};

export default function AdminInternshipCertificate() {
  const certCanvasRef = useRef(null);
  const editorRef = useRef(null);
  const isInternalEdit = useRef(false);

  // Active view: "studio" (interactive builder) or "registry" (table view)
  const [activeTab, setActiveTab] = useState("studio");

  // Form state with single rich content body & colors
  const [formData, setFormData] = useState({
    contentHtml: DEFAULT_CONTENT_HTML,
    studentName: "Aditya S. Nair",
    rollNumber: "22VH1A0501",
    email: "aditya.nair@veltech.edu.in",
    certificateNumber: "VTHT-IDEA-INT-2026-0101",
    fontSizePt: 17, // Recommended 16-18 pt standard
    textColor: "#1e293b", // Base paragraph text color
  });

  // Floating Bold/Color selection toolbar state
  const [selectionPopup, setSelectionPopup] = useState({
    visible: false,
    x: 0,
    y: 0,
    text: "",
  });

  // Saved records from MySQL database table `internship_certificates`
  const [issuedRecords, setIssuedRecords] = useState([]);
  const [isLoadingRecords, setIsLoadingRecords] = useState(false);

  // UI action states
  const [searchTerm, setSearchTerm] = useState("");
  const [isGeneratingJpeg, setIsGeneratingJpeg] = useState(false);
  const [isDownloadingAll, setIsDownloadingAll] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState("");
  const [zipCaptureRecord, setZipCaptureRecord] = useState(null);
  const zipCaptureRef = useRef(null);
  const [isMailing, setIsMailing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [emailStatus, setEmailStatus] = useState(null); // { type: 'success' | 'error', message: string }
  const [issueAlert, setIssueAlert] = useState(null); // { type: 'success' | 'error', message: string, certNumber?: string, studentName?: string }
  const [showQrSettings, setShowQrSettings] = useState(false);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [previewModalRecord, setPreviewModalRecord] = useState(null);

  // Verification host configuration (defaults to official live domain)
  const [verificationHost, setVerificationHost] = useState(() => {
    try {
      const saved = localStorage.getItem("aicte_verification_host");
      if (saved && saved.trim()) {
        const isLoopback = saved.includes("localhost") || saved.includes("127.0.0.1");
        const isLocalIp = saved.includes("150.50.") || isLoopback;
        const isLive = typeof window !== "undefined" && window.location.hostname.includes("velhightech.com");
        // Ignore stale localhost/127.0.0.1 so mobile QR scans always resolve to a reachable host
        if (!isLoopback && (!isLive || !isLocalIp)) return saved.trim();
      }
      return "https://aicteidealab.velhightech.com";
    } catch (e) {
      return "https://aicteidealab.velhightech.com";
    }
  });

  // Dynamically computed verification URL for the active certificate
  const currentVerificationUrl = getCertificateVerificationUrl(
    formData.certificateNumber,
    formData.studentName,
    {
      rollNumber: formData.rollNumber,
      domain: extractDomain(formData.contentHtml),
      department: extractDepartment(formData.contentHtml),
    },
    verificationHost
  );

  // Synchronize editor innerHTML on initial load
  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== formData.contentHtml) {
      editorRef.current.innerHTML = formData.contentHtml;
    }
  }, []);

  // Fetch verified records from backend database
  const fetchRecords = async () => {
    try {
      setIsLoadingRecords(true);
      const res = await fetch(`${API_BASE_URL}/api/certificates/internship_list.php`);
      const data = await res.json();
      if (data.status === "success" && Array.isArray(data.data)) {
        const mapped = data.data.map((item) => {
          const parsedStyle = parseCertificateStyle(
            item.certificate_content || "",
            item.font_size_pt,
            item.text_color
          );
          return {
            id: item.id,
            studentName: item.student_name || extractStudentName(parsedStyle.cleanHtml) || "Student",
            rollNumber: item.roll_number || "",
            email: item.email || "",
            department: item.department || extractDepartment(parsedStyle.cleanHtml),
            domain: item.domain || extractDomain(parsedStyle.cleanHtml),
            startDate: item.start_date || extractDates(parsedStyle.cleanHtml).startDate,
            endDate: item.end_date || extractDates(parsedStyle.cleanHtml).endDate,
            projectName: item.project_name || "",
            contentHtml: parsedStyle.cleanHtml,
            certificateNumber: item.certificate_number,
            fontSizePt: parsedStyle.fontSizePt,
            textColor: parsedStyle.textColor,
            status: item.status || "Issued",
            issueDate: item.issued_at ? item.issued_at.split(" ")[0] : (item.created_at ? item.created_at.split(" ")[0] : new Date().toISOString().split("T")[0]),
          };
        });
        setIssuedRecords(mapped);
      }
    } catch (err) {
      console.warn("Could not fetch records from database, fallback:", err);
    } finally {
      setIsLoadingRecords(false);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, []);

  // Handle Form Field Change
  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  // Content Editable Input Handler
  const handleEditorInput = (e) => {
    isInternalEdit.current = true;
    const html = e.currentTarget.innerHTML;
    const detectedName = extractStudentName(html);
    setFormData((prev) => ({
      ...prev,
      contentHtml: html,
      studentName: detectedName || prev.studentName,
    }));
  };

  // Live synchronization: When typing into Candidate Name field,
  // update contentHtml, editorRef, and certificate canvas simultaneously!
  const handleStudentNameChange = (newName) => {
    isInternalEdit.current = true;
    setFormData((prev) => {
      const updatedHtml = updateContentWithNewName(prev.contentHtml, prev.studentName, newName);
      if (editorRef.current && editorRef.current.innerHTML !== updatedHtml) {
        editorRef.current.innerHTML = updatedHtml;
      }
      return {
        ...prev,
        studentName: newName,
        contentHtml: updatedHtml,
      };
    });
  };

  // Floating Selection Toolbar Logic: Detect text selection inside the editor
  const updateSelectionPopup = () => {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed || !editorRef.current) {
      setSelectionPopup((prev) => (prev.visible ? { visible: false, x: 0, y: 0, text: "" } : prev));
      return;
    }

    if (!editorRef.current.contains(selection.anchorNode)) {
      setSelectionPopup((prev) => (prev.visible ? { visible: false, x: 0, y: 0, text: "" } : prev));
      return;
    }

    const text = selection.toString().trim();
    if (text.length === 0) {
      setSelectionPopup((prev) => (prev.visible ? { visible: false, x: 0, y: 0, text: "" } : prev));
      return;
    }

    try {
      const range = selection.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      setSelectionPopup({
        visible: true,
        x: rect.left + rect.width / 2,
        y: Math.max(10, rect.top - 8),
        text,
      });
    } catch (e) {
      // Ignore range errors
    }
  };

  // Format Command Applier (Bold, Italic, Underline, etc.)
  const applyFormat = (command, value = null) => {
    if (!editorRef.current) return;
    editorRef.current.focus();
    document.execCommand(command, false, value);
    const updatedHtml = editorRef.current.innerHTML;
    isInternalEdit.current = true;
    const detectedName = extractStudentName(updatedHtml);
    setFormData((prev) => ({
      ...prev,
      contentHtml: updatedHtml,
      studentName: detectedName || prev.studentName,
    }));
    setTimeout(updateSelectionPopup, 50);
  };

  // Apply Text Color to Highlighted Selection
  const applyTextColor = (colorHex) => {
    if (!editorRef.current) return;
    editorRef.current.focus();
    document.execCommand("foreColor", false, colorHex);
    const updatedHtml = editorRef.current.innerHTML;
    isInternalEdit.current = true;
    const detectedName = extractStudentName(updatedHtml);
    setFormData((prev) => ({
      ...prev,
      contentHtml: updatedHtml,
      studentName: detectedName || prev.studentName,
    }));
    setTimeout(updateSelectionPopup, 50);
  };

  // Generate Unique Certificate Number
  const generateNewCertNo = () => {
    const randomHex = Math.floor(1000 + Math.random() * 9000);
    handleChange("certificateNumber", `VTHT-IDEA-INT-2026-${randomHex}`);
  };

  // Quick Sample Fill
  const handleQuickSample = () => {
    setFormData({
      contentHtml: DEFAULT_CONTENT_HTML,
      studentName: "Aditya S. Nair",
      rollNumber: "22VH1A0501",
      email: "aditya.nair@veltech.edu.in",
      certificateNumber: `VTHT-IDEA-INT-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      fontSizePt: 17,
      textColor: "#1e293b",
    });
    if (editorRef.current) {
      editorRef.current.innerHTML = DEFAULT_CONTENT_HTML;
    }
    setEmailStatus(null);
  };

  // Reset / Clear Box
  const handleClearForm = () => {
    const emptyContent = "";
    setFormData({
      contentHtml: emptyContent,
      studentName: "",
      rollNumber: "",
      email: "",
      certificateNumber: `VTHT-IDEA-INT-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      fontSizePt: 17,
      textColor: "#1e293b",
    });
    if (editorRef.current) {
      editorRef.current.innerHTML = emptyContent;
      editorRef.current.focus();
    }
    setSelectionPopup({ visible: false, x: 0, y: 0, text: "" });
    setEmailStatus(null);
  };

  // Central function: Issue and save certificate to database
  const saveAndIssueCertificate = async (trigger = "save") => {
    const certNum = (formData.certificateNumber || "").trim();
    const resolvedName = (formData.studentName || extractStudentName(formData.contentHtml) || "").trim();

    if (!certNum) {
      alert("Please enter or generate a Certificate ID before issuing.");
      return false;
    }
    if (!resolvedName) {
      alert("Please specify the candidate's full name before issuing.");
      return false;
    }

    const resolvedDept = extractDepartment(formData.contentHtml);
    const resolvedDomain = extractDomain(formData.contentHtml);
    const { startDate, endDate } = extractDates(formData.contentHtml);
    const selectedFontSizePt = Number(formData.fontSizePt) || 17;
    const selectedTextColor = formData.textColor || "#1e293b";
    const cleanContentHtml = (formData.contentHtml || "").replace(STYLE_META_REGEX, "").trim();
    const storedContentHtml = embedCertificateStyle(cleanContentHtml, selectedFontSizePt, selectedTextColor);

    try {
      setIsSaving(true);
      const response = await fetch(`${API_BASE_URL}/api/certificates/save_internship_certificate.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          certificate_number: certNum,
          student_name: resolvedName,
          roll_number: formData.rollNumber || "",
          email: formData.email || "",
          certificate_content: storedContentHtml,
          institution: "Vel Tech High Tech Dr. Rangarajan Dr. Sakunthala Engineering College",
          department: resolvedDept,
          domain: resolvedDomain,
          start_date: startDate,
          end_date: endDate,
          font_size_pt: selectedFontSizePt,
          text_color: selectedTextColor,
          status: "Issued",
        }),
      });

      const resData = await response.json();
      if (resData.status === "success") {
        const newRecord = {
          id: `INT-${Date.now()}`,
          studentName: resolvedName,
          rollNumber: formData.rollNumber || "",
          email: formData.email || "",
          certificateNumber: certNum,
          contentHtml: cleanContentHtml,
          fontSizePt: selectedFontSizePt,
          textColor: selectedTextColor,
          status: "Issued",
          issueDate: new Date().toISOString().split("T")[0],
        };

        setIssuedRecords((prev) => {
          const existingIndex = prev.findIndex((r) => r.certificateNumber === certNum);
          if (existingIndex >= 0) {
            const updated = [...prev];
            updated[existingIndex] = newRecord;
            return updated;
          }
          return [newRecord, ...prev];
        });

        // Sync fresh records from database
        fetchRecords();

        setIssueAlert({
          type: "success",
          message: `Certificate ${certNum} for "${resolvedName}" has been successfully issued and saved in the database!`,
          certNumber: certNum,
          studentName: resolvedName,
        });

        return true;
      } else {
        alert(`Notice: ${resData.message || "Failed to save to database"}`);
        return false;
      }
    } catch (err) {
      console.error("Save certificate error:", err);
      alert("Network or database error occurred while saving the certificate.");
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  // Helper to advance form to next student with new unique ID
  const handleNextStudent = () => {
    const nextHex = Math.floor(1000 + Math.random() * 9000);
    const newCertId = `VTHT-IDEA-INT-2026-${nextHex}`;
    const nextHtml = updateContentWithNewName(formData.contentHtml, formData.studentName, "");
    setFormData((prev) => ({
      ...prev,
      studentName: "",
      rollNumber: "",
      email: "",
      certificateNumber: newCertId,
      contentHtml: nextHtml,
    }));
    if (editorRef.current) {
      editorRef.current.innerHTML = nextHtml;
      editorRef.current.focus();
    }
    setIssueAlert(null);
    setEmailStatus(null);
  };

  // 1. Download as JPEG (Saves to database first)
  const handleDownloadJpeg = async () => {
    if (!certCanvasRef.current) return;
    try {
      setIsGeneratingJpeg(true);
      const saved = await saveAndIssueCertificate("download_jpeg");
      if (!saved) return;

      const dataUrl = await captureCertificateJpeg(certCanvasRef.current, {
        quality: 0.98,
        targetWidth: 2048,
      });
      const resolvedName = formData.studentName || extractStudentName(formData.contentHtml) || "Candidate";
      const safeName = resolvedName.trim().replace(/[^a-zA-Z0-9_-]/g, "_");
      const link = document.createElement("a");
      link.download = `Internship_Certificate_${safeName}_${formData.certificateNumber}.jpg`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error("Failed to generate JPEG image:", err);
      alert("Error generating certificate image. Please check console.");
    } finally {
      setIsGeneratingJpeg(false);
    }
  };

  // 1b. Download as high-resolution WebP (Saves to database first)
  const handleDownloadWebp = async () => {
    if (!certCanvasRef.current) return;
    try {
      setIsGeneratingJpeg(true);
      const saved = await saveAndIssueCertificate("download_webp");
      if (!saved) return;

      const dataUrl = await captureCertificateWebp(certCanvasRef.current, {
        quality: 0.98,
        targetWidth: 2048,
      });
      const resolvedName = formData.studentName || extractStudentName(formData.contentHtml) || "Candidate";
      const safeName = resolvedName.trim().replace(/[^a-zA-Z0-9_-]/g, "_");
      const link = document.createElement("a");
      link.download = `Internship_Certificate_${safeName}_${formData.certificateNumber}.webp`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error("Failed to generate WebP image:", err);
      alert(err.message || "Error generating WebP certificate image.");
    } finally {
      setIsGeneratingJpeg(false);
    }
  };

  // 2. Download as PDF (Saves to database first, then generates real downloadable PDF via backend FPDF)
  const handleDownloadPdf = async () => {
    if (!certCanvasRef.current) return;
    try {
      setIsGeneratingJpeg(true);
      const saved = await saveAndIssueCertificate("download_pdf");
      if (!saved) return;

      const resolvedName = formData.studentName || extractStudentName(formData.contentHtml) || "Candidate";
      await downloadCertificatePdfFromNode({
        node: certCanvasRef.current,
        studentName: resolvedName,
        certificateNumber: formData.certificateNumber,
      });
    } catch (err) {
      console.error("PDF generation failed:", err);
      alert("Failed to download PDF. Please check your backend connection and try again.");
    } finally {
      setIsGeneratingJpeg(false);
    }
  };

  // 3. Mail Certificate to Student (Saves to database first)
  const handleSendEmail = async () => {
    if (!formData.email || !formData.email.includes("@")) {
      alert("Please enter a valid student email address below the content box to deliver the certificate.");
      return;
    }
    if (!certCanvasRef.current) return;

    try {
      setIsMailing(true);
      setEmailStatus(null);

      const saved = await saveAndIssueCertificate("mail");
      if (!saved) return;

      // Generate high-resolution image dataUrl
      const dataUrl = await captureCertificateJpeg(certCanvasRef.current, {
        quality: 0.97,
        targetWidth: 2048,
      });

      const resolvedName = formData.studentName || extractStudentName(formData.contentHtml) || "Student";
      const { startDate, endDate } = extractDates(formData.contentHtml);

      const response = await fetch(`${API_BASE_URL}/api/certificates/mail_internship_certificate.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formData.email,
          student_name: resolvedName,
          certificate_number: formData.certificateNumber,
          domain: extractDomain(formData.contentHtml) || "Internship Program",
          organization: "AICTE IDEA LAB, Vel Tech High Tech",
          from_date: startDate,
          to_date: endDate,
          image_base64: dataUrl,
        }),
      });

      const result = await response.json();
      if (result.status === "success") {
        setEmailStatus({ type: "success", message: result.message || "Certificate successfully emailed to candidate!" });
      } else {
        setEmailStatus({ type: "error", message: result.message || "Failed to deliver email." });
      }
    } catch (err) {
      console.error("Email send error:", err);
      setEmailStatus({ type: "error", message: "Network error occurred while connecting to mail service." });
    } finally {
      setIsMailing(false);
    }
  };

  // 4. Save Record to Database & Registry (Primary Issue Action)
  const handleSaveToRegistry = async () => {
    await saveAndIssueCertificate("issue");
  };

  // Load record back into Studio for editing
  const handleLoadRecord = (record) => {
    const rawContent = record.contentHtml || `This is to certify that <b>${record.studentName || "ADITYA S. NAIR"}</b> has successfully completed the internship program at AICTE IDEA LAB.`;
    const parsedStyle = parseCertificateStyle(rawContent, record.fontSizePt, record.textColor);

    setFormData({
      contentHtml: parsedStyle.cleanHtml,
      studentName: record.studentName || extractStudentName(parsedStyle.cleanHtml) || "",
      rollNumber: record.rollNumber || "",
      email: record.email || "",
      certificateNumber: record.certificateNumber || `VTHT-IDEA-INT-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      fontSizePt: parsedStyle.fontSizePt,
      textColor: parsedStyle.textColor,
    });

    if (editorRef.current) {
      editorRef.current.innerHTML = parsedStyle.cleanHtml;
    }

    setActiveTab("studio");
    setEmailStatus(null);
  };

  // Delete Record from Database and Registry
  const handleDeleteRecord = async (record) => {
    const recId = record.id;
    const certNum = record.certificateNumber;

    if (window.confirm(`Are you sure you want to delete certificate ${certNum} from the database?`)) {
      try {
        await fetch(`${API_BASE_URL}/api/certificates/delete_internship_certificate.php`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: recId, certificate_number: certNum }),
        });
      } catch (err) {
        console.warn("Delete request error:", err);
      }
      setIssuedRecords((prev) => prev.filter((r) => r.id !== recId && r.certificateNumber !== certNum));
    }
  };

  // Download all issued internship certificates (PDFs + Excel .xlsx) as a single ZIP
  const handleDownloadAllZip = async (recordsToExport) => {
    const targets = (recordsToExport || issuedRecords).filter(
      (r) => (r.status || "Issued") === "Issued"
    );
    if (targets.length === 0) {
      alert("No issued internship certificates available to download.");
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
            quality: 0.92,
            targetWidth: 1600,
          });
        }

        const dates = extractDates(rec.contentHtml);
        payloadItems.push({
          certificate_number: rec.certificateNumber,
          student_name: rec.studentName,
          roll_number: rec.rollNumber || "",
          email: rec.email || "",
          department: rec.department || extractDepartment(rec.contentHtml),
          project_name: rec.projectName || "",
          domain: rec.domain || extractDomain(rec.contentHtml),
          start_date: rec.startDate || dates.startDate || "",
          end_date: rec.endDate || dates.endDate || "",
          issue_date: rec.issueDate || "",
          status: rec.status || "Issued",
          image_base64: imageBase64,
        });
      }

      setZipCaptureRecord(null);
      setDownloadProgress("Building ZIP...");
      await downloadGeneralCertificatesZip({
        section: "internship",
        items: payloadItems,
      });
    } catch (err) {
      console.error("Internship bulk ZIP error:", err);
      alert("Failed to download ZIP: " + (err.message || "Unknown error"));
    } finally {
      setZipCaptureRecord(null);
      setIsDownloadingAll(false);
      setDownloadProgress("");
    }
  };

  const filteredRecords = issuedRecords.filter((r) => {
    const q = searchTerm.toLowerCase();
    const matchesSearch =
      (r.studentName && r.studentName.toLowerCase().includes(q)) ||
      (r.projectName && r.projectName.toLowerCase().includes(q)) ||
      (r.rollNumber && r.rollNumber.toLowerCase().includes(q)) ||
      (r.certificateNumber && r.certificateNumber.toLowerCase().includes(q)) ||
      (r.contentHtml && r.contentHtml.toLowerCase().includes(q));

    return matchesSearch;
  });

  return (
    <div style={{ paddingBottom: "50px" }}>
      {/* ================= FLOATING SELECTION BOLD & COLOR POPUP ================= */}
      {selectionPopup.visible && (
        <div
          style={{
            position: "fixed",
            left: `${selectionPopup.x}px`,
            top: `${selectionPopup.y}px`,
            transform: "translate(-50%, -100%)",
            zIndex: 9999,
            background: "#0f172a",
            color: "#ffffff",
            borderRadius: "10px",
            padding: "5px 10px",
            boxShadow: "0 14px 35px -4px rgba(0, 0, 0, 0.4), 0 4px 6px -2px rgba(0, 0, 0, 0.25)",
            display: "flex",
            alignItems: "center",
            gap: "6px",
            animation: "fadeIn 0.15s ease-out",
          }}
        >
          {/* Bold Button */}
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault(); // Prevents losing text selection
              applyFormat("bold");
            }}
            title="Make Bold (Ctrl+B)"
            style={{
              background: "#2563eb",
              color: "#ffffff",
              border: "none",
              borderRadius: "6px",
              padding: "5px 10px",
              fontSize: "12px",
              fontWeight: "700",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "4px",
            }}
          >
            <Bold size={13} strokeWidth={3} />
            <span>Bold</span>
          </button>

          {/* Italic */}
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              applyFormat("italic");
            }}
            title="Italic (Ctrl+I)"
            style={{
              background: "rgba(255, 255, 255, 0.12)",
              color: "#ffffff",
              border: "none",
              borderRadius: "5px",
              padding: "5px 8px",
              fontSize: "12px",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
            }}
          >
            <Italic size={13} />
          </button>

          {/* Underline */}
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              applyFormat("underline");
            }}
            title="Underline (Ctrl+U)"
            style={{
              background: "rgba(255, 255, 255, 0.12)",
              color: "#ffffff",
              border: "none",
              borderRadius: "5px",
              padding: "5px 8px",
              fontSize: "12px",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
            }}
          >
            <Underline size={13} />
          </button>

          {/* Divider */}
          <span style={{ width: "1px", height: "18px", background: "rgba(255, 255, 255, 0.2)", margin: "0 2px" }} />

          {/* Color Palette Swatches on Selection */}
          <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
            {COLOR_SWATCHES.map((c) => (
              <button
                key={c.name}
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  applyTextColor(c.value);
                }}
                title={`Text Color: ${c.name}`}
                style={{
                  width: "16px",
                  height: "16px",
                  borderRadius: "50%",
                  backgroundColor: c.value,
                  border: "1.5px solid rgba(255,255,255,0.8)",
                  cursor: "pointer",
                  padding: 0,
                  transition: "transform 0.1s ease",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.25)")}
                onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
              />
            ))}

            {/* Custom Color Input */}
            <label
              title="Custom Highlight Color"
              style={{
                position: "relative",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: "20px",
                height: "20px",
                cursor: "pointer",
                background: "rgba(255,255,255,0.12)",
                borderRadius: "4px",
              }}
            >
              <Palette size={13} color="#94a3b8" />
              <input
                type="color"
                onChange={(e) => applyTextColor(e.target.value)}
                style={{
                  position: "absolute",
                  opacity: 0,
                  width: "100%",
                  height: "100%",
                  cursor: "pointer",
                }}
              />
            </label>
          </div>
        </div>
      )}

      {/* Page Title & Navigation Tabs */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "16px", marginBottom: "20px" }}>
        <PageHeader
          title="General Certificates — Internship Studio"
          subtitle="Type full certificate content in a single text box with academic justification, bold text, custom text colors, live preview, PDF/JPEG download, and automated email delivery."
        />

        {/* Tab Buttons */}
        <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
          <button
            type="button"
            disabled={isDownloadingAll || issuedRecords.filter((r) => (r.status || "Issued") === "Issued").length === 0}
            onClick={() => handleDownloadAllZip(issuedRecords)}
            title="Download all issued internship certificates (PDFs) + student details (Excel .xlsx) as ZIP"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              padding: "9px 14px",
              borderRadius: "9px",
              border: "none",
              fontSize: "13px",
              fontWeight: "700",
              cursor: isDownloadingAll || issuedRecords.length === 0 ? "not-allowed" : "pointer",
              background: isDownloadingAll || issuedRecords.length === 0 ? "#94a3b8" : "linear-gradient(135deg, #059669 0%, #047857 100%)",
              color: "#ffffff",
              boxShadow: "0 2px 8px rgba(5, 150, 105, 0.25)",
            }}
          >
            {isDownloadingAll ? <Loader2 size={15} className="animate-spin" /> : <Download size={15} />}
            {isDownloadingAll ? downloadProgress || "Building ZIP..." : `Download All (${issuedRecords.filter((r) => (r.status || "Issued") === "Issued").length})`}
          </button>

        <div style={{ display: "flex", background: "#f1f5f9", padding: "4px", borderRadius: "10px", gap: "4px", flexWrap: "wrap" }}>
          <button
            onClick={() => setActiveTab("studio")}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              padding: "8px 16px",
              borderRadius: "8px",
              border: "none",
              fontSize: "13px",
              fontWeight: "600",
              cursor: "pointer",
              background: activeTab === "studio" ? "#ffffff" : "transparent",
              color: activeTab === "studio" ? "#2563eb" : "#64748b",
              boxShadow: activeTab === "studio" ? "0 2px 6px rgba(0,0,0,0.06)" : "none",
              transition: "all 0.2s ease",
            }}
          >
            <Sparkles size={16} />
            Live Certificate Studio
          </button>
          <button
            onClick={() => setActiveTab("batch")}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              padding: "8px 16px",
              borderRadius: "8px",
              border: "none",
              fontSize: "13px",
              fontWeight: "600",
              cursor: "pointer",
              background: activeTab === "batch" ? "#ffffff" : "transparent",
              color: activeTab === "batch" ? "#2563eb" : "#64748b",
              boxShadow: activeTab === "batch" ? "0 2px 6px rgba(0,0,0,0.06)" : "none",
              transition: "all 0.2s ease",
            }}
          >
            <Users size={16} />
            Project / Batch Issue
          </button>
          <button
            onClick={() => setActiveTab("registry")}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              padding: "8px 16px",
              borderRadius: "8px",
              border: "none",
              fontSize: "13px",
              fontWeight: "600",
              cursor: "pointer",
              background: activeTab === "registry" ? "#ffffff" : "transparent",
              color: activeTab === "registry" ? "#2563eb" : "#64748b",
              boxShadow: activeTab === "registry" ? "0 2px 6px rgba(0,0,0,0.06)" : "none",
              transition: "all 0.2s ease",
            }}
          >
            <FileSpreadsheet size={16} />
            Registry & Issued List ({issuedRecords.length})
          </button>
        </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: LIVE CERTIFICATE STUDIO (SINGLE RICH TEXT BOX + REAL-TIME TEMPLATE) */}
      {/* ========================================================================= */}
      {activeTab === "studio" && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(430px, 1fr))",
            gap: "24px",
            alignItems: "start",
          }}
        >
          {/* LEFT: SINGLE TEXT BOX & CERTIFICATE DETAILS FILLING */}
          <div
            style={{
              background: "#ffffff",
              borderRadius: "16px",
              border: "1px solid #e2e8f0",
              padding: "24px",
              boxShadow: "0 4px 16px rgba(15, 23, 42, 0.04)",
            }}
          >
            {/* Header: Title and Quick Actions */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px", borderBottom: "1px solid #f1f5f9", paddingBottom: "12px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <FileText size={18} color="#2563eb" />
                <h3 style={{ margin: 0, fontSize: "16px", fontWeight: "700", color: "#0f172a" }}>
                  Certificate Content Box
                </h3>
              </div>
              <div style={{ display: "flex", gap: "8px" }}>
                <button
                  type="button"
                  onClick={handleQuickSample}
                  style={{
                    fontSize: "12px",
                    fontWeight: "600",
                    color: "#2563eb",
                    background: "#eff6ff",
                    border: "1px solid #bfdbfe",
                    padding: "4px 10px",
                    borderRadius: "6px",
                    cursor: "pointer",
                  }}
                >
                  Quick Sample
                </button>
                <button
                  type="button"
                  onClick={handleClearForm}
                  style={{
                    fontSize: "12px",
                    fontWeight: "600",
                    color: "#64748b",
                    background: "#f8fafc",
                    border: "1px solid #e2e8f0",
                    padding: "4px 10px",
                    borderRadius: "6px",
                    cursor: "pointer",
                  }}
                >
                  Clear Box
                </button>
              </div>
            </div>

            {/* Instruction Callout */}
            <div
              style={{
                background: "#f8fafc",
                border: "1px solid #e2e8f0",
                borderRadius: "8px",
                padding: "8px 12px",
                marginBottom: "14px",
                display: "flex",
                alignItems: "center",
                gap: "8px",
                fontSize: "12px",
                color: "#475569",
              }}
            >
              <AlignJustify size={15} color="#2563eb" />
              <span>
                Type content freely. <strong>Select any text</strong> to pop up the <strong>Bold</strong> &amp; <strong>Color</strong> toolbar.
              </span>
            </div>

            {/* Form */}
            <form onSubmit={(e) => { e.preventDefault(); handleSaveToRegistry(); }} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              
              {/* THE MASTER SINGLE RICH TEXT BOX */}
              <div>
                {/* Editor Top Toolbar */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    flexWrap: "wrap",
                    gap: "8px",
                    background: "#f1f5f9",
                    border: "1.5px solid #cbd5e1",
                    borderBottom: "none",
                    borderTopLeftRadius: "10px",
                    borderTopRightRadius: "10px",
                    padding: "7px 10px",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "5px" }}>
                    {/* Bold */}
                    <button
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        applyFormat("bold");
                      }}
                      title="Bold (Ctrl+B)"
                      style={{
                        padding: "5px 9px",
                        borderRadius: "6px",
                        border: "1px solid #cbd5e1",
                        background: "#ffffff",
                        color: "#0f172a",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        gap: "4px",
                        fontSize: "12px",
                        fontWeight: "700",
                      }}
                    >
                      <Bold size={14} strokeWidth={2.8} />
                      <span>Bold</span>
                    </button>

                    {/* Italic */}
                    <button
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        applyFormat("italic");
                      }}
                      title="Italic (Ctrl+I)"
                      style={{
                        padding: "5px 8px",
                        borderRadius: "6px",
                        border: "1px solid #cbd5e1",
                        background: "#ffffff",
                        color: "#334155",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        fontSize: "12px",
                      }}
                    >
                      <Italic size={14} />
                    </button>

                    {/* Underline */}
                    <button
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        applyFormat("underline");
                      }}
                      title="Underline (Ctrl+U)"
                      style={{
                        padding: "5px 8px",
                        borderRadius: "6px",
                        border: "1px solid #cbd5e1",
                        background: "#ffffff",
                        color: "#334155",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        fontSize: "12px",
                      }}
                    >
                      <Underline size={14} />
                    </button>

                    {/* Color Swatches In Toolbar */}
                    <div style={{ display: "flex", alignItems: "center", gap: "3px", padding: "2px 6px", background: "#ffffff", border: "1px solid #cbd5e1", borderRadius: "6px", marginLeft: "4px" }}>
                      <Palette size={13} style={{ color: "#64748b", marginRight: "3px" }} />
                      {COLOR_SWATCHES.map((c) => (
                        <button
                          key={c.name}
                          type="button"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            applyTextColor(c.value);
                          }}
                          title={`Color selected text: ${c.name}`}
                          style={{
                            width: "15px",
                            height: "15px",
                            borderRadius: "50%",
                            backgroundColor: c.value,
                            border: "1px solid #cbd5e1",
                            cursor: "pointer",
                            padding: 0,
                          }}
                        />
                      ))}
                      {/* Custom color picker */}
                      <label
                        title="Pick custom color for selected text"
                        style={{
                          position: "relative",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          width: "16px",
                          height: "16px",
                          cursor: "pointer",
                          marginLeft: "2px",
                        }}
                      >
                        <span style={{ fontSize: "11px", fontWeight: "700", color: "#2563eb" }}>+</span>
                        <input
                          type="color"
                          onChange={(e) => applyTextColor(e.target.value)}
                          style={{
                            position: "absolute",
                            opacity: 0,
                            width: "100%",
                            height: "100%",
                            cursor: "pointer",
                          }}
                        />
                      </label>
                    </div>

                    {/* Normal Text / Reset */}
                    <button
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        applyFormat("removeFormat");
                      }}
                      title="Remove Formatting"
                      style={{
                        padding: "5px 8px",
                        borderRadius: "6px",
                        border: "1px solid #cbd5e1",
                        background: "#ffffff",
                        color: "#64748b",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        fontSize: "11.5px",
                        fontWeight: "500",
                        marginLeft: "4px",
                      }}
                    >
                      Normal Text
                    </button>
                  </div>

                  <span style={{ fontSize: "11px", fontWeight: "600", color: "#64748b" }}>
                    Research Justified Mode
                  </span>
                </div>

                {/* ContentEditable Div (The Single Box) */}
                <div
                  ref={editorRef}
                  contentEditable
                  suppressContentEditableWarning
                  onInput={handleEditorInput}
                  onMouseUp={updateSelectionPopup}
                  onKeyUp={updateSelectionPopup}
                  onSelect={updateSelectionPopup}
                  style={{
                    minHeight: "170px",
                    maxHeight: "300px",
                    overflowY: "auto",
                    padding: "16px",
                    background: "#ffffff",
                    border: "1.5px solid #cbd5e1",
                    borderTop: "none",
                    borderBottomLeftRadius: "10px",
                    borderBottomRightRadius: "10px",
                    fontSize: "14px",
                    lineHeight: "1.85",
                    color: formData.textColor || "#0f172a",
                    outline: "none",
                    boxShadow: "inset 0 1px 3px rgba(0,0,0,0.03)",
                    textAlign: "justify",
                    textJustify: "inter-word",
                  }}
                />
              </div>

              {/* RECIPIENT & METADATA SECTION */}
              <div
                style={{
                  background: "#f8fafc",
                  borderRadius: "10px",
                  border: "1px solid #e2e8f0",
                  padding: "14px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "12px",
                }}
              >
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                  {/* Candidate Name (Auto-detected / Editable) */}
                  <div>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: "600", color: "#334155", marginBottom: "4px" }}>
                      Candidate Full Name (Auto-detected)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Aditya S. Nair"
                      value={formData.studentName}
                      onChange={(e) => handleStudentNameChange(e.target.value)}
                      style={{
                        width: "100%",
                        padding: "8px 12px",
                        borderRadius: "6px",
                        border: "1px solid #cbd5e1",
                        fontSize: "13px",
                        fontWeight: "600",
                        color: "#0f172a",
                      }}
                    />
                  </div>

                  {/* Student Email Address */}
                  <div>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: "600", color: "#334155", marginBottom: "4px" }}>
                      Candidate Email (for delivery) *
                    </label>
                    <input
                      type="email"
                      placeholder="student@veltech.edu.in"
                      value={formData.email}
                      onChange={(e) => handleChange("email", e.target.value)}
                      style={{
                        width: "100%",
                        padding: "8px 12px",
                        borderRadius: "6px",
                        border: "1px solid #cbd5e1",
                        fontSize: "13px",
                      }}
                    />
                  </div>
                </div>

                {/* Certificate Number & Auto-Generate */}
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "4px" }}>
                    <label style={{ fontSize: "12px", fontWeight: "600", color: "#334155" }}>
                      Certificate ID & Verification Code
                    </label>
                    <button
                      type="button"
                      onClick={generateNewCertNo}
                      style={{ fontSize: "11px", color: "#2563eb", background: "none", border: "none", cursor: "pointer", fontWeight: "600" }}
                    >
                      Generate New ID
                    </button>
                  </div>
                  <input
                    type="text"
                    value={formData.certificateNumber}
                    onChange={(e) => handleChange("certificateNumber", e.target.value)}
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      borderRadius: "6px",
                      border: "1px solid #cbd5e1",
                      fontSize: "13px",
                      fontFamily: "monospace",
                      color: "#1e3a8a",
                      fontWeight: "700",
                    }}
                  />

                  {/* QR Code Verification Link Box with Test Link & Host Config */}
                  <div
                    style={{
                      marginTop: "8px",
                      background: "#f0fdf4",
                      border: "1px solid #bbf7d0",
                      borderRadius: "8px",
                      padding: "9px 12px",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "6px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "11.5px", color: "#166534", fontWeight: "600" }}>
                        <QrCode size={14} style={{ color: "#16a34a" }} />
                        <span>QR Verification Link:</span>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                        <a
                          href={currentVerificationUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Open and test certificate verification in a new browser tab"
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "4px",
                            fontSize: "11px",
                            fontWeight: "700",
                            color: "#1e40af",
                            background: "#eff6ff",
                            border: "1px solid #bfdbfe",
                            padding: "3px 8px",
                            borderRadius: "6px",
                            textDecoration: "none",
                          }}
                        >
                          <ExternalLink size={12} />
                          Test Link
                        </a>
                        <button
                          type="button"
                          onClick={() => setShowQrSettings(!showQrSettings)}
                          title="Configure QR Host (e.g. WiFi IP for phone scanning)"
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "4px",
                            fontSize: "11px",
                            fontWeight: "600",
                            color: "#475569",
                            background: "#ffffff",
                            border: "1px solid #cbd5e1",
                            padding: "3px 8px",
                            borderRadius: "6px",
                            cursor: "pointer",
                          }}
                        >
                          <Settings size={12} />
                          {showQrSettings ? "Hide Settings" : "Configure Host"}
                        </button>
                      </div>
                    </div>

                    <div
                      style={{
                        marginTop: "5px",
                        fontSize: "10.5px",
                        fontFamily: "monospace",
                        color: "#15803d",
                        wordBreak: "break-all",
                        lineHeight: "1.4",
                        background: "#ffffff",
                        padding: "5px 8px",
                        borderRadius: "5px",
                        border: "1px solid #dcfce7",
                      }}
                    >
                      {currentVerificationUrl}
                    </div>

                    {showQrSettings && (
                      <div
                        style={{
                          marginTop: "10px",
                          paddingTop: "10px",
                          borderTop: "1px dashed #bbf7d0",
                          display: "flex",
                          flexDirection: "column",
                          gap: "8px",
                        }}
                      >
                        <div style={{ fontSize: "11px", color: "#334155", fontWeight: "600" }}>
                          📱 Verification Host (Use LAN IP when testing phone scans via WiFi):
                        </div>
                        <input
                          type="text"
                          placeholder="e.g. http://150.50.170.2/AICTE-VG or https://aicteidealab.velhightech.com"
                          value={verificationHost}
                          onChange={(e) => {
                            const val = e.target.value;
                            setVerificationHost(val);
                            try {
                              if (val.trim()) {
                                localStorage.setItem("aicte_verification_host", val.trim());
                              } else {
                                localStorage.removeItem("aicte_verification_host");
                              }
                            } catch (err) {}
                          }}
                          style={{
                            width: "100%",
                            padding: "6px 10px",
                            borderRadius: "6px",
                            border: "1px solid #cbd5e1",
                            fontSize: "12px",
                            fontFamily: "monospace",
                          }}
                        />
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                          <button
                            type="button"
                            onClick={() => {
                              const h = "https://aicteidealab.velhightech.com";
                              setVerificationHost(h);
                              localStorage.setItem("aicte_verification_host", h);
                            }}
                            style={{
                              fontSize: "10.5px",
                              padding: "3px 8px",
                              borderRadius: "4px",
                              border: "1px solid #bfdbfe",
                              background: "#eff6ff",
                              cursor: "pointer",
                              fontWeight: "700",
                              color: "#1d4ed8",
                            }}
                          >
                            🌐 Live Domain (velhightech.com)
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const h = window.location.origin;
                              setVerificationHost(h);
                              localStorage.setItem("aicte_verification_host", h);
                            }}
                            style={{
                              fontSize: "10.5px",
                              padding: "3px 8px",
                              borderRadius: "4px",
                              border: "1px solid #cbd5e1",
                              background: "#ffffff",
                              cursor: "pointer",
                              fontWeight: "600",
                              color: "#334155",
                            }}
                          >
                            💻 Current Origin ({window.location.origin})
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const h = "http://150.50.170.2/AICTE-VG";
                              setVerificationHost(h);
                              localStorage.setItem("aicte_verification_host", h);
                            }}
                            style={{
                              fontSize: "10.5px",
                              padding: "3px 8px",
                              borderRadius: "4px",
                              border: "1px solid #86efac",
                              background: "#f0fdf4",
                              cursor: "pointer",
                              fontWeight: "700",
                              color: "#166534",
                            }}
                          >
                            📶 LAN IP (150.50.170.2)
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setVerificationHost("");
                              localStorage.removeItem("aicte_verification_host");
                            }}
                            style={{
                              fontSize: "10.5px",
                              padding: "3px 8px",
                              borderRadius: "4px",
                              border: "1px solid #e2e8f0",
                              background: "#f8fafc",
                              cursor: "pointer",
                              color: "#64748b",
                            }}
                          >
                            Reset Default
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Typography Scale & Base Text Color */}
                <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: "12px", alignItems: "center" }}>
                  {/* Typography Scale (16–18 pt) */}
                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                      <label style={{ fontSize: "12px", fontWeight: "700", color: "#1e293b", display: "flex", alignItems: "center", gap: "6px" }}>
                        <Sliders size={13} style={{ color: "#2563eb" }} />
                        Scale (16–18 pt)
                      </label>
                      <span
                        style={{
                          fontSize: "10.5px",
                          fontWeight: "700",
                          color: "#1e40af",
                          background: "#dbeafe",
                          padding: "1px 6px",
                          borderRadius: "10px",
                        }}
                      >
                        {formData.fontSizePt || 17} pt
                      </span>
                    </div>

                    <div style={{ display: "flex", gap: "6px" }}>
                      {[
                        { label: "16 pt", value: 16 },
                        { label: "17 pt", value: 17 },
                        { label: "18 pt", value: 18 },
                      ].map((preset) => {
                        const isSelected = (formData.fontSizePt || 17) === preset.value;
                        return (
                          <button
                            key={preset.value}
                            type="button"
                            onClick={() => handleChange("fontSizePt", preset.value)}
                            style={{
                              flex: 1,
                              padding: "5px 2px",
                              fontSize: "11px",
                              fontWeight: isSelected ? "700" : "500",
                              borderRadius: "6px",
                              border: isSelected ? "1.5px solid #2563eb" : "1px solid #cbd5e1",
                              background: isSelected ? "#eff6ff" : "#ffffff",
                              color: isSelected ? "#1d4ed8" : "#475569",
                              cursor: "pointer",
                            }}
                          >
                            {preset.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Base Paragraph Text Color */}
                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                      <label style={{ fontSize: "12px", fontWeight: "700", color: "#1e293b", display: "flex", alignItems: "center", gap: "5px" }}>
                        <Palette size={13} style={{ color: "#2563eb" }} />
                        Base Color
                      </label>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      {[
                        { name: "Slate", value: "#1e293b" },
                        { name: "Navy", value: "#0f172a" },
                        { name: "Black", value: "#000000" },
                      ].map((preset) => {
                        const isSelected = (formData.textColor || "#1e293b") === preset.value;
                        return (
                          <button
                            key={preset.name}
                            type="button"
                            onClick={() => handleChange("textColor", preset.value)}
                            style={{
                              flex: 1,
                              padding: "5px 2px",
                              fontSize: "11px",
                              fontWeight: isSelected ? "700" : "500",
                              borderRadius: "6px",
                              border: isSelected ? "1.5px solid #2563eb" : "1px solid #cbd5e1",
                              background: isSelected ? "#eff6ff" : "#ffffff",
                              color: isSelected ? "#1d4ed8" : "#475569",
                              cursor: "pointer",
                            }}
                          >
                            {preset.name}
                          </button>
                        );
                      })}

                      {/* Custom Base Color */}
                      <label
                        title="Pick custom base text color"
                        style={{
                          position: "relative",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          width: "28px",
                          height: "28px",
                          borderRadius: "6px",
                          border: "1px solid #cbd5e1",
                          background: formData.textColor || "#1e293b",
                          cursor: "pointer",
                        }}
                      >
                        <input
                          type="color"
                          value={formData.textColor || "#1e293b"}
                          onChange={(e) => handleChange("textColor", e.target.value)}
                          style={{
                            position: "absolute",
                            opacity: 0,
                            width: "100%",
                            height: "100%",
                            cursor: "pointer",
                          }}
                        />
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              {/* ACTION BUTTONS: Download JPEG, WebP, PDF */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "10px", marginTop: "4px" }}>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={handleDownloadJpeg}
                  disabled={isGeneratingJpeg}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "6px",
                    padding: "10px",
                    borderRadius: "8px",
                    fontSize: "13px",
                    fontWeight: "600",
                  }}
                >
                  <Download size={16} />
                  {isGeneratingJpeg ? "Generating..." : "Download JPEG"}
                </Button>

                <Button
                  type="button"
                  variant="secondary"
                  onClick={handleDownloadWebp}
                  disabled={isGeneratingJpeg}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "6px",
                    padding: "10px",
                    borderRadius: "8px",
                    fontSize: "13px",
                    fontWeight: "600",
                  }}
                >
                  <Download size={16} />
                  WebP
                </Button>

                <Button
                  type="button"
                  variant="secondary"
                  onClick={handleDownloadPdf}
                  disabled={isGeneratingJpeg}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "6px",
                    padding: "10px",
                    borderRadius: "8px",
                    fontSize: "13px",
                    fontWeight: "600",
                  }}
                >
                  <Printer size={16} />
                  Download PDF
                </Button>
              </div>

              {/* ISSUE SUCCESS NOTIFICATION BANNER */}
              {issueAlert && (
                <div
                  style={{
                    padding: "12px 14px",
                    borderRadius: "10px",
                    fontSize: "12.5px",
                    fontWeight: "600",
                    background: "#f0fdf4",
                    color: "#166534",
                    border: "1.5px solid #86efac",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    flexWrap: "wrap",
                    gap: "8px",
                    boxShadow: "0 2px 8px rgba(22, 101, 52, 0.08)",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", flex: 1, minWidth: "200px" }}>
                    <CheckCircle2 size={18} color="#16a34a" style={{ flexShrink: 0 }} />
                    <span>{issueAlert.message}</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    <button
                      type="button"
                      onClick={handleNextStudent}
                      style={{
                        fontSize: "11.5px",
                        fontWeight: "700",
                        background: "#16a34a",
                        color: "#ffffff",
                        border: "none",
                        padding: "5px 12px",
                        borderRadius: "6px",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        gap: "4px",
                      }}
                    >
                      <PlusCircle size={13} />
                      Issue Next Student
                    </button>
                    <button
                      type="button"
                      onClick={() => setIssueAlert(null)}
                      style={{
                        fontSize: "11.5px",
                        fontWeight: "600",
                        background: "none",
                        border: "none",
                        color: "#15803d",
                        cursor: "pointer",
                        padding: "4px 6px",
                      }}
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
              )}

              {/* ACTION BUTTONS: Mail to Student, Issue & Save Certificate */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1.2fr", gap: "10px" }}>
                <button
                  type="button"
                  onClick={handleSendEmail}
                  disabled={isMailing || isSaving}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "8px",
                    padding: "11px 14px",
                    borderRadius: "8px",
                    border: "none",
                    background: isMailing ? "#94a3b8" : "linear-gradient(135deg, #059669 0%, #047857 100%)",
                    color: "#ffffff",
                    fontSize: "13px",
                    fontWeight: "700",
                    cursor: (isMailing || isSaving) ? "not-allowed" : "pointer",
                    boxShadow: "0 4px 12px rgba(5, 150, 105, 0.25)",
                  }}
                >
                  {isMailing ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                  {isMailing ? "Sending PDF..." : "Mail PDF to Student"}
                </button>

                <button
                  type="submit"
                  disabled={isSaving}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "8px",
                    padding: "11px 16px",
                    borderRadius: "8px",
                    border: "none",
                    background: isSaving
                      ? "#94a3b8"
                      : "linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)",
                    color: "#ffffff",
                    fontSize: "13px",
                    fontWeight: "700",
                    cursor: isSaving ? "not-allowed" : "pointer",
                    boxShadow: "0 4px 12px rgba(37, 99, 235, 0.3)",
                  }}
                >
                  {isSaving ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle2 size={16} />}
                  {isSaving ? "Saving & Issuing..." : "Issue & Save Certificate"}
                </button>
              </div>

              <div style={{ fontSize: "11px", color: "#64748b", textAlign: "center", marginTop: "-4px" }}>
                🔒 All actions (Download, Print, Email, Issue) automatically save the certificate number and candidate details to the official database.
              </div>

              {/* Email Feedback Status Alert */}
              {emailStatus && (
                <div
                  style={{
                    padding: "10px 14px",
                    borderRadius: "8px",
                    fontSize: "12.5px",
                    fontWeight: "600",
                    marginTop: "6px",
                    background: emailStatus.type === "success" ? "#ecfdf5" : "#fef2f2",
                    color: emailStatus.type === "success" ? "#065f46" : "#b91c1c",
                    border: emailStatus.type === "success" ? "1px solid #a7f3d0" : "1px solid #fecaca",
                  }}
                >
                  {emailStatus.message}
                </div>
              )}
            </form>
          </div>

          {/* RIGHT: REAL-TIME LIVE CERTIFICATE PREVIEW */}
          <div style={{ position: "sticky", top: "20px" }}>
            <div
              style={{
                background: "#ffffff",
                borderRadius: "16px",
                border: "1px solid #e2e8f0",
                padding: "20px",
                boxShadow: "0 8px 24px rgba(15, 23, 42, 0.05)",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <span
                    style={{
                      display: "inline-block",
                      width: "8px",
                      height: "8px",
                      borderRadius: "50%",
                      backgroundColor: "#10b981",
                      boxShadow: "0 0 0 3px rgba(16, 185, 129, 0.2)",
                    }}
                  />
                  <h4 style={{ margin: 0, fontSize: "14.5px", fontWeight: "700", color: "#0f172a" }}>
                    Live Template Canvas Preview
                  </h4>
                </div>
                <span style={{ fontSize: "12px", color: "#64748b" }}>
                  Academic Justified Layout
                </span>
              </div>

              {/* Certificate Canvas Rendered Real-time */}
              <div
                style={{
                  background: "#f8fafc",
                  padding: "12px",
                  borderRadius: "12px",
                  border: "1px dashed #cbd5e1",
                  display: "flex",
                  justifyContent: "center",
                  overflow: "hidden",
                }}
              >
                <InternshipCertificateTemplate
                  ref={certCanvasRef}
                  onQrClick={() => setIsQrModalOpen(true)}
                  data={{
                    ...formData,
                    verificationUrl: currentVerificationUrl,
                    department: extractDepartment(formData.contentHtml),
                    domain: extractDomain(formData.contentHtml),
                  }}
                />
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "14px", paddingTop: "12px", borderTop: "1px solid #f1f5f9" }}>
                <span style={{ fontSize: "12px", color: "#64748b" }}>
                  Resolution: <strong>1051 x 1496 px (Portrait)</strong> (Official Canvas)
                </span>
                <div style={{ display: "flex", gap: "8px" }}>
                  <button
                    onClick={() => setIsQrModalOpen(true)}
                    title="Open large QR code & test link verification modal"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "5px",
                      padding: "6px 12px",
                      borderRadius: "6px",
                      border: "1px solid #16a34a",
                      background: "#f0fdf4",
                      color: "#166534",
                      fontSize: "12px",
                      fontWeight: "700",
                      cursor: "pointer",
                    }}
                  >
                    <QrCode size={14} /> Scan / Test QR
                  </button>
                  <button
                    onClick={handleDownloadJpeg}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "5px",
                      padding: "6px 12px",
                      borderRadius: "6px",
                      border: "1px solid #cbd5e1",
                      background: "#ffffff",
                      color: "#334155",
                      fontSize: "12px",
                      fontWeight: "600",
                      cursor: "pointer",
                    }}
                  >
                    <Download size={14} /> JPEG
                  </button>
                  <button
                    onClick={handleDownloadPdf}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "5px",
                      padding: "6px 12px",
                      borderRadius: "6px",
                      border: "1px solid #cbd5e1",
                      background: "#ffffff",
                      color: "#334155",
                      fontSize: "12px",
                      fontWeight: "600",
                      cursor: "pointer",
                    }}
                  >
                    <Printer size={14} /> PDF
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 1B: PROJECT / BATCH ISSUE (STUDENTS UNDER PROJECTS + VERIFY + MAIL)   */}
      {/* ========================================================================= */}
      {activeTab === "batch" && (
        <InternshipProjectBatchSection
          existingCertNumbers={issuedRecords.map((r) => r.certificateNumber)}
          verificationHost={verificationHost}
          onCertificatesGenerated={() => {
            fetchRecords();
          }}
        />
      )}

      {/* ========================================================================= */}
      {/* TAB 2: ISSUED CERTIFICATES REGISTRY & HISTORY TABLE */}
      {/* ========================================================================= */}
      {activeTab === "registry" && (
        <div>
          {/* Filters Toolbar */}
          <Card style={{ marginBottom: "20px", padding: "16px 20px" }}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "14px", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ display: "flex", gap: "10px", flex: "1", minWidth: "260px" }}>
                <div style={{ position: "relative", width: "100%", maxWidth: "420px" }}>
                  <Search size={18} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "#94a3b8" }} />
                  <input
                    type="text"
                    placeholder="Search by student name, certificate ID, or content..."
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
              </div>

              <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                <button
                  type="button"
                  disabled={isDownloadingAll || filteredRecords.filter((r) => (r.status || "Issued") === "Issued").length === 0}
                  onClick={() => handleDownloadAllZip(filteredRecords)}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                    padding: "9px 14px",
                    borderRadius: "8px",
                    border: "none",
                    background: isDownloadingAll || filteredRecords.length === 0 ? "#94a3b8" : "#059669",
                    color: "#ffffff",
                    fontSize: "13px",
                    fontWeight: "700",
                    cursor: isDownloadingAll || filteredRecords.length === 0 ? "not-allowed" : "pointer",
                  }}
                >
                  {isDownloadingAll ? <Loader2 size={15} className="animate-spin" /> : <Download size={15} />}
                  {isDownloadingAll ? downloadProgress || "Building ZIP..." : `Download All PDF + Excel (${filteredRecords.filter((r) => (r.status || "Issued") === "Issued").length})`}
                </button>
                <Button
                  variant="primary"
                  onClick={() => {
                    handleClearForm();
                    setActiveTab("studio");
                  }}
                  style={{ display: "flex", alignItems: "center", gap: "6px" }}
                >
                  <PlusCircle size={16} />
                  New Certificate
                </Button>
              </div>
            </div>
          </Card>

          {/* Table */}
          <div style={{ background: "#ffffff", borderRadius: "14px", border: "1px solid #e2e8f0", overflow: "hidden", boxShadow: "0 4px 16px rgba(15, 23, 42, 0.04)" }}>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: "13.5px" }}>
                <thead>
                  <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0", color: "#475569", fontWeight: "600" }}>
                    <th style={{ padding: "14px 18px" }}>Student / Candidate</th>
                    <th style={{ padding: "14px 18px" }}>Certificate Content Snippet</th>
                    <th style={{ padding: "14px 18px" }}>Certificate ID</th>
                    <th style={{ padding: "14px 18px" }}>Issued Date</th>
                    <th style={{ padding: "14px 18px" }}>Status</th>
                    <th style={{ padding: "14px 18px", textAlign: "center" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRecords.length === 0 ? (
                    <tr>
                      <td colSpan="6" style={{ padding: "32px", textAlign: "center", color: "#64748b" }}>
                        No certificates found matching your criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredRecords.map((record) => {
                      const plainText = (record.contentHtml || "").replace(/<[^>]+>/g, " ");
                      const snippet = plainText.length > 90 ? plainText.substring(0, 90) + "..." : plainText;

                      return (
                        <tr
                          key={record.id}
                          style={{
                            borderBottom: "1px solid #f1f5f9",
                            transition: "background 0.15s ease",
                          }}
                        >
                          <td style={{ padding: "14px 18px" }}>
                            <div style={{ fontWeight: "700", color: "#0f172a" }}>{record.studentName}</div>
                            {record.email && (
                              <div style={{ fontSize: "12px", color: "#2563eb" }}>{record.email}</div>
                            )}
                            {record.projectName && (
                              <div style={{ fontSize: "11.5px", color: "#475569", marginTop: "2px" }}>
                                Project: <strong>{record.projectName}</strong>
                              </div>
                            )}
                          </td>

                          <td style={{ padding: "14px 18px", maxWidth: "340px" }}>
                            <div style={{ fontSize: "12.5px", color: "#334155", lineHeight: "1.4" }}>
                              {snippet || "Official AICTE IDEA Lab Internship Certificate"}
                            </div>
                          </td>

                          <td style={{ padding: "14px 18px" }}>
                            <span style={{ fontFamily: "monospace", fontWeight: "700", color: "#1e3a8a", background: "#eff6ff", padding: "4px 8px", borderRadius: "6px" }}>
                              {record.certificateNumber}
                            </span>
                          </td>

                          <td style={{ padding: "14px 18px" }}>
                            <div style={{ color: "#64748b", fontSize: "12.5px" }}>
                              {record.issueDate}
                            </div>
                          </td>

                          <td style={{ padding: "14px 18px" }}>
                            <span
                              style={{
                                display: "inline-block",
                                padding: "4px 10px",
                                borderRadius: "12px",
                                fontSize: "12px",
                                fontWeight: "600",
                                background: "#ecfdf5",
                                color: "#059669",
                              }}
                            >
                              Issued
                            </span>
                          </td>

                          <td style={{ padding: "14px 18px", textAlign: "center" }}>
                            <div style={{ display: "flex", gap: "6px", justifyContent: "center" }}>
                              <button
                                onClick={() => handleLoadRecord(record)}
                                title="Open and edit in Live Studio"
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "4px",
                                  padding: "6px 10px",
                                  borderRadius: "6px",
                                  border: "1px solid #bfdbfe",
                                  background: "#eff6ff",
                                  color: "#2563eb",
                                  fontSize: "12px",
                                  fontWeight: "600",
                                  cursor: "pointer",
                                }}
                              >
                                Edit / Studio
                              </button>
                              <button
                                onClick={() => setPreviewModalRecord(record)}
                                title="Preview Certificate"
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  padding: "6px 8px",
                                  borderRadius: "6px",
                                  border: "1px solid #cbd5e1",
                                  background: "#ffffff",
                                  color: "#475569",
                                  cursor: "pointer",
                                }}
                              >
                                <Eye size={14} />
                              </button>
                              <button
                                onClick={() => handleDeleteRecord(record)}
                                title="Delete record from database"
                                style={{
                                  display: "flex",
                                  alignItems: "center",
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
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ================= POPUP MODAL PREVIEW ================= */}
      {previewModalRecord && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.75)",
            backdropFilter: "blur(6px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1200,
            padding: "20px",
          }}
        >
          <div
            style={{
              background: "#ffffff",
              borderRadius: "16px",
              width: "100%",
              maxWidth: "680px",
              padding: "24px",
              boxShadow: "0 25px 50px rgba(0,0,0,0.3)",
              maxHeight: "95vh",
              overflowY: "auto",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <ShieldCheck size={20} color="#2563eb" />
                <span style={{ fontWeight: "700", color: "#0f172a", fontSize: "16px" }}>
                  Verified Certificate Preview — {previewModalRecord.studentName}
                </span>
              </div>
              <button
                onClick={() => setPreviewModalRecord(null)}
                style={{ background: "#f1f5f9", border: "none", borderRadius: "8px", padding: "8px", cursor: "pointer", color: "#64748b" }}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ background: "#f8fafc", padding: "16px", borderRadius: "12px", border: "1px solid #e2e8f0", display: "flex", justifyContent: "center" }}>
              <InternshipCertificateTemplate
                data={{
                  ...previewModalRecord,
                  verificationUrl: getCertificateVerificationUrl(
                    previewModalRecord.certificateNumber,
                    previewModalRecord.studentName,
                    {
                      rollNumber: previewModalRecord.rollNumber,
                      domain: extractDomain(previewModalRecord.contentHtml),
                      department: extractDepartment(previewModalRecord.contentHtml),
                    },
                    verificationHost
                  ),
                }}
              />
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "16px" }}>
              <Button
                variant="secondary"
                onClick={() => {
                  handleLoadRecord(previewModalRecord);
                  setPreviewModalRecord(null);
                }}
              >
                Open in Studio
              </Button>
              <Button variant="primary" onClick={() => setPreviewModalRecord(null)}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: High-Resolution QR Code & Scanner Helper ================= */}
      {isQrModalOpen && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            backgroundColor: "rgba(15, 23, 42, 0.75)",
            backdropFilter: "blur(4px)",
            zIndex: 9999,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "20px",
          }}
          onClick={() => setIsQrModalOpen(false)}
        >
          <div
            style={{
              background: "#ffffff",
              borderRadius: "16px",
              padding: "28px",
              maxWidth: "460px",
              width: "100%",
              boxShadow: "0 25px 50px -12px rgba(0,0,0,0.25)",
              textAlign: "center",
              position: "relative",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setIsQrModalOpen(false)}
              style={{
                position: "absolute",
                top: "16px",
                right: "16px",
                background: "#f1f5f9",
                border: "none",
                borderRadius: "50%",
                width: "32px",
                height: "32px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                color: "#64748b",
              }}
            >
              <X size={18} />
            </button>

            <div style={{ display: "inline-flex", padding: "10px", borderRadius: "12px", background: "#f0fdf4", color: "#16a34a", marginBottom: "12px" }}>
              <ShieldCheck size={28} />
            </div>

            <h3 style={{ fontSize: "18px", fontWeight: "800", color: "#0f172a", margin: "0 0 6px 0" }}>
              AICTE IDEA Lab Verification QR
            </h3>
            <p style={{ fontSize: "13px", color: "#64748b", margin: "0 0 16px 0" }}>
              Point any mobile phone camera (iOS or Android) at this screen to instantly test certificate verification.
            </p>

            {/* Giant QR Box - High Contrast, Low Complexity (L), 100% Instant Scannability */}
            <div
              style={{
                display: "inline-block",
                padding: "16px",
                background: "#ffffff",
                borderRadius: "16px",
                border: "2px solid #e2e8f0",
                boxShadow: "0 4px 20px rgba(0,0,0,0.06)",
                marginBottom: "16px",
              }}
            >
              <QRCodeSVG
                value={currentVerificationUrl}
                size={220}
                level="L"
                marginSize={3}
                fgColor="#000000"
                bgColor="#ffffff"
              />
            </div>

            <div style={{ marginBottom: "16px" }}>
              <span
                style={{
                  display: "inline-block",
                  fontFamily: "monospace",
                  fontSize: "13px",
                  fontWeight: "700",
                  color: "#0f172a",
                  background: "#f8fafc",
                  padding: "4px 12px",
                  borderRadius: "6px",
                  border: "1px solid #e2e8f0",
                }}
              >
                {formData.certificateNumber}
              </span>
            </div>

            {/* URL Box with Direct Action Buttons */}
            <div
              style={{
                background: "#f8fafc",
                border: "1px solid #e2e8f0",
                borderRadius: "8px",
                padding: "10px 12px",
                textAlign: "left",
                marginBottom: "16px",
              }}
            >
              <div style={{ fontSize: "11px", fontWeight: "700", color: "#64748b", marginBottom: "4px" }}>
                VERIFICATION DESTINATION URL:
              </div>
              <div
                style={{
                  fontSize: "11.5px",
                  fontFamily: "monospace",
                  color: "#166534",
                  wordBreak: "break-all",
                  lineHeight: "1.4",
                  marginBottom: "8px",
                }}
              >
                {currentVerificationUrl}
              </div>
              <div style={{ display: "flex", gap: "8px" }}>
                <a
                  href={currentVerificationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    flex: 1,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "6px",
                    padding: "8px 12px",
                    background: "#2563eb",
                    color: "#ffffff",
                    borderRadius: "6px",
                    fontSize: "12px",
                    fontWeight: "700",
                    textDecoration: "none",
                  }}
                >
                  <ExternalLink size={14} /> Open & Test in Browser
                </a>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(currentVerificationUrl);
                    setCopiedLink(true);
                    setTimeout(() => setCopiedLink(false), 2000);
                  }}
                  style={{
                    padding: "8px 14px",
                    background: "#ffffff",
                    border: "1px solid #cbd5e1",
                    borderRadius: "6px",
                    fontSize: "12px",
                    fontWeight: "600",
                    color: "#334155",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: "5px",
                  }}
                >
                  {copiedLink ? <Check size={14} color="#16a34a" /> : <Copy size={14} />}
                  {copiedLink ? "Copied!" : "Copy"}
                </button>
              </div>
            </div>

            {/* Quick Host Switcher */}
            <div style={{ textAlign: "left" }}>
              <div style={{ fontSize: "11px", fontWeight: "700", color: "#64748b", marginBottom: "6px" }}>
                Verification Host (Select where your backend is hosted):
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                <button
                  type="button"
                  onClick={() => {
                    const h = "https://aicteidealab.velhightech.com";
                    setVerificationHost(h);
                    localStorage.setItem("aicte_verification_host", h);
                  }}
                  style={{
                    fontSize: "11px",
                    padding: "4px 8px",
                    borderRadius: "4px",
                    border: verificationHost.includes("velhightech.com") ? "1.5px solid #2563eb" : "1px solid #cbd5e1",
                    background: verificationHost.includes("velhightech.com") ? "#eff6ff" : "#ffffff",
                    color: verificationHost.includes("velhightech.com") ? "#1e40af" : "#334155",
                    cursor: "pointer",
                    fontWeight: "600",
                  }}
                >
                  🌐 Live Domain (velhightech.com)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const h = "http://150.50.170.2/AICTE-VG";
                    setVerificationHost(h);
                    localStorage.setItem("aicte_verification_host", h);
                  }}
                  style={{
                    fontSize: "11px",
                    padding: "4px 8px",
                    borderRadius: "4px",
                    border: verificationHost.includes("150.50.170.2") ? "1.5px solid #16a34a" : "1px solid #cbd5e1",
                    background: verificationHost.includes("150.50.170.2") ? "#f0fdf4" : "#ffffff",
                    color: verificationHost.includes("150.50.170.2") ? "#166534" : "#334155",
                    cursor: "pointer",
                    fontWeight: "600",
                  }}
                >
                  📶 College LAN (150.50.170.2)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const h = window.location.origin;
                    setVerificationHost(h);
                    localStorage.setItem("aicte_verification_host", h);
                  }}
                  style={{
                    fontSize: "11px",
                    padding: "4px 8px",
                    borderRadius: "4px",
                    border: (verificationHost === window.location.origin) ? "1.5px solid #7c3aed" : "1px solid #cbd5e1",
                    background: (verificationHost === window.location.origin) ? "#f5f3ff" : "#ffffff",
                    color: (verificationHost === window.location.origin) ? "#6d28d9" : "#334155",
                    cursor: "pointer",
                    fontWeight: "600",
                  }}
                >
                  💻 Local ({window.location.host})
                </button>
              </div>
            </div>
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
            width: "680px",
            pointerEvents: "none",
            zIndex: -1,
          }}
        >
          <InternshipCertificateTemplate
            ref={zipCaptureRef}
            data={{
              ...zipCaptureRecord,
              verificationUrl: getCertificateVerificationUrl(
                zipCaptureRecord.certificateNumber,
                zipCaptureRecord.studentName,
                {
                  rollNumber: zipCaptureRecord.rollNumber,
                  domain: zipCaptureRecord.domain || extractDomain(zipCaptureRecord.contentHtml),
                  department: zipCaptureRecord.department || extractDepartment(zipCaptureRecord.contentHtml),
                },
                verificationHost
              ),
            }}
          />
        </div>
      )}
    </div>
  );
}
