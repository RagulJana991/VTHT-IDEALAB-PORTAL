import React, { forwardRef } from "react";
import { QRCodeSVG } from "qrcode.react";
import certificateBg from "../assets/logos/INTERSHIP.png";
import { getCertificateVerificationUrl } from "../config/api";

/**
 * InternshipCertificateTemplate
 * Official AICTE IDEA Lab Internship Certificate Canvas
 * Template: INTERSHIP.png (Clean Canvas, 1689 x 943 px)
 *
 * Renders user-typed content in full research-paper justification:
 * - text-align: justify
 * - text-justify: inter-word
 * - Responsive typography scaling
 * - Supports bold <b>/<strong> tags for emphasis
 */
const InternshipCertificateTemplate = forwardRef(({ data = {}, onQrClick }, ref) => {
  const {
    contentHtml = "",
    studentName = "Aditya S. Nair",
    certificateNumber = "VTHT-IDEA-INT-2026-0101",
    showQr = true,
    fontSizePt = 17, // Recommended standard: 16–18 pt
    lineHeight = 2.1,
    textColor = "#1e293b",
    verificationUrl: customVerificationUrl,
    rollNumber = "",
    domain = "",
    department = "",
  } = data;

  const certNumber = certificateNumber || "VTHT-IDEA-INT-2026-0101";
  const verificationUrl =
    customVerificationUrl ||
    getCertificateVerificationUrl(certNumber, studentName, {
      rollNumber,
      domain,
      department,
    });

  // Typography scaling based on recommended standard (16–18 pt)
  const currentPt = Math.max(13, Math.min(22, Number(fontSizePt) || 17));
  const scale = currentPt / 17;

  // Fallback default content if none typed yet
  const defaultContent = `This is to certify that <b>${studentName || "ADITYA S. NAIR"}</b> of <b>Vel Tech High Tech Dr. Rangarajan Dr. Sakunthala Engineering College</b>, Department of <b>Computer Science & Engineering</b>, has successfully completed the internship in <b>EMBEDDED SYSTEMS & IOT</b> from <b>10-01-2026</b> to <b>10-03-2026</b>. During the internship, the student demonstrated dedication, enthusiasm, and professional commitment while acquiring practical knowledge and hands-on experience in the relevant domain.`;

  const rawDisplayHtml = (contentHtml && contentHtml.trim().length > 0) ? contentHtml : defaultContent;
  const displayHtml = rawDisplayHtml.replace(/<!--\s*aicte-style:[\s\S]*?-->/gi, "").trim();

  return (
    <div
      ref={ref}
      id="internship-certificate-canvas"
      style={{
        position: "relative",
        width: "100%",
        maxWidth: "1150px",
        margin: 0,
        aspectRatio: "1689 / 943",
        containerType: "inline-size",
        backgroundImage: `url("${certificateBg}")`,
        backgroundSize: "100% 100%",
        backgroundRepeat: "no-repeat",
        backgroundPosition: "center",
        backgroundColor: "#ffffff",
        boxShadow: "0 12px 35px rgba(15, 23, 42, 0.12)",
        borderRadius: "8px",
        overflow: "hidden",
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
        userSelect: "none",
      }}
    >
      {/* Scoped styling for research paper justification, uniform typography scale & bold text */}
      <style>{`
        #internship-certificate-canvas .certificate-justified-body {
          text-align: justify !important;
          text-justify: inter-word !important;
        }
        #internship-certificate-canvas .certificate-justified-body * {
          font-size: inherit !important;
          line-height: inherit !important;
          font-family: inherit !important;
        }
        #internship-certificate-canvas .certificate-justified-body b,
        #internship-certificate-canvas .certificate-justified-body strong {
          font-weight: 800 !important;
        }
      `}</style>

      {/* ================= TOP RIGHT: Compact Scannable QR Code Only (Verification Details Shown on Scan) ================= */}
      {showQr && verificationUrl && (
        <div
          onClick={onQrClick ? onQrClick : undefined}
          title={onQrClick ? "Click to enlarge QR code or test verification link" : "Scan with mobile camera to verify"}
          style={{
            position: "absolute",
            top: "6.8%",
            right: "9.5%",
            width: "6.4cqw",
            height: "6.4cqw",
            minWidth: "66px",
            minHeight: "66px",
            padding: "0.25cqw",
            background: "#ffffff",
            borderRadius: "0.45cqw",
            border: "1px solid #cbd5e1",
            boxShadow: "0 2px 8px rgba(15, 23, 42, 0.08)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 10,
            cursor: onQrClick ? "pointer" : "default",
            transition: "transform 0.15s ease",
          }}
        >
          <QRCodeSVG
            value={verificationUrl}
            size={256}
            style={{ width: "100%", height: "100%", display: "block", shapeRendering: "crispEdges" }}
            level="L"
            marginSize={3}
            fgColor="#000000"
            bgColor="#ffffff"
          />
        </div>
      )}

      {/* ================= MAIN CERTIFICATE BODY: Research-Grade Full Justification ================= */}
      <div
        style={{
          position: "absolute",
          top: "40.5%",
          left: "10.0%",
          width: "80.0%",
          maxHeight: "36.0%",
          overflow: "hidden",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "justify",
          textJustify: "inter-word",
          fontSize: `calc(1.68cqw * ${scale})`,
          lineHeight: lineHeight || 2.1,
          color: textColor || "#1e293b",
          letterSpacing: "0.2px",
        }}
      >
        <div
          className="certificate-justified-body"
          style={{
            width: "100%",
            textAlign: "justify",
            textJustify: "inter-word",
            wordBreak: "break-word",
          }}
          dangerouslySetInnerHTML={{ __html: displayHtml }}
        />
      </div>
    </div>
  );
});

InternshipCertificateTemplate.displayName = "InternshipCertificateTemplate";

export default InternshipCertificateTemplate;
