<?php
// verify-school.php — Public ID card verification for school users (students & teachers)
// Accessed via QR code scan: /verify-school.php?id=SCH-S-22635

$id = trim($_GET['id'] ?? '');
if (!$id) {
    http_response_code(400);
    echo "<h2>Invalid verification link.</h2>";
    exit;
}

// Sanitize: allow alphanumeric, dash, underscore
if (!preg_match('/^[A-Z0-9\-_]{3,60}$/i', $id)) {
    http_response_code(400);
    echo "<h2>Invalid ID format.</h2>";
    exit;
}

require_once __DIR__ . '/backend/config/db.php';

$stmt = $pdo->prepare("SELECT full_name, school_name, user_type, aicte_id, email, contact_no, created_at FROM school_users WHERE aicte_id = ? AND is_active = 1 LIMIT 1");
$stmt->execute([$id]);
$user = $stmt->fetch(PDO::FETCH_ASSOC);

$found = (bool)$user;
$name       = $found ? htmlspecialchars($user['full_name'])   : 'Unknown';
$school     = $found ? htmlspecialchars($user['school_name']) : 'N/A';
$userType   = $found ? ($user['user_type'] === 'TEACHER' ? 'School Teacher' : 'School Student') : 'N/A';
$aicteId    = $found ? htmlspecialchars($user['aicte_id'])    : $id;
$joinedDate = $found ? date('d M Y', strtotime($user['created_at'])) : 'N/A';
?>
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>ID Verification — AICTE IDEA Lab</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body {
    font-family: 'Segoe UI', sans-serif;
    background: linear-gradient(135deg, #0a192f, #1d3557);
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
  }
  .card {
    background: #112240;
    border: 1px solid #64ffda40;
    border-radius: 20px;
    padding: 40px;
    max-width: 420px;
    width: 100%;
    text-align: center;
    color: white;
    box-shadow: 0 20px 60px rgba(0,0,0,0.5);
  }
  .status-badge {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 8px 20px;
    border-radius: 50px;
    font-size: 13px;
    font-weight: 700;
    margin-bottom: 28px;
  }
  .status-badge.valid   { background: #064e3b; color: #34d399; border: 1px solid #34d39940; }
  .status-badge.invalid { background: #7f1d1d; color: #f87171; border: 1px solid #f8717140; }
  .logo-row { display: flex; justify-content: center; gap: 12px; margin-bottom: 24px; }
  .logo-row img { height: 36px; border-radius: 4px; }
  h1 { font-size: 22px; font-weight: 800; color: #64ffda; margin-bottom: 4px; }
  .subtitle { font-size: 13px; color: #8892b0; margin-bottom: 28px; }
  .info-table { width: 100%; border-collapse: collapse; text-align: left; margin-bottom: 24px; }
  .info-table tr td { padding: 10px 0; border-bottom: 1px solid #1e3a5f; font-size: 14px; }
  .info-table tr td:first-child { color: #8892b0; font-weight: 600; width: 42%; }
  .info-table tr td:last-child { color: white; font-weight: 700; }
  .footer { font-size: 11px; color: #4a6080; margin-top: 20px; }
</style>
</head>
<body>
<div class="card">
  <div class="logo-row">
    <img src="backend/uploads/logo.jpg" alt="AICTE IDEA Lab" onerror="this.style.display='none'">
  </div>

  <?php if ($found): ?>
    <div class="status-badge valid">✓ VERIFIED — AUTHENTIC ID</div>
    <h1><?= $name ?></h1>
    <div class="subtitle"><?= $school ?></div>
    <table class="info-table">
      <tr><td>Role</td><td><?= $userType ?></td></tr>
      <tr><td>AICTE ID</td><td><?= $aicteId ?></td></tr>
      <tr><td>Institution</td><td><?= $school ?></td></tr>
      <tr><td>Registered</td><td><?= $joinedDate ?></td></tr>
    </table>
  <?php else: ?>
    <div class="status-badge invalid">✗ NOT FOUND — INVALID ID</div>
    <h1>Verification Failed</h1>
    <div class="subtitle">No record found for ID: <strong><?= htmlspecialchars($id) ?></strong></div>
    <p style="color:#8892b0; font-size:13px; margin-top:16px;">This ID card may be fake, expired, or not registered in the AICTE IDEA Lab system.</p>
  <?php endif; ?>

  <div class="footer">AICTE IDEA Lab · Vel Tech High Tech Dr. Rangarajan Dr. Sakunthala Engineering College · Verification Portal</div>
</div>
</body>
</html>
