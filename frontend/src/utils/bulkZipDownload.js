import API_BASE_URL from "../config/api";

/**
 * Posts captured certificate images + student metadata to backend download_all_general.php
 * and downloads the resulting ZIP containing PDF certificates + an Excel (.xlsx) summary sheet.
 */
export async function downloadGeneralCertificatesZip({ section, items, fallbackFilename }) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error("No issued certificates available to download.");
  }

  const res = await fetch(`${API_BASE_URL}/api/certificates/download_all_general.php`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ section, items }),
  });

  if (!res.ok) {
    let errMsg = `Server returned status ${res.status}`;
    try {
      const rawText = await res.text();
      if (rawText) {
        try {
          const json = JSON.parse(rawText);
          if (json && json.message) errMsg = json.message;
        } catch {
          errMsg = rawText.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 260) || errMsg;
        }
      }
    } catch {
      // Ignore read errors
    }
    throw new Error(errMsg);
  }

  const contentType = res.headers.get("content-type") || "";
  if (!contentType.includes("zip") && !contentType.includes("octet-stream")) {
    const text = await res.text();
    throw new Error(text || "Unexpected non-ZIP response from server.");
  }

  let filename = fallbackFilename || `${section}_Certificates.zip`;
  const disposition = res.headers.get("content-disposition") || "";
  const match = disposition.match(/filename="?([^";]+)"?/i);
  if (match && match[1]) {
    filename = match[1];
  }

  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

/**
 * Triggers downloading the Event Certificates ZIP (PDFs + Excel .xlsx) from download_all.php.
 */
export async function downloadEventCertificatesZip({ eventId, eventName }) {
  if (!eventId) {
    throw new Error("Please select an event first.");
  }

  const res = await fetch(
    `${API_BASE_URL}/api/certificates/download_all.php?event_id=${encodeURIComponent(eventId)}`
  );

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Download failed with status ${res.status}`);
  }

  const contentType = res.headers.get("content-type") || "";
  if (!contentType.includes("zip") && !contentType.includes("octet-stream")) {
    const text = await res.text();
    throw new Error(text || "No certificates were returned by the server.");
  }

  let filename = `Certificates_${(eventName || "Event").replace(/[^A-Za-z0-9_-]+/g, "_")}.zip`;
  const disposition = res.headers.get("content-disposition") || "";
  const match = disposition.match(/filename="?([^";]+)"?/i);
  if (match && match[1]) {
    filename = match[1];
  }

  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

/**
 * Waits two animation frames + a short settle delay so offscreen certificate DOM & QR SVG paint cleanly.
 */
export const waitForRender = (ms = 120) =>
  new Promise((resolve) =>
    requestAnimationFrame(() =>
      requestAnimationFrame(() => setTimeout(resolve, ms))
    )
  );
