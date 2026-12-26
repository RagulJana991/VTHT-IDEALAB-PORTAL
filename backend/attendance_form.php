<?php
// backend/attendance_form.php
// Security review applied: 2026-06

ini_set('display_errors', '0');  // FIX: Never show errors to users in production
error_reporting(E_ALL);
ini_set('log_errors', '1');
ini_set('error_log', './logs/dept_errors.log');

// Generate dynamic secure CSP nonce
$csp_nonce = base64_encode(random_bytes(16));

// ──────────────────────────────────────────────
// 1. SECURITY HEADERS (before any output)
// ──────────────────────────────────────────────
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');
header('X-XSS-Protection: 1; mode=block');
header('Referrer-Policy: no-referrer');
// FIX: Strong CSP — tighten in production if you can move Google Fonts to a self-hosted CDN
header("Content-Security-Policy: default-src 'self'; " .
       "script-src 'self' 'nonce-" . $csp_nonce . "'; " .
       "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; " .
       "font-src https://fonts.gstatic.com; " .
       "connect-src 'self'; " .
       "img-src 'self' data:; " .
       "frame-ancestors 'none'; " .
       "base-uri 'self'; " .
       "form-action 'self'");

require_once 'config.php';
require_once 'utils/qr_security.php';

// ──────────────────────────────────────────────
// 2. INPUT VALIDATION & SANITIZATION
// ──────────────────────────────────────────────
// FIX: Cast eventId to int immediately — prevents SQL injection even if prepare() is skipped somewhere
$eventId = isset($_GET['event_id']) ? (int)$_GET['event_id'] : 0;
if ($eventId <= 0) {
    // FIX: Replace die() with a proper error page; die() can leak stack traces
    http_response_code(400);
    display_error_page('Invalid Request', 'Event ID is required.');
}

// FIX: Validate date format strictly before using it in queries / JS
$sessionDate = $_GET['date'] ?? date('Y-m-d');
if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $sessionDate) ||
    !checkdate((int)substr($sessionDate, 5, 2), (int)substr($sessionDate, 8, 2), (int)substr($sessionDate, 0, 4))) {
    $sessionDate = date('Y-m-d');
}

// FIX: Whitelist session type values
$allowed_session_types = ['FN', 'AN'];
$sessionType = in_array($_GET['session'] ?? '', $allowed_session_types, true) ? $_GET['session'] : 'FN';

$token = $_GET['token'] ?? null;
$advancedSecurity = QRSecurity::isAdvancedSecurityEnabled('attendance');

