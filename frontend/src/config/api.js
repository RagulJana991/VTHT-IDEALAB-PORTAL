// API Configuration
// In development (Vite dev server on :5173): use '/backend' — the Vite proxy
//   will forward all /backend/* requests to Apache at the correct local path.
//   This avoids CORS issues entirely.
// In production: dynamically resolve the base path folder (e.g. /AICTE  NEW or /AICTE-VG)
//   to support local Apache/XAMPP subfolders and production domain folders seamlessly.

const isDevServer =
  window.location.port === '5173' || window.location.port === '5174';

// Dynamically resolve base path (supports root '/' in production and optional '/AICTE-VG' local subfolder)
const getBasePath = () => {
  const path = window.location.pathname;
  if (path === '/' || path === '') return '';

  const parts = path.split('/');
  if (parts.length > 1 && parts[1] && /^aicte/i.test(parts[1])) {
    return '/' + parts[1];
  }
  return '';
};

const rawBasePath = getBasePath();
const basePath = encodeURI(rawBasePath);

const API_BASE_URL = isDevServer
  ? '/backend'
  : `${basePath}/backend`;

const VERIFY_BASE_URL = isDevServer
  ? ''
  : basePath;

/**
 * Builds a dynamic, reachable verification URL for QR codes.
 * Uses custom host if saved in localStorage (e.g. network IP for phone testing or production domain),
 * otherwise defaults dynamically to window.location.origin.
 */
export const getCertificateVerificationUrl = (
  certNumber,
  studentName = '',
  extraParams = {},
  customHost = null
) => {
  if (!certNumber) return '';

  let host = customHost;
  if (!host) {
    try {
      const savedHost = localStorage.getItem('aicte_verification_host');
      if (savedHost && savedHost.trim()) {
        const isLoopback = savedHost.includes('localhost') || savedHost.includes('127.0.0.1');
        const isLocalIp = savedHost.includes('150.50.') || isLoopback;
        const isLive = typeof window !== 'undefined' && window.location.hostname.includes('velhightech.com');
        // Never silently reuse loopback localhost/127.0.0.1 from localStorage because phones cannot reach it
        if (!isLoopback && (!isLive || !isLocalIp)) {
          host = savedHost.trim().replace(/\/+$/, '');
        }
      }
    } catch (e) {}
  }

  // Official production verification endpoint
  const OFFICIAL_PRODUCTION_URL = 'https://aicteidealab.velhightech.com';

  if (!host && typeof window !== 'undefined') {
    if (window.location.hostname.includes('velhightech.com')) {
      host = window.location.origin;
    } else {
      // Default to the official production URL so generated certificates work universally when scanned
      host = OFFICIAL_PRODUCTION_URL;
    }
  }

  let finalUrl = '';
  if (host) {
    const cleanHost = host.replace(/\/+$/, '');
    if (cleanHost.includes('.php')) {
      finalUrl = cleanHost;
    } else {
      finalUrl = `${cleanHost}/backend/certificate.php`;
    }
  } else {
    finalUrl = `${OFFICIAL_PRODUCTION_URL}/backend/certificate.php`;
  }

  const separator = finalUrl.includes('?') ? '&' : '?';
  // Keep the QR verification URL compact and reliable:
  // certificate_number is the primary key. All details load from database.
  const query = new URLSearchParams();
  query.set('cert', certNumber.trim());
  if (extraParams && extraParams.type) {
    query.set('type', String(extraParams.type).trim().toLowerCase());
  }
  if (studentName) {
    const cleanName = studentName.replace(/<[^>]+>/g, '').trim().substring(0, 30);
    if (cleanName) query.set('name', cleanName);
  }

  return `${finalUrl}${separator}${query.toString()}`;
};

export { VERIFY_BASE_URL };
export default API_BASE_URL;
