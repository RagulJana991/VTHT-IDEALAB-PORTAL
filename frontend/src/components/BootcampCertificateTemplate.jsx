import React, { forwardRef } from "react";
import { QRCodeSVG } from "qrcode.react";
import bootcampBg from "../assets/logos/BOOT CAMP.png";
import aicteLogo from "../assets/logos/AICTEUP.png";
import collegeLogo from "../assets/logos/COLLEGEUP.png";
import ideaLabLogo from "../assets/logos/IDEALABUP.png";
import emblemBook from "../assets/logos/emblem_book.png";
import emblemLaurelNavy from "../assets/logos/emblem_laurel_navy.png";
import { getCertificateVerificationUrl } from "../config/api";
import { keepTitlesWithNames } from "../utils/bootcampCertificateUtils";

/**
 * Keeps the bootcamp emblem QR URL compact so every certificate stays at a
 * crisp, high-reliability 49x49 Level-Q matrix regardless of student name length.
 * backend/certificate.php auto-detects BTC IDs and loads all details from DB.
 */
const toCompactBootcampQrUrl = (rawUrl, certNumber) => {
  if (!rawUrl) return "";
  try {
    const parsed = new URL(rawUrl);
    if (parsed.searchParams.has("cert")) {
      parsed.searchParams.delete("name");
      if (/BTC/i.test(certNumber || parsed.searchParams.get("cert") || "")) {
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
 * BootcampCertificateTemplate
 * Official AICTE IDEA Lab Bootcamp Certificate Canvas
 * Template: BOOT CAMP.png (1024 x 1536 px, Portrait, logo-free header)
 *
 * Header logos (original files in assets/logos/ untouched, strictly non-overlapping flex row):
 * - Band: left=21.2%, top=2.8%, width=60.6%, height=13.0% (above title at y=16.2%)
 * - AICTEUP.png (left gear seal): width=19.6% of band (~11.9% of canvas)
 * - COLLEGEUP.png (center college lockup): width=49.8% of band (~30.2% of canvas)
 * - IDEALABUP.png (right IDEA Lab bulb): width=28.9% of band (~17.5% of canvas)
 *
 * Safe areas measured from portrait BOOT CAMP.png (1024 x 1536 px):
 * - Body slot: below star/laurel divider (y = 32.4%), well above signatory lines (y = 70.3%)
 * - Bottom-center Concept B QR-integrated emblem: champagne gold face (#f8df88),
 *   deep navy QR modules (#031530, Level Q), original navy laurel wreath, and original
 *   golden open book centerpiece inside the untouched scalloped gold rim & ribbons.
 *   No separate QR code exists anywhere else on the certificate.
 */
const BootcampCertificateTemplate = forwardRef(({ data = {}, onQrClick }, ref) => {
  const {
    contentHtml = "",
    studentName = "Student Name",
    certificateNumber = "VTHT-IDEA-BTC-2026-0101",
    showQr = true,
    fontSizePt = 17,
    lineHeight = 2.0,
    textColor = "#1e293b",
    verificationUrl: customVerificationUrl,
    rollNumber = "",
    domain = "",
    department = "Computer Science and Engineering",
    bootcampTitle = "",
  } = data;

  const certNumber = certificateNumber || "VTHT-IDEA-BTC-2026-0101";
  const verificationUrl =
    customVerificationUrl ||
    getCertificateVerificationUrl(certNumber, studentName, {
      type: "bootcamp",
      rollNumber,
      domain: bootcampTitle || domain,
      department,
    });
  const compactQrUrl = toCompactBootcampQrUrl(verificationUrl, certNumber);

  const currentPt = Math.max(13, Math.min(22, Number(fontSizePt) || 17));
  const scale = currentPt / 17;

  const defaultContent = `This is to certify that <b>${(studentName || "PARTICIPANT").toUpperCase()}</b> of <b>Vel Tech High Tech Dr. Rangarajan Dr. Sakunthala Engineering College</b>, Department of <b>${department || "Computer Science and Engineering"}</b>, has actively participated in and successfully completed the bootcamp on <span style="color: #7e22ce;"><b>${(bootcampTitle || domain || "INNOVATION & PROTOTYPING BOOTCAMP").toUpperCase()}</b></span>, organized by the <b>AICTE IDEA Lab</b>.`;

  const rawDisplayHtml =
    contentHtml && contentHtml.trim().length > 0 ? contentHtml : defaultContent;
  const displayHtml = keepTitlesWithNames(
    rawDisplayHtml.replace(/<!--\s*aicte-style:[\s\S]*?-->/gi, "").trim()
  );

  return (
    <div
      ref={ref}
      id="bootcamp-certificate-canvas"
      className="bootcamp-certificate-canvas"
      style={{
        position: "relative",
        width: "100%",
        maxWidth: "680px",
        margin: 0,
        aspectRatio: "1024 / 1536",
        containerType: "inline-size",
        backgroundImage: `url("${bootcampBg}")`,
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
        .bootcamp-certificate-canvas .certificate-justified-body,
        .bootcamp-certificate-canvas .certificate-justified-body p,
        .bootcamp-certificate-canvas .certificate-justified-body div {
          text-align: justify !important;
          text-justify: inter-word !important;
          text-align-last: left !important;
          hyphens: none !important;
          word-spacing: normal !important;
        }
        .bootcamp-certificate-canvas .certificate-justified-body * {
          font-size: inherit !important;
          line-height: inherit !important;
          font-family: inherit !important;
        }
        .bootcamp-certificate-canvas .certificate-justified-body b,
        .bootcamp-certificate-canvas .certificate-justified-body strong {
          font-weight: 800 !important;
        }
      `}</style>

      {/* ================= TOP HEADER: Non-overlapping Official Logos ================= */}
      <div
        style={{
          position: "absolute",
          left: "21.2%",
          top: "2.8%",
          width: "60.6%",
          height: "13.0%",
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
            width: "19.6%",
            height: "auto",
            display: "block",
            flexShrink: 0,
            transform: "translateY(8%)",
          }}
        />
        <img
          src={collegeLogo}
          alt="Vel Tech High Tech Dr. Rangarajan Dr. Sakunthala Engineering College"
          draggable={false}
          style={{
            width: "49.8%",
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
            width: "28.9%",
            height: "auto",
            display: "block",
            flexShrink: 0,
          }}
        />
      </div>

      {/* ================= BOTTOM-CENTER ACADEMIC EMBLEM: Concept B (Champagne Gold + Navy QR + Open Book) ================= */}
      {showQr && compactQrUrl && (
        <div
          onClick={onQrClick ? onQrClick : undefined}
          title={
            onQrClick
              ? "Click to enlarge verification QR code or test link"
              : "Scan this academic emblem with mobile camera to verify certificate"
          }
          style={{
            position: "absolute",
            left: "49.80%",
            top: "84.44%",
            transform: "translate(-50%, -50%)",
            width: "16.25cqw",
            height: "16.25cqw",
            boxSizing: "border-box",
            borderRadius: "50%",
            background: "#f8df88",
            border: "0.14cqw solid #031530",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 10,
            cursor: onQrClick ? "pointer" : "default",
            overflow: "hidden",
          }}
        >
          {/* Original left/right laurel wreath arcs recolored in royal navy */}
          <img
            src={emblemLaurelNavy}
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
              border: "0.1cqw solid rgba(3, 21, 48, 0.85)",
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
              style={{
                width: "100%",
                height: "100%",
                display: "block",
                shapeRendering: "crispEdges",
              }}
              level="Q"
              marginSize={0}
              fgColor="#031530"
              bgColor="#f8df88"
            />

            {/* Original golden open book centerpiece inside compact navy crest (covers <8% of Level-Q 25% ECC) */}
            <div
              style={{
                position: "absolute",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)",
                width: "32%",
                padding: "3.2% 3.2%",
                boxSizing: "border-box",
                background: "#031530",
                border: "0.12cqw solid #eebd34",
                borderRadius: "16%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                pointerEvents: "none",
              }}
            >
              <img
                src={emblemBook}
                alt=""
                draggable={false}
                style={{
                  width: "100%",
                  height: "auto",
                  display: "block",
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* ================= MAIN CERTIFICATE BODY: Balanced Full Justification ================= */}
      <div
        style={{
          position: "absolute",
          top: "35.5%",
          left: "8.0%",
          width: "84.0%",
          height: "29.0%",
          boxSizing: "border-box",
          padding: "0.6cqw 0",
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

BootcampCertificateTemplate.displayName = "BootcampCertificateTemplate";

export default BootcampCertificateTemplate;
