import { toJpeg } from "html-to-image";
import API_BASE_URL from "../config/api";

export const STYLE_META_REGEX = /<!--\s*aicte-style:(\{[\s\S]*?\})\s*-->/i;

/**
 * Parses persisted fontSizePt and textColor from DB columns or embedded HTML metadata.
 */
export const parseCertificateStyle = (html = "", dbFontSizePt = null, dbTextColor = null) => {
  let fontSizePt = Number(dbFontSizePt) || 0;
  let textColor = dbTextColor && dbTextColor.trim() ? dbTextColor.trim() : "";

  const match = (html || "").match(STYLE_META_REGEX);
  if (match && match[1]) {
    try {
      const meta = JSON.parse(match[1]);
      if (!fontSizePt && meta.fontSizePt) fontSizePt = Number(meta.fontSizePt);
      if (!textColor && meta.textColor) textColor = String(meta.textColor);
    } catch {
      // Ignore malformed metadata comment
    }
  }

  return {
    cleanHtml: (html || "").replace(STYLE_META_REGEX, "").trim(),
    fontSizePt: fontSizePt >= 13 && fontSizePt <= 22 ? fontSizePt : 17,
    textColor: textColor || "#1e293b",
  };
};

/**
 * Embeds typography metadata cleanly at the end of certificate HTML so style persists even without DB ALTER.
 */
export const embedCertificateStyle = (html = "", fontSizePt = 17, textColor = "#1e293b") => {
  const cleanHtml = (html || "").replace(STYLE_META_REGEX, "").trim();
  const payload = JSON.stringify({
    fontSizePt: Number(fontSizePt) || 17,
    textColor: textColor || "#1e293b",
  });
  return `${cleanHtml}<!--aicte-style:${payload}-->`;
};

export const escapeHtml = (str = "") =>
  String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

/**
 * Formats YYYY-MM-DD (HTML date input) into DD-MM-YYYY for official certificates.
 */
export const formatCertificateDate = (dateStr = "") => {
  const trimmed = String(dateStr || "").trim();
  const isoMatch = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoMatch) {
    return `${isoMatch[3]}-${isoMatch[2]}-${isoMatch[1]}`;
  }
  return trimmed;
};

/**
 * Builds justified internship certificate HTML for a student with domain and date range.
 * Project name is kept strictly in the database to identify team members and is NOT printed on the certificate.
 */
export const buildProjectInternshipHtml = ({
  studentName,
  department = "Computer Science & Engineering",
  domain,
  fromDate,
  toDate,
}) => {
  const safeName = escapeHtml((studentName || "").trim().toUpperCase());
  const safeDept = escapeHtml((department || "Computer Science & Engineering").trim());
  const safeDomain = escapeHtml((domain || "EMBEDDED SYSTEMS & IOT").trim().toUpperCase());
  const safeFrom = escapeHtml(formatCertificateDate(fromDate));
  const safeTo = escapeHtml(formatCertificateDate(toDate));

  return `This is to certify that <b>${safeName}</b> of <b>Vel Tech High Tech Dr. Rangarajan Dr. Sakunthala Engineering College</b>, Department of <b>${safeDept}</b>, has successfully completed the internship in <span style="color: #7e22ce;"><b>${safeDomain}</b></span> from <b>${safeFrom}</b> to <b>${safeTo}</b>. During the internship, the student demonstrated dedication, enthusiasm, and professional commitment while acquiring practical knowledge and hands-on experience in the relevant domain.`;
};

/**
 * Captures a certificate DOM node cleanly without margin offsets, shadow clipping, or black background.
 */
export const captureCertificateJpeg = async (node, { quality = 0.96, pixelRatio = 2 } = {}) => {
  if (!node) throw new Error("Certificate canvas is not ready.");

  const rect = node.getBoundingClientRect();
  const width = Math.round(rect.width);
  const height = Math.round(rect.height);

  return toJpeg(node, {
    quality,
    pixelRatio,
    width,
    height,
    backgroundColor: "#ffffff",
    style: {
      margin: "0",
      boxShadow: "none",
      borderRadius: "0",
      width: `${width}px`,
      height: `${height}px`,
      maxWidth: "none",
    },
  });
};

/**
 * Captures a rendered certificate DOM node and triggers a real PDF download via backend FPDF.
 */
export const downloadCertificatePdfFromNode = async ({ node, studentName, certificateNumber }) => {
  const dataUrl = await captureCertificateJpeg(node, {
    quality: 0.98,
    pixelRatio: 2.5,
  });

  const resolvedName = (studentName || "Candidate").trim();
  const safeName = resolvedName.replace(/[^a-zA-Z0-9_-]/g, "_") || "Candidate";
  const safeCertNo = (certificateNumber || "VTHT-IDEA-INT").trim().replace(/[^a-zA-Z0-9_-]/g, "_");

  const pdfRes = await fetch(`${API_BASE_URL}/api/certificates/download_internship_pdf.php`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      image_base64: dataUrl,
      student_name: resolvedName,
      certificate_number: certificateNumber,
    }),
  });

  if (!pdfRes.ok) {
    throw new Error(`PDF endpoint returned ${pdfRes.status}`);
  }

  const contentType = pdfRes.headers.get("content-type") || "";
  if (!contentType.includes("application/pdf")) {
    throw new Error("Unexpected non-PDF response from server");
  }

  const pdfBlob = await pdfRes.blob();
  const blobUrl = URL.createObjectURL(pdfBlob);
  const link = document.createElement("a");
  link.href = blobUrl;
  link.download = `Internship_Certificate_${safeName}_${safeCertNo}.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
};
