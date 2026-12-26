import React, { forwardRef } from "react";
import { QRCodeSVG } from "qrcode.react";
import bootcampBg from "../assets/logos/BOOTCAMP.png";
import { getCertificateVerificationUrl } from "../config/api";

/**
 * BootcampCertificateTemplate
 * Official AICTE IDEA Lab Bootcamp Certificate Canvas
 * Template: BOOTCAMP.png (1680 x 944 px)
 *
 * Safe areas measured from updated BOOTCAMP.png (1680 x 944 px):
 * - Top-right QR slot: between IDEA Lab logo (x <= 65.5%) and swoosh (x >= 88.5%)
 * - Body slot: below star/laurel divider (y = 39.2%), above signatory lines (y = 81.5%)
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

  const currentPt = Math.max(13, Math.min(22, Number(fontSizePt) || 17));
  const scale = currentPt / 17;

  const defaultContent = `This is to certify that <b>${(studentName || "PARTICIPANT").toUpperCase()}</b> of <b>Vel Tech High Tech Dr. Rangarajan Dr. Sakunthala Engineering College</b>, Department of <b>${department || "Computer Science and Engineering"}</b>, has actively participated in and successfully completed the bootcamp on <span style="color: #7e22ce;"><b>${(bootcampTitle || domain || "INNOVATION & PROTOTYPING BOOTCAMP").toUpperCase()}</b></span>, organized by the <b>AICTE IDEA Lab</b>.`;

  const rawDisplayHtml =
    contentHtml && contentHtml.trim().length > 0 ? contentHtml : defaultContent;
  const displayHtml = rawDisplayHtml.replace(/<!--\s*aicte-style:[\s\S]*?-->/gi, "").trim();

  return (
    <div
      ref={ref}
      id="bootcamp-certificate-canvas"
      className="bootcamp-certificate-canvas"
      style={{
        position: "relative",
        width: "100%",
        maxWidth: "1150px",
        margin: 0,
        aspectRatio: "1680 / 944",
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
        .bootcamp-certificate-canvas .certificate-justified-body {
          text-align: justify !important;
          text-justify: inter-word !important;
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

      {/* ================= TOP RIGHT: Compact Scannable QR Code ================= */}
      {showQr && verificationUrl && (
        <div
          onClick={onQrClick ? onQrClick : undefined}
          title={
            onQrClick
              ? "Click to enlarge QR code or test verification link"
              : "Scan with mobile camera to verify"
          }
          style={{
            position: "absolute",
            top: "6.5%",
            right: "12.2%",
            width: "6.6cqw",
            height: "6.6cqw",
            minWidth: "46px",
            minHeight: "46px",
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
          }}
        >
          <QRCodeSVG
            value={verificationUrl}
            size={256}
            style={{
              width: "100%",
              height: "100%",
              display: "block",
              shapeRendering: "crispEdges",
            }}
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
          left: "10.5%",
          width: "79.0%",
          height: "35.5%",
          boxSizing: "border-box",
          padding: "0.4cqw 0",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "justify",
          textJustify: "inter-word",
          fontSize: `calc(1.56cqw * ${scale})`,
          lineHeight: lineHeight || 2.0,
          color: textColor || "#1e293b",
          letterSpacing: "0.15px",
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

BootcampCertificateTemplate.displayName = "BootcampCertificateTemplate";

export default BootcampCertificateTemplate;
