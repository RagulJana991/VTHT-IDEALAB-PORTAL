import React from "react";
import blankTemplate from "../assets/logos/certificate_template.jpeg";
import { getCertificateVerificationUrl } from "../config/api";

const CertificateTemplate = ({ data = {} }) => {
    const formatDate = (dateStr) => {
        if (!dateStr) return "";
        const d = new Date(dateStr);
        return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).replace(/ /g, '-');
    };

    let displayDate = data.event_date;
    if (!displayDate && data.start_date) {
        const start = formatDate(data.start_date);
        const end = formatDate(data.end_date);
        displayDate = (start === end || !data.end_date) ? start : `${start} to ${end}`;
    }

    const certNumber = data.certificate_number || data.cert_number || "";
    const verificationUrl = certNumber ? getCertificateVerificationUrl(certNumber, data.name || data.student_name, {
        rollNumber: data.vh_number || data.roll_number || "",
        domain: data.event_name || ""
    }) : "";
    const qrUrl = verificationUrl ? `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(verificationUrl)}` : "";

    const [qrBlobUrl, setQrBlobUrl] = React.useState("");

    React.useEffect(() => {
        if (qrUrl) {
            // Fetch QR as blob to ensure CORS compatibility for dom-to-image
            fetch(qrUrl)
                .then(r => r.blob())
                .then(blob => setQrBlobUrl(URL.createObjectURL(blob)))
                .catch(err => console.error("QR Fetch failed", err));
        }
        return () => { if (qrBlobUrl) URL.revokeObjectURL(qrBlobUrl); };
    }, [qrUrl]);

    return (
        <div style={certContainer}>
            <style>{`
                @media print {
                    .qr-placeholder { display: none !important; }
                }
            `}</style>
            <div id="certificate-to-download" style={certTemplate}>
                <div style={overlayContent}>
                    <div style={namePos}>
                        <div style={studentNameText}>{data.name || "[STUDENT NAME]"}</div>
                    </div>

                    <div style={webinarPos}>
                        <div style={webinarText}>{data.department_name || "VEL TECH HIGH TECH"}</div>
                    </div>

                    <div style={eventPos}>
                        <div style={eventNameText}>{data.event_name || "[EVENT NAME]"}</div>
                    </div>

                    <div style={datePos}>
                        <div style={dateText}>{displayDate || date('d-M-Y')}</div>
                    </div>

                    {/* Active QR Section - blobUrl used to avoid CORS tainting in dom-to-image */}
                    <div style={qrPos}>
                        <div style={qrBlobUrl ? { ...qrBox, border: 'none', background: 'white' } : qrBox}>
                            {qrBlobUrl ? (
                                <img
                                    src={qrBlobUrl}
                                    alt="QR"
                                    style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                                />
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                    <span style={{ ...qrText, color: '#f97316' }}>QR CODE</span>
                                    <span style={{ fontSize: '8px', color: '#94a3b8' }}>{certNumber ? 'Loading...' : 'Placeholder'}</span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const date = (format) => {
    const d = new Date();
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).replace(/ /g, '-');
};

const certContainer = {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "10px",
    background: "transparent"
};

const certTemplate = {
    width: "1000px",
    height: "707px",
    backgroundImage: `url("${blankTemplate}")`,
    backgroundSize: "cover",
    backgroundRepeat: "no-repeat",
    backgroundPosition: "center",
    backgroundColor: "#ffffff",
    boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
    position: "relative",
    overflow: "hidden"
};

const overlayContent = {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    zIndex: 10,
    pointerEvents: "none",
    /* Updated to Cerebri Sans / Modern Sans-Serif Stack */
    fontFamily: "'Cerebri Sans', 'Inter', 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    WebkitFontSmoothing: "antialiased"
};

const namePos = {
    position: "absolute",
    top: "44.8%",
    width: "84%",
    left: "50%",
    transform: "translateX(-50%)",
    textAlign: "center"
};

const webinarPos = {
    position: "absolute",
    top: "49.5%",
    width: "50%",
    left: "43%",
    transform: "translateX(-40%)",
    textAlign: "center"
};

const eventPos = {
    position: "absolute",
    top: "53.5%", // Slightly adjusted for better alignment
    width: "80%", // Wider container for long event names
    left: "50%",
    transform: "translateX(-50%)",
    textAlign: "center"
};

const datePos = {
    position: "absolute",
    top: "71.5%",
    width: "47.5%",
    right: "46%",
    textAlign: "center"
};

const studentNameText = {
    fontSize: "24px",
    fontWeight: "700", // "Bold" weight for Cerebri
    color: "#0b22f0ff",
    textTransform: "uppercase",
    letterSpacing: "-0.02em" // Cerebri looks best with tighter tracking
};

const webinarText = {
    fontSize: "20px",
    fontWeight: "700",
    color: "#19191aff"
};

const eventNameText = {
    fontSize: "18.5px",
    fontWeight: "700",
    color: "#0a0a0aff",
    textTransform: "uppercase",
    letterSpacing: "0.5px"
};

const qrPos = {
    position: "absolute",
    bottom: "62.5%",
    right: "12%",
    zIndex: 20
};

const qrBox = {
    width: "80px",
    height: "80px",
    border: "2px dashed #94a3b8",
    borderRadius: "8px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "rgba(255, 255, 255, 0.5)",
    backdropFilter: "blur(4px)"
};

const qrText = {
    fontSize: "10px",
    fontWeight: "bold",
    color: "#94a3b8",
    textAlign: "center"
};

const dateText = {
    fontSize: "20px",
    fontWeight: "700",
    color: "#0f0f10ff"
};

export default CertificateTemplate;
