import API_BASE_URL from "../config/api";
import {
  STYLE_META_REGEX,
  parseCertificateStyle,
  embedCertificateStyle,
  escapeHtml,
  formatCertificateDate,
  keepTitlesWithNames,
  captureCertificateJpeg,
  captureCertificatePng,
  captureCertificateWebp,
} from "./internshipCertificateUtils";

export {
  STYLE_META_REGEX,
  parseCertificateStyle,
  embedCertificateStyle,
  escapeHtml,
  formatCertificateDate,
  keepTitlesWithNames,
  captureCertificateJpeg,
  captureCertificatePng,
  captureCertificateWebp,
};

/**
 * Fallback departments matching the `departmentsil` database table.
 * Live values are always loaded first from GET /api/departments/list.php.
 */
export const DEFAULT_DEPARTMENTS = [
  { id: 1, name: "Computer Science and Engineering", code: "CSE" },
  { id: 2, name: "Computer Science and Engineering (AI&ML)", code: "CSE_AIML" },
  { id: 3, name: "Artificial Intelligence and Data Science", code: "AIDS" },
  { id: 4, name: "Information Technology", code: "IT" },
  { id: 5, name: "Electronics and Communication Engineering", code: "ECE" },
  { id: 6, name: "Civil Engineering", code: "CIVIL" },
  { id: 7, name: "Bio Technology", code: "BIO" },
  { id: 8, name: "Mechanical Engineering", code: "MECH" },
  { id: 9, name: "Chemical Engineering", code: "CHEM" },
];

/**
 * Fetches departments from the backend API, falling back to DEFAULT_DEPARTMENTS.
 */
export const fetchDepartmentOptions = async () => {
  try {
    const res = await fetch(`${API_BASE_URL}/api/departments/list.php`);
    const json = await res.json();
    if (json.status === "success" && Array.isArray(json.data) && json.data.length > 0) {
      return json.data;
    }
  } catch (err) {
    console.warn("Could not fetch departments from API, using default list:", err);
  }
  return DEFAULT_DEPARTMENTS;
};

/**
 * Ensures the student's current department string is always selectable even if it's custom.
 */
export const mergeDepartmentOption = (departments, currentDept) => {
  const trimmed = (currentDept || "").trim();
  if (!trimmed) return departments;
  const exists = departments.some(
    (d) => d.name.toLowerCase() === trimmed.toLowerCase()
  );
  if (exists) return departments;
  return [...departments, { id: `custom-${trimmed}`, name: trimmed, code: "CUSTOM" }];
};

/**
 * Builds justified bootcamp certificate HTML for a student using their own department.
 */
export const buildBootcampCertificateHtml = ({
  studentName,
  department = "Computer Science and Engineering",
  bootcampTitle,
  domain = "",
  fromDate,
  toDate,
}) => {
  const safeName = escapeHtml((studentName || "").trim().toUpperCase());
  const safeDept = escapeHtml((department || "Computer Science and Engineering").trim());
  const safeTitle = escapeHtml(
    (bootcampTitle || domain || "INNOVATION & PROTOTYPING BOOTCAMP").trim().toUpperCase()
  );
  const safeDomain = escapeHtml((domain || "").trim());
  const safeFrom = escapeHtml(formatCertificateDate(fromDate));
  const safeTo = escapeHtml(formatCertificateDate(toDate));

  const domainClause =
    safeDomain && safeDomain.toUpperCase() !== safeTitle
      ? ` focused on <b>${safeDomain}</b>`
      : "";

  const dateClause =
    safeFrom && safeTo
      ? ` from <b style="white-space: nowrap;">${safeFrom}</b> to <b style="white-space: nowrap;">${safeTo}</b>`
      : safeFrom
        ? ` on <b style="white-space: nowrap;">${safeFrom}</b>`
        : "";

  return keepTitlesWithNames(
    `This is to certify that <b>${safeName}</b> of <b>Vel Tech High Tech Dr. Rangarajan Dr. Sakunthala Engineering College</b>, Department of <b>${safeDept}</b>, has actively participated in and successfully completed the bootcamp on <span style="color: #7e22ce;"><b>${safeTitle}</b></span>${domainClause}${dateClause}, organized by the <b>AICTE IDEA Lab</b>. During the bootcamp, the participant demonstrated enthusiasm, teamwork, and hands-on technical aptitude.`
  );
};

/**
 * Replaces the department inside `Department of <b>...</b>` in HTML while preserving formatting.
 */
export const updateContentWithNewDepartment = (html = "", newDepartment = "") => {
  if (!html || !newDepartment) return html;
  const deptTagRegex = /(Department\s+of\s*(?:<[^>]+>\s*)*)([^<]+?)((?:\s*<\/[^>]+>)*)(?=\s*[,.]|$)/i;
  if (deptTagRegex.test(html)) {
    return html.replace(deptTagRegex, `$1${escapeHtml(newDepartment)}$3`);
  }
  return html;
};

/**
 * Captures a rendered bootcamp certificate DOM node as lossless PNG (2048px wide) and downloads a portrait PDF via backend FPDF.
 */
export const downloadBootcampPdfFromNode = async ({ node, studentName, certificateNumber }) => {
  const dataUrl = await captureCertificatePng(node, {
    targetWidth: 2048,
  });

  const resolvedName = (studentName || "Candidate").trim();
  const safeName = resolvedName.replace(/[^a-zA-Z0-9_-]/g, "_") || "Candidate";
  const safeCertNo = (certificateNumber || "VTHT-IDEA-BTC").trim().replace(/[^a-zA-Z0-9_-]/g, "_");

  const pdfRes = await fetch(`${API_BASE_URL}/api/certificates/download_bootcamp_pdf.php`, {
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
  link.download = `Bootcamp_Certificate_${safeName}_${safeCertNo}.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
};