// ──────────────────────────────────────────────
// 3. TOKEN VALIDATION
// ──────────────────────────────────────────────
if (!QRSecurity::validateToken($eventId, $token, 'attendance')) {
    // FIX: Set appropriate HTTP status for expired/invalid QR
    http_response_code(410); // 410 Gone — QR expired
    ?>
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>QR Code Expired</title>
        <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;700&display=swap" rel="stylesheet">
        <style>
            body{font-family:'Outfit',sans-serif;background:#fef2f2;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;text-align:center;padding:20px}
            .box{background:#fff;padding:40px;border-radius:20px;box-shadow:0 10px 25px rgba(0,0,0,.05);max-width:400px}
            h1{color:#b91c1c;font-size:24px;margin-bottom:10px}
            p{color:#7f1d1d;line-height:1.5;margin-bottom:20px}
            .btn{background:#b91c1c;color:#fff;padding:12px 24px;border-radius:10px;text-decoration:none;font-weight:700;display:inline-block}
        </style>
    </head>
    <body>
        <div class="box">
            <h1>⚠️ QR Code Expired</h1>
            <p>This QR code is no longer valid. To prevent proxy attendance, codes rotate every 5 seconds.</p>
            <p><strong>Please scan the latest QR code displayed on the screen.</strong></p>
            <!-- FIX: Changed javascript:location.reload() to a proper button to avoid JS pseudo-protocol -->
            <button onclick="location.reload()" class="btn">Try Again</button>
        </div>
    </body>
    </html>
    <?php
    exit;
}

// ──────────────────────────────────────────────
// 4. EVENT LOOKUP
// ──────────────────────────────────────────────
try {
    $stmt = $pdo->prepare("SELECT event_name, status FROM eventsil WHERE id = ?");
    $stmt->execute([$eventId]);
    $event = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$event) {
        http_response_code(404);
        display_error_page('Not Found', 'Event not found.');
    }
    if ($event['status'] !== 'LIVE') {
        http_response_code(403);
        display_error_page('Unavailable', 'Attendance is only available for LIVE events.');
    }
} catch (PDOException $e) {
    error_log('attendance_form DB error: ' . $e->getMessage());
    http_response_code(500);
    display_error_page('Server Error', 'A server error occurred. Please try again later.');
}

// ──────────────────────────────────────────────
// 5. RENDER PAGE
// ──────────────────────────────────────────────
// FIX: Escape all PHP values emitted into HTML
$safe_event_name  = htmlspecialchars($event['event_name'], ENT_QUOTES, 'UTF-8');
$safe_session_date = htmlspecialchars($sessionDate, ENT_QUOTES, 'UTF-8');
$safe_session_type = htmlspecialchars($sessionType, ENT_QUOTES, 'UTF-8');
$int_event_id     = (int)$eventId;
// FIX: JS values must be JSON-encoded, not just htmlspecialchars'd, to prevent JS injection
$js_event_id      = json_encode($int_event_id);
$js_session_date  = json_encode($sessionDate);
$js_session_type  = json_encode($sessionType);
$js_adv_security  = $advancedSecurity ? 'true' : 'false';
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <!-- FIX: Removed duplicate ini_set() calls that were inside the <title> in the original -->
    <title>Mark Attendance – <?php echo $safe_event_name; ?></title>
    <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;700&display=swap" rel="stylesheet">
    <style>
        :root {
            --primary: #9b4dca;
            --secondary: #62cff4;
            --success: #28a745;
            --bg: #f8fafc;
            --card: #ffffff;
            --text: #1e293b;
            --border: #e2e8f0;
        }

        * { box-sizing: border-box; margin: 0; padding: 0; font-family: 'Outfit', sans-serif; }

        body {
            background: linear-gradient(135deg, #1e3a8a 0%, #1e40af 100%);
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
        }

        .container {
            background: var(--card);
            width: 100%;
            max-width: 500px;
            padding: 40px;
            border-radius: 20px;
            box-shadow: 0 20px 40px rgba(0,0,0,.3);
            text-align: center;
            animation: slideUp .5s ease-out;
        }

        @keyframes slideUp {
            from { opacity: 0; transform: translateY(20px); }
            to   { opacity: 1; transform: translateY(0); }
        }

        .logo { font-size: 24px; font-weight: 800; letter-spacing: -1px; color: #1e40af; margin-bottom: 20px; }
        .header h1 { font-size: 24px; color: var(--text); margin-bottom: 10px; }
        .header p  { font-size: 14px; color: #64748b; margin-bottom: 30px; }

        .form-group { margin-bottom: 20px; text-align: left; }
        .form-group label { display: block; font-size: 13px; font-weight: 600; color: var(--text); margin-bottom: 8px; }
        .form-group input { width: 100%; padding: 12px 16px; border: 2px solid var(--border); border-radius: 10px; font-size: 15px; outline: none; transition: border-color .3s; }
        .form-group input:focus { border-color: #1e40af; }

        .submit-btn {
            width: 100%; padding: 16px; background: #1e40af; border: none; border-radius: 12px;
            color: #fff; font-size: 16px; font-weight: 700; cursor: pointer;
            transition: background .3s, transform .2s; margin-top: 10px;
        }
        .submit-btn:hover { background: #1e3a8a; transform: translateY(-2px); }



        .footer { margin-top: 30px; font-size: 12px; color: #94a3b8; }
    </style>
</head>
<body>
    <div class="container">
        <div class="logo">AICTE IDEA Lab</div>
        <div class="header" id="statusHeader">
            <h1>Attendance Entry</h1>
            <p id="statusMsg">Please enter your details to mark attendance for:<br>
                <strong><?php echo $safe_event_name; ?></strong><br>
                <small>Session: <?php echo $safe_session_date; ?> (<?php echo $safe_session_type; ?>)</small>
            </p>
        </div>

        <div id="resultBox" style="display:none;padding:20px;border-radius:12px;margin-bottom:20px;"></div>



        <form id="attendanceForm">
            <!-- FIX: CSRF token included — generate and verify server-side in mark.php -->
            <input type="hidden" name="csrf_token" value="<?php echo htmlspecialchars($_SESSION['csrf_token'] ??= bin2hex(random_bytes(32)), ENT_QUOTES, 'UTF-8'); ?>">
            <input type="hidden" name="event_id"     value="<?php echo $int_event_id; ?>">
            <input type="hidden" name="session_date" value="<?php echo $safe_session_date; ?>">
            <input type="hidden" name="session_type" value="<?php echo $safe_session_type; ?>">

            <div class="form-group">
                <label for="roll_number">Roll Number</label>
                <!-- FIX: Added id + autocomplete attributes for accessibility and UX -->
                <input type="text" id="roll_number" name="roll_number"
                       placeholder="e.g. 21CS001"
                       autocomplete="off"
                       maxlength="20"
                       pattern="[A-Za-z0-9]+"
                       required>
            </div>

            <div class="form-group">
                <label for="email">Email Address</label>
                <input type="email" id="email" name="email"
                       placeholder="e.g. student@college.edu"
                       autocomplete="email"
                       maxlength="254"
                       required>
            </div>

            <button type="submit" id="submitBtn" class="submit-btn">Mark Attendance</button>
        </form>

        <div class="footer">
            &copy; <?php echo date('Y'); ?> AICTE IDEA Lab Portal. All rights reserved.
        </div>
    </div>

    <script nonce="<?php echo $csp_nonce; ?>">
    // FIX: All PHP values JSON-encoded to prevent JS injection
    const eventId         = <?php echo $js_event_id; ?>;
    const sessionDate     = <?php echo $js_session_date; ?>;
    const sessionType     = <?php echo $js_session_type; ?>;
    const storageKey      = `attn_lock_${eventId}_${sessionDate}_${sessionType}`;
    const isSecurityEnabled = <?php echo $js_adv_security; ?>;

    // FIX: Shared safe error display — escapes message to prevent XSS
    function showError(box, msg) {
        // Use textContent for the message (never innerHTML with user/server content)
        box.innerHTML = '';
        const div = document.createElement('div');
        div.style.cssText = 'color:#b91c1c;font-weight:bold';
        div.textContent = '✘ ' + msg;
        box.appendChild(div);
        box.style.background = '#fef2f2';
        box.style.border     = '1px solid #fecaca';
        box.style.display    = 'block';
    }

    function showSuccess(box, msg) {
        box.innerHTML = '';
        const div = document.createElement('div');
        div.style.cssText = 'color:#15803d;font-weight:bold';
        div.textContent = '✔ ' + msg;
        box.appendChild(div);
        box.style.background = '#f0fdf4';
        box.style.border     = '1px solid #bdf1c6';
        box.style.display    = 'block';
    }

    // ── Device-lock check on load ─────────────────────────────────────────
    window.addEventListener('DOMContentLoaded', () => {
        const resBox = document.getElementById('resultBox');

        if (isSecurityEnabled && localStorage.getItem(storageKey)) {
            resBox.innerHTML = '';
            const div = document.createElement('div');
            div.style.cssText = 'color:#1e40af;font-weight:bold';
            div.textContent = '✔ Attendance already recorded for this device.';
            resBox.appendChild(div);
            const note = document.createElement('p');
            note.style.cssText = 'margin-top:10px;font-size:13px';
            note.textContent = 'Multiple submissions from the same device are restricted to ensure integrity.';
            resBox.appendChild(note);
            resBox.style.background = '#eff6ff';
            resBox.style.border     = '1px solid #bfdbfe';
            resBox.style.display    = 'block';
            document.getElementById('attendanceForm').style.display = 'none';
            document.getElementById('statusMsg').textContent = 'Device Lock Active';
        }
    });

    // ── Manual form submission ────────────────────────────────────────────
    document.getElementById('attendanceForm').addEventListener('submit', async function(e) {
        e.preventDefault();
        const btn    = document.getElementById('submitBtn');
        const resBox = document.getElementById('resultBox');

        btn.disabled   = true;
        btn.textContent = 'Processing…';
        resBox.style.display = 'none';

        try {
            const formData = new FormData(e.target);
            const params   = new URLSearchParams(formData);

            const response = await fetch('api/attendance/mark.php', {
                method:      'POST',
                body:        params,
                headers:     { 'Content-Type': 'application/x-www-form-urlencoded' },
                credentials: 'same-origin',
            });

            if (!response.ok) {
                throw new Error('Server error (Status: ' + response.status + '). Please try again later.');
            }

            let result;
            try {
                result = await response.json();
            } catch {
                throw new Error('Invalid server response. Please try again later.');
            }

            if (result.status === 'success') {
                if (isSecurityEnabled) localStorage.setItem(storageKey, 'true');
                showSuccess(resBox, result.message);
                e.target.style.display = 'none';
                document.getElementById('statusMsg').textContent = 'Your attendance has been recorded.';
            } else {
                showError(resBox, result.message || 'Submission failed.');
                btn.disabled    = false;
                btn.textContent = 'Try Again';
            }
        } catch (error) {
            showError(resBox, error.message);
            btn.disabled    = false;
            btn.textContent = 'Retry Submission';
        }
    });
    </script>
</body>
</html>

<?php
// ──────────────────────────────────────────────
// HELPER: clean error page (replaces die())
// ──────────────────────────────────────────────
function display_error_page(string $title, string $message): never
{
    $safe_title   = htmlspecialchars($title,   ENT_QUOTES, 'UTF-8');
    $safe_message = htmlspecialchars($message, ENT_QUOTES, 'UTF-8');
    echo <<<HTML
    <!DOCTYPE html>
    <html lang="en"><head><meta charset="UTF-8"><title>{$safe_title}</title>
    <style>body{font-family:sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;background:#f8fafc}
    .box{padding:40px;background:#fff;border-radius:12px;box-shadow:0 4px 20px rgba(0,0,0,.1);text-align:center;max-width:400px}
    h1{color:#1e40af}p{color:#64748b;margin-top:12px}</style></head>
    <body><div class="box"><h1>{$safe_title}</h1><p>{$safe_message}</p></div></body></html>
    HTML;
    exit;
}
