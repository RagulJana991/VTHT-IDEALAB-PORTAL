import React, { forwardRef } from "react";
import { QRCodeSVG } from "qrcode.react";
import workshopBg from "../assets/logos/WORKSHOP.png";
import aicteLogo from "../assets/logos/AICTEUP.png";
import collegeLogo from "../assets/logos/COLLEGEUP.png";
import ideaLabLogo from "../assets/logos/IDEALABUP.png";
import intEmblemLaurelTeal from "../assets/logos/int_emblem_laurel_teal.png";
import workshopEmblemTrophy from "../assets/logos/workshop_emblem_trophy.png";
import { getCertificateVerificationUrl } from "../config/api";
import { escapeHtml, keepTitlesWithNames } from "../utils/internshipCertificateUtils";

const formatEventDate = (dateStr) => {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return String(dateStr).trim();
  return d
    .toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
    .replace(/ /g, "-");
};

const toCompactEventQrUrl = (rawUrl) => {
  if (!rawUrl) return "";
  try {
    const parsed = new URL(rawUrl);
    if (parsed.searchParams.has("cert")) {
      parsed.searchParams.delete("name");
      return parsed.toString();
    }
  } catch {
    // Fallback to rawUrl if relative/non-standard
  }
  return rawUrl;
};

/**
 * CertificateTemplate
 * Official AICTE IDEA Lab Event / Workshop Certificate Canvas
 * Connected to Event Attendance & Feedback governance.
 * Template: WORKSHOP.png (1055 x 1491 px, A4 Portrait, logo-free header)
 */
