import React, { useState, useEffect, useRef } from "react";
import {
  Search,
  Download,
  Eye,
  PlusCircle,
  CheckCircle2,
  Printer,
  X,
  Sparkles,
  QrCode,
  ShieldCheck,
  Trash2,
  Send,
  Sliders,
  FileSpreadsheet,
  Check,
  Loader2,
  Bold,
  Italic,
  Underline,
  FileText,
  AlignJustify,
  Palette,
  ExternalLink,
  Settings,
  Copy,
  Users,
  Building2,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import PageHeader from "../../components/ui/PageHeader";
import BootcampCertificateTemplate from "../../components/BootcampCertificateTemplate";
import BootcampBatchSection from "../../components/BootcampBatchSection";
import API_BASE_URL, { getCertificateVerificationUrl } from "../../config/api";
import {
  DEFAULT_DEPARTMENTS,
  STYLE_META_REGEX,
  parseCertificateStyle,
  embedCertificateStyle,
  captureCertificateJpeg,
  captureCertificateWebp,
  downloadBootcampPdfFromNode,
  fetchDepartmentOptions,
  mergeDepartmentOption,
  updateContentWithNewDepartment,
} from "../../utils/bootcampCertificateUtils";
import { downloadGeneralCertificatesZip, waitForRender } from "../../utils/bulkZipDownload";

const DEFAULT_CONTENT_HTML = `This is to certify that <b>ADITYA S. NAIR</b> of <b>Vel Tech High Tech Dr. Rangarajan Dr. Sakunthala Engineering College</b>, Department of <b>Computer Science and Engineering</b>, has actively participated in and successfully completed the bootcamp on <span style="color: #7e22ce;"><b>INNOVATION &amp; PROTOTYPING BOOTCAMP</b></span> from <b style="white-space: nowrap;">10-01-2026</b> to <b style="white-space: nowrap;">15-01-2026</b>, organized by the <b>AICTE IDEA Lab</b>. During the bootcamp, the participant demonstrated enthusiasm, teamwork, and hands-on technical aptitude.`;

const COLOR_SWATCHES = [
  { name: "Deep Navy", value: "#1e3a8a" },
  { name: "AICTE Blue", value: "#2563eb" },
  { name: "Lab Purple", value: "#7e22ce" },
  { name: "Emerald Green", value: "#059669" },
  { name: "Crimson Red", value: "#dc2626" },
  { name: "Amber Gold", value: "#d97706" },
  { name: "Slate Charcoal", value: "#0f172a" },
];

const extractStudentName = (html) => {
  if (!html) return "";
  const certB = html.match(/This is to certify that\s*<b[^>]*>(.*?)<\/b>/i);
  if (certB && certB[1]) return certB[1].replace(/<[^>]+>/g, "").trim();
  const match = html.match(/<(?:b|strong)[^>]*>(.*?)<\/(?:b|strong)>/i);
  if (match && match[1]) return match[1].replace(/<[^>]+>/g, "").trim();
  return "";
};

const extractDepartment = (html) => {
  if (!html) return "Computer Science and Engineering";
  const match =
    html.match(
      /Department\s+of\s*<(?:b|strong)[^>]*>(.*?)<\/(?:b|strong)>/i
    ) || html.match(/Department\s+of\s+([^,<.]+)/i);
  if (match && match[1]) return match[1].replace(/<[^>]+>/g, "").trim();
  return "Computer Science and Engineering";
};

const extractBootcampTitle = (html) => {
  if (!html) return "Innovation & Prototyping Bootcamp";
  const match =
    html.match(
      /bootcamp\s+on\s*(?:<[^>]+>\s*)*<(?:b|strong)[^>]*>(.*?)<\/(?:b|strong)>/i
    ) || html.match(/bootcamp\s+on\s+([^,<.]+)/i);
  if (match && match[1]) return match[1].replace(/<[^>]+>/g, "").trim();
  return "Innovation & Prototyping Bootcamp";
};

const extractDates = (html) => {
  const result = { startDate: "", endDate: "" };
  if (!html) return result;
  const match =
    html.match(
      /from\s*<(?:b|strong)[^>]*>(.*?)<\/(?:b|strong)>\s*to\s*<(?:b|strong)[^>]*>(.*?)<\/(?:b|strong)>/i
    ) ||
    html.match(
      /from\s+([0-9]{2}[-/][0-9]{2}[-/][0-9]{4})\s+to\s+([0-9]{2}[-/][0-9]{2}[-/][0-9]{4})/i
    );
  if (match) {
    result.startDate = match[1].replace(/<[^>]+>/g, "").trim();
    result.endDate = match[2].replace(/<[^>]+>/g, "").trim();
  }
  return result;
};

const updateContentWithNewName = (html, newName) => {
  if (!html || !html.trim()) {
    return `This is to certify that <b>${newName}</b> of <b>Vel Tech High Tech Dr. Rangarajan Dr. Sakunthala Engineering College</b>, Department of <b>Computer Science and Engineering</b>, has actively participated in and successfully completed the bootcamp on <span style="color: #7e22ce;"><b>INNOVATION &amp; PROTOTYPING BOOTCAMP</b></span> from <b style="white-space: nowrap;">10-01-2026</b> to <b style="white-space: nowrap;">15-01-2026</b>, organized by the <b>AICTE IDEA Lab</b>.`;
  }

  const certifyRegex =
    /(This is to certify that\s*)((?:<[^>]+>\s*)*)([\s\S]*?)((?:\s*<\/[^>]+>)*)(\s+of\b|\s*,)/i;
  if (certifyRegex.test(html)) {
    return html.replace(certifyRegex, `$1$2${newName}$4$5`);
  }

  const firstBRegex =
    /(<b[^>]*>)((?:<[^>]+>\s*)*)([\s\S]*?)((?:\s*<\/[^>]+>)*)(<\/b>)/i;
  if (firstBRegex.test(html)) {
    return html.replace(firstBRegex, `$1$2${newName}$4$5`);
  }

  return html;
};

export default function AdminBootcampCertificate() {
  const certCanvasRef = useRef(null);
  const editorRef = useRef(null);

  // Default to "batch" so multi-student cross-department workflow is front and center
  const [activeTab, setActiveTab] = useState("batch");

  // Departments loaded from backend `departmentsil` table (with fallback)
  const [departments, setDepartments] = useState(DEFAULT_DEPARTMENTS);

  const [formData, setFormData] = useState({
    contentHtml: DEFAULT_CONTENT_HTML,
    studentName: "Aditya S. Nair",
    department: "Computer Science and Engineering",
    bootcampName: "Innovation & Prototyping Bootcamp",
    rollNumber: "",
    email: "",
    certificateNumber: "VTHT-IDEA-BTC-2026-0101",
    fontSizePt: 17,
    textColor: "#1e293b",
  });

  const [selectionPopup, setSelectionPopup] = useState({
    visible: false,
    x: 0,
    y: 0,
    text: "",
  });

  const [issuedRecords, setIssuedRecords] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("ALL");
  const [isGeneratingJpeg, setIsGeneratingJpeg] = useState(false);
  const [isDownloadingAll, setIsDownloadingAll] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState("");
  const [zipCaptureRecord, setZipCaptureRecord] = useState(null);
  const zipCaptureRef = useRef(null);
  const [isMailing, setIsMailing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [emailStatus, setEmailStatus] = useState(null);
  const [issueAlert, setIssueAlert] = useState(null);
  const [showQrSettings, setShowQrSettings] = useState(false);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [previewModalRecord, setPreviewModalRecord] = useState(null);

  const [verificationHost, setVerificationHost] = useState(() => {
    try {
      const saved = localStorage.getItem("aicte_verification_host");
      if (saved && saved.trim()) {
        const isLoopback =
          saved.includes("localhost") || saved.includes("127.0.0.1");
        const isLocalIp = saved.includes("150.50.") || isLoopback;
        const isLive =
          typeof window !== "undefined" &&
          window.location.hostname.includes("velhightech.com");
        if (!isLoopback && (!isLive || !isLocalIp)) return saved.trim();
      }
      return "https://aicteidealab.velhightech.com";
    } catch {
      return "https://aicteidealab.velhightech.com";
    }
  });

  const currentVerificationUrl = getCertificateVerificationUrl(
    formData.certificateNumber,
    formData.studentName,
    {
      type: "bootcamp",
      rollNumber: formData.rollNumber,
      domain: formData.bootcampName || extractBootcampTitle(formData.contentHtml),
      department: formData.department || extractDepartment(formData.contentHtml),
    },
    verificationHost
  );

  useEffect(() => {
    fetchDepartmentOptions().then((list) => setDepartments(list));
  }, []);

  useEffect(() => {
    if (
      activeTab === "studio" &&
      editorRef.current &&
      editorRef.current.innerHTML !== formData.contentHtml
    ) {
      editorRef.current.innerHTML = formData.contentHtml;
    }
  }, [activeTab]);

  const fetchRecords = async () => {
    try {
      const res = await fetch(
        `${API_BASE_URL}/api/certificates/bootcamp_list.php`
      );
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
            studentName:
              item.student_name ||
              extractStudentName(parsedStyle.cleanHtml) ||
              "Student",
            rollNumber: item.roll_number || "",
            email: item.email || "",
            department:
              item.department || extractDepartment(parsedStyle.cleanHtml),
            bootcampName:
              item.bootcamp_name ||
              item.domain ||
              extractBootcampTitle(parsedStyle.cleanHtml),
            domain: item.domain || "",
            startDate: item.start_date || extractDates(parsedStyle.cleanHtml).startDate,
            endDate: item.end_date || extractDates(parsedStyle.cleanHtml).endDate,
            contentHtml: parsedStyle.cleanHtml,
            certificateNumber: item.certificate_number,
            fontSizePt: parsedStyle.fontSizePt,
            textColor: parsedStyle.textColor,
            status: item.status || "Issued",
            issueDate: item.issued_at
              ? item.issued_at.split(" ")[0]
              : item.created_at
                ? item.created_at.split(" ")[0]
                : new Date().toISOString().split("T")[0],
          };
        });
        setIssuedRecords(mapped);
      }
    } catch (err) {
      console.warn("Could not fetch bootcamp records from database:", err);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, []);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleEditorInput = (e) => {
    const html = e.currentTarget.innerHTML;
    const detectedName = extractStudentName(html);
    const detectedDept = extractDepartment(html);
    setFormData((prev) => ({
      ...prev,
      contentHtml: html,
      studentName: detectedName || prev.studentName,
      department: detectedDept || prev.department,
    }));
  };

  const handleStudentNameChange = (newName) => {
    setFormData((prev) => {
      const updatedHtml = updateContentWithNewName(prev.contentHtml, newName);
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

  const handleDepartmentChange = (newDept) => {
    setFormData((prev) => {
      const updatedHtml = updateContentWithNewDepartment(
        prev.contentHtml,
        newDept
      );
      if (editorRef.current && editorRef.current.innerHTML !== updatedHtml) {
        editorRef.current.innerHTML = updatedHtml;
      }
      return {
        ...prev,
        department: newDept,
        contentHtml: updatedHtml,
      };
    });
  };

  const updateSelectionPopup = () => {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed || !editorRef.current) {
      setSelectionPopup((prev) =>
        prev.visible ? { visible: false, x: 0, y: 0, text: "" } : prev
      );
      return;
    }

    if (!editorRef.current.contains(selection.anchorNode)) {
      setSelectionPopup((prev) =>
        prev.visible ? { visible: false, x: 0, y: 0, text: "" } : prev
      );
      return;
    }

    const text = selection.toString().trim();
    if (text.length === 0) {
      setSelectionPopup((prev) =>
        prev.visible ? { visible: false, x: 0, y: 0, text: "" } : prev
      );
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
    } catch {
      // Ignore range errors
    }
  };

  const applyFormat = (command, value = null) => {
    if (!editorRef.current) return;
    editorRef.current.focus();
    document.execCommand(command, false, value);
    const updatedHtml = editorRef.current.innerHTML;
    const detectedName = extractStudentName(updatedHtml);
    setFormData((prev) => ({
      ...prev,
      contentHtml: updatedHtml,
      studentName: detectedName || prev.studentName,
    }));
    setTimeout(updateSelectionPopup, 50);
  };

  const applyTextColor = (colorHex) => {
    if (!editorRef.current) return;
    editorRef.current.focus();
    document.execCommand("foreColor", false, colorHex);
    const updatedHtml = editorRef.current.innerHTML;
    setFormData((prev) => ({
      ...prev,
      contentHtml: updatedHtml,
    }));
    setTimeout(updateSelectionPopup, 50);
  };

  const generateNewCertNo = () => {
    const randomHex = Math.floor(1000 + Math.random() * 9000);
    handleChange("certificateNumber", `VTHT-IDEA-BTC-2026-${randomHex}`);
  };

  const handleQuickSample = () => {
    setFormData({
      contentHtml: DEFAULT_CONTENT_HTML,
      studentName: "Aditya S. Nair",
      department: "Computer Science and Engineering",
      bootcampName: "Innovation & Prototyping Bootcamp",
      rollNumber: "",
      email: "",
      certificateNumber: `VTHT-IDEA-BTC-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      fontSizePt: 17,
      textColor: "#1e293b",
    });
    if (editorRef.current) {
      editorRef.current.innerHTML = DEFAULT_CONTENT_HTML;
    }
    setEmailStatus(null);
  };

  const handleClearForm = () => {
    const emptyContent = "";
    setFormData({
      contentHtml: emptyContent,
      studentName: "",
      department: departments[0]?.name || "Computer Science and Engineering",
      bootcampName: "",
      rollNumber: "",
      email: "",
      certificateNumber: `VTHT-IDEA-BTC-2026-${Math.floor(1000 + Math.random() * 9000)}`,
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

  const saveAndIssueCertificate = async () => {
    const certNum = (formData.certificateNumber || "").trim();
    const resolvedName = (
      formData.studentName ||
      extractStudentName(formData.contentHtml) ||
      ""
    ).trim();

    if (!certNum) {
      alert("Please enter or generate a Certificate ID before issuing.");
      return false;
    }
    if (!resolvedName) {
      alert("Please specify the student's full name before issuing.");
      return false;
    }

    const resolvedDept =
      formData.department || extractDepartment(formData.contentHtml);
    const resolvedTitle =
      formData.bootcampName || extractBootcampTitle(formData.contentHtml);
    const { startDate, endDate } = extractDates(formData.contentHtml);
    const selectedFontSizePt = Number(formData.fontSizePt) || 17;
    const selectedTextColor = formData.textColor || "#1e293b";
    const cleanContentHtml = (formData.contentHtml || "")
      .replace(STYLE_META_REGEX, "")
      .trim();
    const storedContentHtml = embedCertificateStyle(
      cleanContentHtml,
      selectedFontSizePt,
      selectedTextColor
    );

    try {
      setIsSaving(true);
      const response = await fetch(
        `${API_BASE_URL}/api/certificates/save_bootcamp_certificate.php`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            certificate_number: certNum,
            student_name: resolvedName,
            roll_number: formData.rollNumber || "",
            email: formData.email || "",
            certificate_content: storedContentHtml,
            institution:
              "Vel Tech High Tech Dr. Rangarajan Dr. Sakunthala Engineering College",
            department: resolvedDept,
            bootcamp_name: resolvedTitle,
            domain: resolvedTitle,
            start_date: startDate,
            end_date: endDate,
            font_size_pt: selectedFontSizePt,
            text_color: selectedTextColor,
            status: "Issued",
          }),
        }
      );

      const resData = await response.json();
      if (resData.status === "success") {
        fetchRecords();
        setIssueAlert({
          type: "success",
          message: `Bootcamp certificate ${certNum} for "${resolvedName}" (${resolvedDept}) has been saved!`,
        });
        return true;
      } else {
        alert(`Notice: ${resData.message || "Failed to save to database"}`);
        return false;
      }
    } catch (err) {
      console.error("Save bootcamp certificate error:", err);
      alert("Network or database error occurred while saving the certificate.");
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  const handleNextStudent = () => {
    const newCertId = `VTHT-IDEA-BTC-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const nextHtml = updateContentWithNewName(formData.contentHtml, "");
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

  const handleDownloadJpeg = async () => {
    if (!certCanvasRef.current) return;
    try {
      setIsGeneratingJpeg(true);
      const saved = await saveAndIssueCertificate();
      if (!saved) return;

      const dataUrl = await captureCertificateJpeg(certCanvasRef.current, {
        quality: 0.98,
        targetWidth: 2048,
      });
      const resolvedName =
        formData.studentName ||
        extractStudentName(formData.contentHtml) ||
        "Candidate";
      const safeName = resolvedName.trim().replace(/[^a-zA-Z0-9_-]/g, "_");
      const link = document.createElement("a");
      link.download = `Bootcamp_Certificate_${safeName}_${formData.certificateNumber}.jpg`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error("Failed to generate JPEG image:", err);
      alert("Error generating certificate image. Please check console.");
    } finally {
      setIsGeneratingJpeg(false);
    }
  };

  const handleDownloadWebp = async () => {
    if (!certCanvasRef.current) return;
    try {
      setIsGeneratingJpeg(true);
      const saved = await saveAndIssueCertificate();
      if (!saved) return;

      const dataUrl = await captureCertificateWebp(certCanvasRef.current, {
        quality: 0.98,
        targetWidth: 2048,
      });
      const resolvedName =
        formData.studentName ||
        extractStudentName(formData.contentHtml) ||
        "Candidate";
      const safeName = resolvedName.trim().replace(/[^a-zA-Z0-9_-]/g, "_");
      const link = document.createElement("a");
      link.download = `Bootcamp_Certificate_${safeName}_${formData.certificateNumber}.webp`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error("Failed to generate WebP image:", err);
      alert(err.message || "Error generating WebP certificate image.");
    } finally {
      setIsGeneratingJpeg(false);
    }
  };

  const handleDownloadPdf = async () => {
    if (!certCanvasRef.current) return;
    try {
      setIsGeneratingJpeg(true);
      const saved = await saveAndIssueCertificate();
      if (!saved) return;

      const resolvedName =
        formData.studentName ||
        extractStudentName(formData.contentHtml) ||
        "Candidate";
      await downloadBootcampPdfFromNode({
        node: certCanvasRef.current,
        studentName: resolvedName,
        certificateNumber: formData.certificateNumber,
      });
    } catch (err) {
      console.error("PDF generation failed:", err);
      alert(
        "Failed to download PDF. Please check your backend connection and try again."
      );
    } finally {
      setIsGeneratingJpeg(false);
    }
  };

  const handleSendEmail = async () => {
    if (!formData.email || !formData.email.includes("@")) {
      alert("Please enter a valid student email address before sending.");
      return;
    }
    if (!certCanvasRef.current) return;

    try {
      setIsMailing(true);
      setEmailStatus(null);

      const saved = await saveAndIssueCertificate();
      if (!saved) return;

      const dataUrl = await captureCertificateJpeg(certCanvasRef.current, {
        quality: 0.97,
        targetWidth: 2048,
      });

      const resolvedName =
        formData.studentName ||
        extractStudentName(formData.contentHtml) ||
        "Student";
      const resolvedDept =
        formData.department || extractDepartment(formData.contentHtml);
      const resolvedTitle =
        formData.bootcampName || extractBootcampTitle(formData.contentHtml);
      const { startDate, endDate } = extractDates(formData.contentHtml);

      const response = await fetch(
        `${API_BASE_URL}/api/certificates/mail_bootcamp_certificate.php`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: formData.email,
            student_name: resolvedName,
            certificate_number: formData.certificateNumber,
            department: resolvedDept,
            bootcamp_name: resolvedTitle,
            domain: resolvedTitle,
            organization: "AICTE IDEA LAB, Vel Tech High Tech",
            from_date: startDate,
            to_date: endDate,
            image_base64: dataUrl,
          }),
        }
      );

      const result = await response.json();
      if (result.status === "success") {
        setEmailStatus({
          type: "success",
          message:
            result.message || "Bootcamp certificate successfully emailed!",
        });
      } else {
        setEmailStatus({
          type: "error",
          message: result.message || "Failed to deliver email.",
        });
      }
    } catch (err) {
      console.error("Email send error:", err);
      setEmailStatus({
        type: "error",
        message: "Network error occurred while connecting to mail service.",
      });
    } finally {
      setIsMailing(false);
    }
  };

  const handleLoadRecord = (record) => {
    const rawContent =
      record.contentHtml ||
      `This is to certify that <b>${record.studentName || "PARTICIPANT"}</b> has completed the bootcamp program at AICTE IDEA LAB.`;
    const parsedStyle = parseCertificateStyle(
      rawContent,
      record.fontSizePt,
      record.textColor
    );

    setFormData({
      contentHtml: parsedStyle.cleanHtml,
      studentName:
        record.studentName || extractStudentName(parsedStyle.cleanHtml) || "",
      department:
        record.department || extractDepartment(parsedStyle.cleanHtml),
      bootcampName:
        record.bootcampName || extractBootcampTitle(parsedStyle.cleanHtml),
      rollNumber: record.rollNumber || "",
      email: record.email || "",
      certificateNumber:
        record.certificateNumber ||
        `VTHT-IDEA-BTC-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      fontSizePt: parsedStyle.fontSizePt,
      textColor: parsedStyle.textColor,
    });

    if (editorRef.current) {
      editorRef.current.innerHTML = parsedStyle.cleanHtml;
    }

    setActiveTab("studio");
    setEmailStatus(null);
  };

  const handleDeleteRecord = async (record) => {
    if (
      window.confirm(
        `Are you sure you want to delete bootcamp certificate ${record.certificateNumber} from the database?`
      )
    ) {
      try {
        await fetch(
          `${API_BASE_URL}/api/certificates/delete_bootcamp_certificate.php`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              id: record.id,
              certificate_number: record.certificateNumber,
            }),
          }
        );
      } catch (err) {
        console.warn("Delete request error:", err);
      }
      setIssuedRecords((prev) =>
        prev.filter(
          (r) =>
            r.id !== record.id &&
            r.certificateNumber !== record.certificateNumber
        )
      );
    }
  };

  const studioDeptOptions = mergeDepartmentOption(
    departments,
    formData.department
  );

  // Download all issued bootcamp certificates (PDFs + Excel .xlsx) as a single ZIP
  const handleDownloadAllZip = async (recordsToExport) => {
    const targets = (recordsToExport || issuedRecords).filter(
      (r) => (r.status || "Issued") === "Issued"
    );
    if (targets.length === 0) {
      alert("No issued bootcamp certificates available to download.");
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
          bootcamp_name: rec.bootcampName || extractBootcampTitle(rec.contentHtml),
          program: rec.bootcampName || extractBootcampTitle(rec.contentHtml),
          domain: rec.domain || rec.bootcampName || "",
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
        section: "bootcamp",
        items: payloadItems,
      });
    } catch (err) {
      console.error("Bootcamp bulk ZIP error:", err);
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
      (r.bootcampName && r.bootcampName.toLowerCase().includes(q)) ||
      (r.department && r.department.toLowerCase().includes(q)) ||
      (r.rollNumber && r.rollNumber.toLowerCase().includes(q)) ||
      (r.certificateNumber && r.certificateNumber.toLowerCase().includes(q)) ||
      (r.contentHtml && r.contentHtml.toLowerCase().includes(q));

    const matchesDept =
      departmentFilter === "ALL" ||
      (r.department || "").toLowerCase() === departmentFilter.toLowerCase();

    return matchesSearch && matchesDept;
  });

  return (
    <div style={{ paddingBottom: "50px" }}>
      {/* Floating Selection Formatting Toolbar */}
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
            boxShadow:
              "0 14px 35px -4px rgba(0, 0, 0, 0.4), 0 4px 6px -2px rgba(0, 0, 0, 0.25)",
            display: "flex",
            alignItems: "center",
            gap: "6px",
          }}
        >
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              applyFormat("bold");
            }}
            title="Make Bold"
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
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              applyFormat("italic");
            }}
            title="Italic"
            style={{
              background: "rgba(255,255,255,0.12)",
              color: "#ffffff",
              border: "none",
              borderRadius: "5px",
              padding: "5px 8px",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
            }}
          >
            <Italic size={13} />
          </button>
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              applyFormat("underline");
            }}
            title="Underline"
            style={{
              background: "rgba(255,255,255,0.12)",
              color: "#ffffff",
              border: "none",
              borderRadius: "5px",
              padding: "5px 8px",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
            }}
          >
            <Underline size={13} />
          </button>
          <span
            style={{
              width: "1px",
              height: "18px",
              background: "rgba(255,255,255,0.2)",
              margin: "0 2px",
            }}
          />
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
                }}
              />
            ))}
          </div>
        </div>
      )}

      {/* Page Title & Tabs */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          flexWrap: "wrap",
          gap: "16px",
          marginBottom: "16px",
        }}
      >
        <PageHeader
          title="General Certificates — Bootcamp"
          subtitle="Issue bootcamp certificates across multiple departments with per-student department dropdowns, live preview & review, PDF/JPEG export, and automated email delivery."
        />

        <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
          <button
            type="button"
            disabled={isDownloadingAll || issuedRecords.filter((r) => (r.status || "Issued") === "Issued").length === 0}
            onClick={() => handleDownloadAllZip(issuedRecords)}
            title="Download all issued bootcamp certificates (PDFs) + student details (Excel .xlsx) as ZIP"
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

        <div
          style={{
            display: "flex",
            background: "#f1f5f9",
            padding: "4px",
            borderRadius: "10px",
            gap: "4px",
            flexWrap: "wrap",
          }}
        >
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
              boxShadow:
                activeTab === "batch" ? "0 2px 6px rgba(0,0,0,0.06)" : "none",
            }}
          >
            <Users size={16} />
            Batch Issue (Preview &amp; Mail)
          </button>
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
              boxShadow:
                activeTab === "studio" ? "0 2px 6px rgba(0,0,0,0.06)" : "none",
            }}
          >
            <Sparkles size={16} />
            Live Certificate Studio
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
              boxShadow:
                activeTab === "registry" ? "0 2px 6px rgba(0,0,0,0.06)" : "none",
            }}
          >
            <FileSpreadsheet size={16} />
            Registry &amp; Issued List ({issuedRecords.length})
          </button>
        </div>
        </div>
      </div>

      {/* ================= TAB 1: BATCH ISSUE (PER-STUDENT DEPT + PREVIEW + MAIL) ================= */}
      {activeTab === "batch" && (
        <BootcampBatchSection
          departments={departments}
          existingCertNumbers={issuedRecords.map((r) => r.certificateNumber)}
          verificationHost={verificationHost}
          onCertificatesGenerated={() => {
            fetchRecords();
          }}
        />
      )}

      {/* ================= TAB 2: LIVE CERTIFICATE STUDIO ================= */}
      {activeTab === "studio" && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(430px, 1fr))",
            gap: "24px",
            alignItems: "start",
          }}
        >
          {/* LEFT: Content Editor & Metadata */}
          <div
            style={{
              background: "#ffffff",
              borderRadius: "16px",
              border: "1px solid #e2e8f0",
              padding: "24px",
              boxShadow: "0 4px 16px rgba(15, 23, 42, 0.04)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "16px",
                borderBottom: "1px solid #f1f5f9",
                paddingBottom: "12px",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <FileText size={18} color="#2563eb" />
                <h3
                  style={{
                    margin: 0,
                    fontSize: "16px",
                    fontWeight: "700",
                    color: "#0f172a",
                  }}
                >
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
                Type content freely. <strong>Select any text</strong> to pop up{" "}
                <strong>Bold</strong> &amp; <strong>Color</strong> options.
              </span>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                saveAndIssueCertificate();
              }}
              style={{ display: "flex", flexDirection: "column", gap: "16px" }}
            >
              {/* Rich Text Editor */}
              <div>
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
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: "5px",
                    }}
                  >
                    <button
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        applyFormat("bold");
                      }}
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
                    <button
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        applyFormat("italic");
                      }}
                      style={{
                        padding: "5px 8px",
                        borderRadius: "6px",
                        border: "1px solid #cbd5e1",
                        background: "#ffffff",
                        color: "#334155",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                      }}
                    >
                      <Italic size={14} />
                    </button>
                    <button
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        applyFormat("underline");
                      }}
                      style={{
                        padding: "5px 8px",
                        borderRadius: "6px",
                        border: "1px solid #cbd5e1",
                        background: "#ffffff",
                        color: "#334155",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                      }}
                    >
                      <Underline size={14} />
                    </button>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "3px",
                        padding: "2px 6px",
                        background: "#ffffff",
                        border: "1px solid #cbd5e1",
                        borderRadius: "6px",
                        marginLeft: "4px",
                      }}
                    >
                      <Palette
                        size={13}
                        style={{ color: "#64748b", marginRight: "3px" }}
                      />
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
                    </div>
                  </div>
                </div>

                <div
                  ref={editorRef}
                  contentEditable
                  suppressContentEditableWarning
                  onInput={handleEditorInput}
                  onMouseUp={updateSelectionPopup}
                  onKeyUp={updateSelectionPopup}
                  onSelect={updateSelectionPopup}
                  style={{
                    minHeight: "160px",
                    maxHeight: "280px",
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
                    textAlign: "justify",
                    textJustify: "inter-word",
                  }}
                />
              </div>

              {/* Metadata */}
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
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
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
                      Student Full Name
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
                      Student Email (for delivery) *
                    </label>
                    <input
                      type="email"
                      placeholder="student@velhightech.com"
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

                {/* Department Dropdown (synced live with editor & preview) */}
                <div>
                  <label
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "5px",
                      fontSize: "12px",
                      fontWeight: "600",
                      color: "#334155",
                      marginBottom: "4px",
                    }}
                  >
                    <Building2 size={13} color="#2563eb" />
                    Department (updates certificate live)
                  </label>
                  <select
                    value={formData.department}
                    onChange={(e) => handleDepartmentChange(e.target.value)}
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      borderRadius: "6px",
                      border: "1px solid #93c5fd",
                      background: "#eff6ff",
                      color: "#1e3a8a",
                      fontSize: "13px",
                      fontWeight: "600",
                    }}
                  >
                    {studioDeptOptions.map((dept) => (
                      <option key={dept.id || dept.name} value={dept.name}>
                        {dept.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Bootcamp Title & Roll Number */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1.4fr 0.8fr",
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
                      Bootcamp Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Innovation & Prototyping Bootcamp"
                      value={formData.bootcampName}
                      onChange={(e) =>
                        handleChange("bootcampName", e.target.value)
                      }
                      style={{
                        width: "100%",
                        padding: "8px 12px",
                        borderRadius: "6px",
                        border: "1px solid #cbd5e1",
                        fontSize: "13px",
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
                      Roll / VH No
                    </label>
                    <input
                      type="text"
                      placeholder="Optional"
                      value={formData.rollNumber}
                      onChange={(e) =>
                        handleChange("rollNumber", e.target.value)
                      }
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

                {/* Certificate ID & QR Link */}
                <div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: "4px",
                    }}
                  >
                    <label
                      style={{
                        fontSize: "12px",
                        fontWeight: "600",
                        color: "#334155",
                      }}
                    >
                      Certificate ID &amp; Verification Code
                    </label>
                    <button
                      type="button"
                      onClick={generateNewCertNo}
                      style={{
                        fontSize: "11px",
                        color: "#2563eb",
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        fontWeight: "600",
                      }}
                    >
                      Generate New ID
                    </button>
                  </div>
                  <input
                    type="text"
                    value={formData.certificateNumber}
                    onChange={(e) =>
                      handleChange("certificateNumber", e.target.value)
                    }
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

                  <div
                    style={{
                      marginTop: "8px",
                      background: "#f0fdf4",
                      border: "1px solid #bbf7d0",
                      borderRadius: "8px",
                      padding: "9px 12px",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        flexWrap: "wrap",
                        gap: "6px",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "6px",
                          fontSize: "11.5px",
                          color: "#166534",
                          fontWeight: "600",
                        }}
                      >
                        <QrCode size={14} style={{ color: "#16a34a" }} />
                        <span>QR Verification Link:</span>
                      </div>
                      <div style={{ display: "flex", gap: "6px" }}>
                        <a
                          href={currentVerificationUrl}
                          target="_blank"
                          rel="noopener noreferrer"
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
                          {showQrSettings ? "Hide" : "Host"}
                        </button>
                      </div>
                    </div>

                    {showQrSettings && (
                      <div style={{ marginTop: "8px" }}>
                        <input
                          type="text"
                          value={verificationHost}
                          onChange={(e) => {
                            const val = e.target.value;
                            setVerificationHost(val);
                            try {
                              if (val.trim()) {
                                localStorage.setItem(
                                  "aicte_verification_host",
                                  val.trim()
                                );
                              } else {
                                localStorage.removeItem(
                                  "aicte_verification_host"
                                );
                              }
                            } catch {
                              // Ignore storage errors
                            }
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
                      </div>
                    )}
                  </div>
                </div>

                {/* Scale & Base Color */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1.2fr 1fr",
                    gap: "12px",
                    alignItems: "center",
                  }}
                >
                  <div>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: "6px",
                      }}
                    >
                      <label
                        style={{
                          fontSize: "12px",
                          fontWeight: "700",
                          color: "#1e293b",
                          display: "flex",
                          alignItems: "center",
                          gap: "6px",
                        }}
                      >
                        <Sliders size={13} style={{ color: "#2563eb" }} />
                        Scale (16–18 pt)
                      </label>
                    </div>
                    <div style={{ display: "flex", gap: "6px" }}>
                      {[16, 17, 18].map((pt) => {
                        const selected = (formData.fontSizePt || 17) === pt;
                        return (
                          <button
                            key={pt}
                            type="button"
                            onClick={() => handleChange("fontSizePt", pt)}
                            style={{
                              flex: 1,
                              padding: "5px 2px",
                              fontSize: "11px",
                              fontWeight: selected ? "700" : "500",
                              borderRadius: "6px",
                              border: selected
                                ? "1.5px solid #2563eb"
                                : "1px solid #cbd5e1",
                              background: selected ? "#eff6ff" : "#ffffff",
                              color: selected ? "#1d4ed8" : "#475569",
                              cursor: "pointer",
                            }}
                          >
                            {pt} pt
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div>
                    <div style={{ marginBottom: "6px" }}>
                      <label
                        style={{
                          fontSize: "12px",
                          fontWeight: "700",
                          color: "#1e293b",
                          display: "flex",
                          alignItems: "center",
                          gap: "5px",
                        }}
                      >
                        <Palette size={13} style={{ color: "#2563eb" }} />
                        Base Color
                      </label>
                    </div>
                    <div style={{ display: "flex", gap: "6px" }}>
                      {[
                        { name: "Slate", value: "#1e293b" },
                        { name: "Navy", value: "#0f172a" },
                        { name: "Black", value: "#000000" },
                      ].map((preset) => {
                        const selected =
                          (formData.textColor || "#1e293b") === preset.value;
                        return (
                          <button
                            key={preset.name}
                            type="button"
                            onClick={() =>
                              handleChange("textColor", preset.value)
                            }
                            style={{
                              flex: 1,
                              padding: "5px 2px",
                              fontSize: "11px",
                              fontWeight: selected ? "700" : "500",
                              borderRadius: "6px",
                              border: selected
                                ? "1.5px solid #2563eb"
                                : "1px solid #cbd5e1",
                              background: selected ? "#eff6ff" : "#ffffff",
                              color: selected ? "#1d4ed8" : "#475569",
                              cursor: "pointer",
                            }}
                          >
                            {preset.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Download Actions */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr 1fr",
                  gap: "10px",
                }}
              >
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
                    fontSize: "13px",
                    fontWeight: "600",
                  }}
                >
                  <Printer size={16} />
                  Download PDF
                </Button>
              </div>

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
                  }}
                >
                  <div
                    style={{ display: "flex", alignItems: "center", gap: "8px" }}
                  >
                    <CheckCircle2 size={18} color="#16a34a" />
                    <span>{issueAlert.message}</span>
                  </div>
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
                    Next Student
                  </button>
                </div>
              )}

              {/* Primary Actions: Mail & Issue */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1.2fr",
                  gap: "10px",
                }}
              >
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
                    background: isMailing
                      ? "#94a3b8"
                      : "linear-gradient(135deg, #059669 0%, #047857 100%)",
                    color: "#ffffff",
                    fontSize: "13px",
                    fontWeight: "700",
                    cursor: isMailing || isSaving ? "not-allowed" : "pointer",
                  }}
                >
                  {isMailing ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <Send size={16} />
                  )}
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
                  }}
                >
                  {isSaving ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <CheckCircle2 size={16} />
                  )}
                  {isSaving ? "Saving..." : "Issue & Save Certificate"}
                </button>
              </div>

              {emailStatus && (
                <div
                  style={{
                    padding: "10px 14px",
                    borderRadius: "8px",
                    fontSize: "12.5px",
                    fontWeight: "600",
                    background:
                      emailStatus.type === "success" ? "#ecfdf5" : "#fef2f2",
                    color:
                      emailStatus.type === "success" ? "#065f46" : "#b91c1c",
                    border:
                      emailStatus.type === "success"
                        ? "1px solid #a7f3d0"
                        : "1px solid #fecaca",
                  }}
                >
                  {emailStatus.message}
                </div>
              )}
            </form>
          </div>

          {/* RIGHT: Live Preview Canvas */}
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
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "14px",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <span
                    style={{
                      display: "inline-block",
                      width: "8px",
                      height: "8px",
                      borderRadius: "50%",
                      backgroundColor: "#10b981",
                    }}
                  />
                  <h4
                    style={{
                      margin: 0,
                      fontSize: "14.5px",
                      fontWeight: "700",
                      color: "#0f172a",
                    }}
                  >
                    Live Bootcamp Certificate Preview
                  </h4>
                </div>
                <span style={{ fontSize: "12px", color: "#64748b" }}>
                  {formData.department}
                </span>
              </div>

              <div
                style={{
                  background: "#f8fafc",
                  padding: "12px",
                  borderRadius: "12px",
                  border: "1px dashed #cbd5e1",
                  display: "flex",
                  justifyContent: "center",
                }}
              >
                <BootcampCertificateTemplate
                  ref={certCanvasRef}
                  onQrClick={() => setIsQrModalOpen(true)}
                  data={{
                    ...formData,
                    bootcampTitle: formData.bootcampName,
                    verificationUrl: currentVerificationUrl,
                  }}
                />
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginTop: "14px",
                  paddingTop: "12px",
                  borderTop: "1px solid #f1f5f9",
                }}
              >
                <span style={{ fontSize: "12px", color: "#64748b" }}>
                  Resolution: <strong>1024 x 1536 px (Portrait)</strong>
                </span>
                <button
                  type="button"
                  onClick={() => setIsQrModalOpen(true)}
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
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 3: REGISTRY & ISSUED LIST ================= */}
      {activeTab === "registry" && (
        <div>
          <Card style={{ marginBottom: "20px", padding: "16px 20px" }}>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "12px",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "10px",
                  flex: 1,
                  minWidth: "260px",
                }}
              >
                <div
                  style={{ position: "relative", flex: 1, maxWidth: "380px" }}
                >
                  <Search
                    size={18}
                    style={{
                      position: "absolute",
                      left: "12px",
                      top: "50%",
                      transform: "translateY(-50%)",
                      color: "#94a3b8",
                    }}
                  />
                  <input
                    type="text"
                    placeholder="Search student, department, bootcamp, or ID..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{
                      width: "100%",
                      padding: "9px 12px 9px 38px",
                      borderRadius: "8px",
                      border: "1px solid #cbd5e1",
                      fontSize: "13.5px",
                    }}
                  />
                </div>

                <select
                  aria-label="Filter by department"
                  value={departmentFilter}
                  onChange={(e) => setDepartmentFilter(e.target.value)}
                  style={{
                    padding: "9px 12px",
                    borderRadius: "8px",
                    border: "1px solid #cbd5e1",
                    fontSize: "13px",
                    background: "#ffffff",
                    color: "#0f172a",
                  }}
                >
                  <option value="ALL">All Departments</option>
                  {departments.map((d) => (
                    <option key={d.id || d.name} value={d.name}>
                      {d.name}
                    </option>
                  ))}
                </select>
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
                  onClick={() => setActiveTab("batch")}
                  style={{ display: "flex", alignItems: "center", gap: "6px" }}
                >
                  <PlusCircle size={16} />
                  New Bootcamp Batch
                </Button>
              </div>
            </div>
          </Card>

          <div
            style={{
              background: "#ffffff",
              borderRadius: "14px",
              border: "1px solid #e2e8f0",
              overflow: "hidden",
              boxShadow: "0 4px 16px rgba(15, 23, 42, 0.04)",
            }}
          >
            <div style={{ overflowX: "auto" }}>
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  textAlign: "left",
                  fontSize: "13.5px",
                }}
              >
                <thead>
                  <tr
                    style={{
                      background: "#f8fafc",
                      borderBottom: "1px solid #e2e8f0",
                      color: "#475569",
                      fontWeight: "600",
                    }}
                  >
                    <th style={{ padding: "14px 18px" }}>Student</th>
                    <th style={{ padding: "14px 18px" }}>Department</th>
                    <th style={{ padding: "14px 18px" }}>Bootcamp</th>
                    <th style={{ padding: "14px 18px" }}>Certificate ID</th>
                    <th style={{ padding: "14px 18px" }}>Issued Date</th>
                    <th style={{ padding: "14px 18px", textAlign: "center" }}>
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRecords.length === 0 ? (
                    <tr>
                      <td
                        colSpan="6"
                        style={{
                          padding: "32px",
                          textAlign: "center",
                          color: "#64748b",
                        }}
                      >
                        No bootcamp certificates found matching your criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredRecords.map((record) => (
                      <tr
                        key={record.id || record.certificateNumber}
                        style={{ borderBottom: "1px solid #f1f5f9" }}
                      >
                        <td style={{ padding: "14px 18px" }}>
                          <div style={{ fontWeight: "700", color: "#0f172a" }}>
                            {record.studentName}
                          </div>
                          {record.email && (
                            <div style={{ fontSize: "12px", color: "#2563eb" }}>
                              {record.email}
                            </div>
                          )}
                        </td>
                        <td style={{ padding: "14px 18px" }}>
                          <span
                            style={{
                              display: "inline-block",
                              padding: "4px 10px",
                              borderRadius: "8px",
                              fontSize: "12px",
                              fontWeight: "600",
                              background: "#eff6ff",
                              color: "#1e3a8a",
                            }}
                          >
                            {record.department || "—"}
                          </span>
                        </td>
                        <td style={{ padding: "14px 18px", color: "#334155" }}>
                          {record.bootcampName || "Bootcamp Program"}
                        </td>
                        <td style={{ padding: "14px 18px" }}>
                          <span
                            style={{
                              fontFamily: "monospace",
                              fontWeight: "700",
                              color: "#1e3a8a",
                              background: "#eff6ff",
                              padding: "4px 8px",
                              borderRadius: "6px",
                            }}
                          >
                            {record.certificateNumber}
                          </span>
                        </td>
                        <td
                          style={{
                            padding: "14px 18px",
                            color: "#64748b",
                            fontSize: "12.5px",
                          }}
                        >
                          {record.issueDate}
                        </td>
                        <td
                          style={{ padding: "14px 18px", textAlign: "center" }}
                        >
                          <div
                            style={{
                              display: "flex",
                              gap: "6px",
                              justifyContent: "center",
                            }}
                          >
                            <button
                              onClick={() => handleLoadRecord(record)}
                              style={{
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
                              title="Delete record"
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
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Preview Modal */}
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
              maxHeight: "95vh",
              overflowY: "auto",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "16px",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <ShieldCheck size={20} color="#2563eb" />
                <span style={{ fontWeight: "700", fontSize: "16px" }}>
                  Bootcamp Certificate Preview —{" "}
                  {previewModalRecord.studentName} (
                  {previewModalRecord.department})
                </span>
              </div>
              <button
                onClick={() => setPreviewModalRecord(null)}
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
            <div
              style={{
                background: "#f8fafc",
                padding: "16px",
                borderRadius: "12px",
                border: "1px solid #e2e8f0",
                display: "flex",
                justifyContent: "center",
              }}
            >
              <BootcampCertificateTemplate
                data={{
                  ...previewModalRecord,
                  bootcampTitle: previewModalRecord.bootcampName,
                  verificationUrl: getCertificateVerificationUrl(
                    previewModalRecord.certificateNumber,
                    previewModalRecord.studentName,
                    {
                      type: "bootcamp",
                      rollNumber: previewModalRecord.rollNumber,
                      domain: previewModalRecord.bootcampName,
                      department: previewModalRecord.department,
                    },
                    verificationHost
                  ),
                }}
              />
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                gap: "10px",
                marginTop: "16px",
              }}
            >
              <Button
                variant="secondary"
                onClick={() => {
                  handleLoadRecord(previewModalRecord);
                  setPreviewModalRecord(null);
                }}
              >
                Open in Studio
              </Button>
              <Button
                variant="primary"
                onClick={() => setPreviewModalRecord(null)}
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* QR Code Modal */}
      {isQrModalOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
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
            <h3 style={{ fontSize: "18px", fontWeight: "800", marginBottom: "12px" }}>
              Bootcamp Verification QR
            </h3>
            <div
              style={{
                display: "inline-block",
                padding: "16px",
                background: "#ffffff",
                borderRadius: "16px",
                border: "2px solid #e2e8f0",
                marginBottom: "14px",
              }}
            >
              <QRCodeSVG
                value={currentVerificationUrl}
                size={210}
                level="L"
                marginSize={3}
                fgColor="#000000"
                bgColor="#ffffff"
              />
            </div>
            <div
              style={{
                fontSize: "11.5px",
                fontFamily: "monospace",
                color: "#166534",
                wordBreak: "break-all",
                marginBottom: "14px",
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
                <ExternalLink size={14} /> Open &amp; Test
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
          <BootcampCertificateTemplate
            ref={zipCaptureRef}
            data={{
              ...zipCaptureRecord,
              bootcampTitle: zipCaptureRecord.bootcampName,
              verificationUrl: getCertificateVerificationUrl(
                zipCaptureRecord.certificateNumber,
                zipCaptureRecord.studentName,
                {
                  type: "bootcamp",
                  rollNumber: zipCaptureRecord.rollNumber,
                  domain: zipCaptureRecord.bootcampName,
                  department: zipCaptureRecord.department,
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
