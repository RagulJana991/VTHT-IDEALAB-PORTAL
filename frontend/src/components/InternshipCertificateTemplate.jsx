import React, { forwardRef } from "react";
import { QRCodeSVG } from "qrcode.react";
import certificateBg from "../assets/logos/INTERNSHIP.png";
import aicteLogo from "../assets/logos/AICTEUP.png";
import collegeLogo from "../assets/logos/COLLEGEUP.png";
import ideaLabLogo from "../assets/logos/IDEALABUP.png";
import intEmblemCap from "../assets/logos/int_emblem_cap.png";
import intEmblemLaurelTeal from "../assets/logos/int_emblem_laurel_teal.png";
import { getCertificateVerificationUrl } from "../config/api";
import { keepTitlesWithNames } from "../utils/internshipCertificateUtils";

/**
 * Keeps the internship emblem QR URL compact so every certificate stays at a
 * crisp, high-reliability 49x49 Level-Q matrix regardless of student name length.
 * backend/certificate.php checks internship_certificates by certificate_number.
 */
const toCompactInternshipQrUrl = (rawUrl) => {
  if (!rawUrl) return "";
  try {
    const parsed = new URL(rawUrl);
    if (parsed.searchParams.has("cert")) {
      parsed.searchParams.delete("name");
      if (parsed.searchParams.get("type") === "internship") {
        parsed.searchParams.delete("type");
      }
      return parsed.toString();
    }
  } catch {
    // Fallback to rawUrl if relative/non-standard
  }
  return rawUrl;
};

/**
 * InternshipCertificateTemplate
 * Official AICTE IDEA Lab Internship Certificate Canvas
 * Template: INTERNSHIP.png (1051 x 1496 px, Portrait, logo-free header)
 *
 * Header logos (original files in assets/logos/ untouched, strictly non-overlapping flex row):
 * - Band: left=25.5%, top=1.6%, width=49.0%, height=9.3% (above title at y=11.5%)
 * - Bottom-center Concept B QR-integrated emblem (teal & champagne-gold palette matching template):
 *   center x=49.71%, y=87.83%, diameter=14.5cqw, Level-Q QR + original graduation cap & laurel.
 */
const InternshipCertificateTemplate = forwardRef(({ data = {}, onQrClick }, ref) => {
  const {
    contentHtml = "",
    studentName = "Aditya S. Nair",
    certificateNumber = "VTHT-IDEA-INT-2026-0101",
    showQr = true,
    fontSizePt = 17, // Recommended standard: 16–18 pt
    lineHeight = 2.0,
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
  const compactQrUrl = toCompactInternshipQrUrl(verificationUrl);

  // Typography scaling based on recommended standard (16–18 pt)
  const currentPt = Math.max(13, Math.min(22, Number(fontSizePt) || 17));
  const scale = currentPt / 17;

  // Fallback default content if none typed yet
  const defaultContent = `This is to certify that <b>${studentName || "ADITYA S. NAIR"}</b> of <b>Vel Tech High Tech Dr. Rangarajan Dr. Sakunthala Engineering College</b>, Department of <b>Computer Science & Engineering</b>, has successfully completed the internship in <b>EMBEDDED SYSTEMS & IOT</b> from <b>10-01-2026</b> to <b>10-03-2026</b>. During the internship, the student demonstrated dedication, enthusiasm, and professional commitment while acquiring practical knowledge and hands-on experience in the relevant domain.`;

  const rawDisplayHtml = (contentHtml && contentHtml.trim().length > 0) ? contentHtml : defaultContent;
  const displayHtml = keepTitlesWithNames(
    rawDisplayHtml.replace(/<!--\s*aicte-style:[\s\S]*?-->/gi, "").trim()
  );

  return (
    <div
      ref={ref}
      id="internship-certificate-canvas"
      style={{
        position: "relative",
        width: "100%",
        maxWidth: "680px",
        margin: 0,
        aspectRatio: "1051 / 1496",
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
      {/* Scoped styling for balanced full justification, uniform scale & bold text */}
      <style>{`
        #internship-certificate-canvas .certificate-justified-body,
        #internship-certificate-canvas .certificate-justified-body p,
        #internship-certificate-canvas .certificate-justified-body div {
          text-align: justify !important;
          text-justify: inter-word !important;
          text-align-last: left !important;
          hyphens: none !important;
          word-spacing: normal !important;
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

      {/* ================= TOP HEADER: Non-overlapping Official Logos ================= */}
      <div
        style={{
          position: "absolute",
          left: "25.5%",
          top: "1.6%",
          width: "49.0%",
          height: "9.3%",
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

      {/* ================= BOTTOM-CENTER ACADEMIC EMBLEM: Concept B (Champagne Gold + Teal QR + Graduation Cap) ================= */}
      {showQr && compactQrUrl && (
        <div
          onClick={onQrClick ? onQrClick : undefined}
          title={onQrClick ? "Click to enlarge verification QR code or test link" : "Scan this academic emblem with mobile camera to verify certificate"}
          style={{
            position: "absolute",
            left: "49.71%",
            top: "87.83%",
            transform: "translate(-50%, -50%)",
            width: "14.5cqw",
            height: "14.5cqw",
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
          {/* Original left/right laurel wreath arcs recolored in deep teal */}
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

          {/* Subtle inner hairline ring hugging the seal border */}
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

          {/* Undistorted square QR matrix with solid champagne-gold quiet zone */}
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
              style={{ width: "100%", height: "100%", display: "block", shapeRendering: "crispEdges" }}
              level="Q"
              marginSize={0}
              fgColor="#00353b"
              bgColor="#f8df88"
            />

            {/* Original golden graduation cap centerpiece inside compact teal crest (covers <7% of Level-Q 25% ECC) */}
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
                src={intEmblemCap}
                alt=""
                draggable={false}
                style={{ width: "100%", height: "auto", display: "block" }}
              />
            </div>
          </div>
        </div>
      )}

      {/* ================= MAIN CERTIFICATE BODY: Balanced Full Justification ================= */}
      <div
        style={{
          position: "absolute",
          top: "36.5%",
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
          fontSize: `calc(2.25cqw * ${scale})`,
          lineHeight: lineHeight || 2.0,
          color: textColor || "#1e293b",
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
    </div>
  );
});

InternshipCertificateTemplate.displayName = "InternshipCertificateTemplate";

export default InternshipCertificateTemplate;