const CertificateTemplate = forwardRef(({ data = {}, onQrClick }, ref) => {
  const startDate = formatEventDate(data.start_date);
  const endDate = formatEventDate(data.end_date);
  const isRange = Boolean(startDate && endDate && startDate !== endDate);
  const singleDate =
    data.event_date ||
    startDate ||
    formatEventDate(new Date().toISOString());

  const studentName = (data.name || data.student_name || "STUDENT NAME").trim();
  const departmentName = (data.department_name || "").trim();
  const eventName = (data.event_name || "WORKSHOP / EVENT").trim();
  const certNumber = (data.certificate_number || data.cert_number || "").trim();

  const verificationUrl =
    certNumber && certNumber !== "UNAVAILABLE"
      ? getCertificateVerificationUrl(certNumber, studentName, {
          rollNumber: data.vh_number || data.roll_number || "",
          domain: eventName,
          department: departmentName,
        })
      : "";
  const compactQrUrl = toCompactEventQrUrl(verificationUrl);

  const safeName = escapeHtml(studentName.toUpperCase());
  const safeEvent = escapeHtml(eventName.toUpperCase());
  const hasSpecificDept =
    departmentName &&
    departmentName.toUpperCase() !== "VEL TECH HIGH TECH" &&
    departmentName.toUpperCase() !== "GENERAL";
  const deptClause = hasSpecificDept
    ? `, Department of <b>${escapeHtml(departmentName)}</b>`
    : "";

  const dateClause = isRange
    ? `from <b style="white-space: nowrap;">${escapeHtml(startDate)}</b> to <b style="white-space: nowrap;">${escapeHtml(endDate)}</b>`
    : `on <b style="white-space: nowrap;">${escapeHtml(singleDate)}</b>`;

  const displayHtml = keepTitlesWithNames(
    `This is to certify that <b>${safeName}</b> of <b>Vel Tech High Tech Dr. Rangarajan Dr. Sakunthala Engineering College</b>${deptClause}, has actively participated in and successfully completed <span style="color: #7e22ce;"><b>${safeEvent}</b></span> held ${dateClause}, organized by the <b>AICTE IDEA Lab</b>. We appreciate their enthusiasm, active engagement, and commitment to learning.`
  );

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        width: "100%",
        background: "transparent",
      }}
    >
      <div
        ref={ref}
        id="certificate-to-download"
        style={{
          position: "relative",
          width: "100%",
          maxWidth: "680px",
          margin: 0,
          aspectRatio: "1055 / 1491",
          containerType: "inline-size",
          backgroundImage: `url("${workshopBg}")`,
          backgroundSize: "100% 100%",
          backgroundRepeat: "no-repeat",
          backgroundPosition: "center",
          backgroundColor: "#ffffff",
          boxShadow: "0 12px 35px rgba(15, 23, 42, 0.12)",
          borderRadius: "8px",
          overflow: "hidden",
          fontFamily:
            "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
          userSelect: "none",
        }}
      >
        <style>{`
          #certificate-to-download .certificate-justified-body,
          #certificate-to-download .certificate-justified-body p,
          #certificate-to-download .certificate-justified-body div {
            text-align: justify !important;
            text-justify: inter-word !important;
            text-align-last: left !important;
            hyphens: none !important;
            word-spacing: normal !important;
          }
          #certificate-to-download .certificate-justified-body * {
            font-size: inherit !important;
            line-height: inherit !important;
            font-family: inherit !important;
          }
          #certificate-to-download .certificate-justified-body b,
          #certificate-to-download .certificate-justified-body strong {
            font-weight: 800 !important;
          }
        `}</style>

        {/* ================= TOP HEADER: Non-overlapping Official Logos ================= */}
        <div
          style={{
            position: "absolute",
            left: "25.5%",
            top: "1.8%",
            width: "49.0%",
            height: "9.6%",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            pointerEvents: "none",
            zIndex: 5,
          }}
        >
          <img
            src={aicteLogo}
            alt="AICTE Logo"
            draggable={false}
            style={{
              width: "19.1%",
              height: "auto",
              display: "block",
              flexShrink: 0,
              transform: "translateY(6%)",
            }}
          />
          <img
            src={collegeLogo}
            alt="Vel Tech High Tech Dr. Rangarajan Dr. Sakunthala Engineering College"
            draggable={false}
            style={{
              width: "47.4%",
              height: "auto",
              display: "block",
              flexShrink: 0,
              transform: "translateX(5.5%)",
            }}
          />
          <img
            src={ideaLabLogo}
            alt="AICTE IDEA Lab Logo"
            draggable={false}
            style={{
              width: "28.3%",
              height: "auto",
              display: "block",
              flexShrink: 0,
            }}
          />
        </div>

        {/* ================= MAIN CERTIFICATE BODY: Balanced Full Justification ================= */}
        <div
          style={{
            position: "absolute",
            top: "28.0%",
            left: "8.0%",
            width: "84.0%",
            height: "31.0%",
            boxSizing: "border-box",
            padding: "0.6cqw 0",
            overflow: "hidden",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "justify",
            textJustify: "inter-word",
            fontSize: "2.35cqw",
            lineHeight: 2.0,
            color: "#1e293b",
            letterSpacing: "0.1px",
          }}
        >
          <div
            className="certificate-justified-body"
            style={{
              width: "100%",
              textAlign: "justify",
              textJustify: "inter-word",
              textAlignLast: "left",
              hyphens: "none",
              overflowWrap: "break-word",
              wordSpacing: "normal",
            }}
            dangerouslySetInnerHTML={{ __html: displayHtml }}
          />
        </div>

        {/* ================= SUBTLE CERTIFICATE ID ================= */}
        {certNumber && certNumber !== "UNAVAILABLE" && (
          <div
            style={{
              position: "absolute",
              top: "71.0%",
              left: 0,
              width: "100%",
              textAlign: "center",
              fontSize: "1.45cqw",
              fontWeight: 600,
              color: "#475569",
              letterSpacing: "0.4px",
              pointerEvents: "none",
            }}
          >
            Certificate ID: {certNumber}
          </div>
        )}

        {/* ================= BOTTOM-CENTER ACADEMIC EMBLEM: Teal QR + Trophy ================= */}
        {compactQrUrl && (
          <div
            onClick={onQrClick ? onQrClick : undefined}
            title={
              onQrClick
                ? "Click to enlarge verification QR code or test link"
                : "Scan this academic emblem with mobile camera to verify certificate"
            }
            style={{
              position: "absolute",
              left: "49.76%",
              top: "87.95%",
              transform: "translate(-50%, -50%)",
              width: "14.9cqw",
              height: "14.9cqw",
              boxSizing: "border-box",
              borderRadius: "50%",
              background: "#f8df88",
              border: "0.14cqw solid #00353b",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 10,
              cursor: onQrClick ? "pointer" : "default",
              overflow: "hidden",
            }}
          >
            <img
              src={intEmblemLaurelTeal}
              alt=""
              draggable={false}
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                display: "block",
                pointerEvents: "none",
                zIndex: 1,
              }}
            />
            <div
              style={{
                position: "absolute",
                inset: "0.22cqw",
                borderRadius: "50%",
                border: "0.1cqw solid rgba(0, 53, 59, 0.85)",
                pointerEvents: "none",
                zIndex: 1,
              }}
            />
            <div
              style={{
                position: "relative",
                width: "62.5%",
                height: "62.5%",
                padding: "2%",
                boxSizing: "border-box",
                background: "#f8df88",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                zIndex: 2,
              }}
            >
              <QRCodeSVG
                value={compactQrUrl}
                size={512}
                style={{
                  width: "100%",
                  height: "100%",
                  display: "block",
                  shapeRendering: "crispEdges",
                }}
                level="Q"
                marginSize={0}
                fgColor="#00353b"
                bgColor="#f8df88"
              />
              <div
                style={{
                  position: "absolute",
                  top: "50%",
                  left: "50%",
                  transform: "translate(-50%, -50%)",
                  width: "29%",
                  padding: "3%",
                  boxSizing: "border-box",
                  background: "#00353b",
                  border: "0.12cqw solid #eebd34",
                  borderRadius: "16%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  pointerEvents: "none",
                }}
              >
                <img
                  src={workshopEmblemTrophy}
                  alt=""
                  draggable={false}
                  style={{ width: "100%", height: "auto", display: "block" }}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
});

CertificateTemplate.displayName = "CertificateTemplate";

export default CertificateTemplate;
