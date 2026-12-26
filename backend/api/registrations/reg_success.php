<?php
// backend/api/registrations/reg_success.php
$msg_type = $_GET['msg'] ?? 'success';
$event_name = $_GET['event'] ?? 'the event';
$detail = $_GET['detail'] ?? '';

$title = "Registration Successful";
$icon = "✓";
$color = "#22c55e";
$message = "You have been successfully registered for <strong>" . htmlspecialchars($event_name) . "</strong>.";
$subtext = "You will receive a confirmation email shortly. Your participation is currently <strong>Pending Approval</strong> from the administration.";

if ($msg_type === 'warning') {
    $title = "Already Registered";
    $icon = "!";
    $color = "#f59e0b";
    $message = "You are already registered for <strong>" . htmlspecialchars($event_name) . "</strong>.";
    $subtext = "No further action is required. You can view your status in the student portal.";
} elseif ($msg_type === 'error') {
    $title = "Registration Failed";
    $icon = "✕";
    $color = "#ef4444";
    $message = "We encountered an issue with your registration.";
    $subtext = "Error detail: " . htmlspecialchars(str_replace('_', ' ', $detail)) . ". Please try registering through the student portal.";
}
// Get the base path dynamically for redirects
$scriptDir = str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME']));
$backendBase = substr($scriptDir, 0, strpos($scriptDir, '/backend/'));
$protocol = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? "https://" : "http://";
$host = $_SERVER['HTTP_HOST'];
$baseUrl = $protocol . $host . $backendBase;
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?php echo $title; ?> - AICTE IDEA Lab</title>
    <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;700&display=swap" rel="stylesheet">
    <style>
        :root {
            --primary: <?php echo $color; ?>;
            --secondary: #1e40af;
            --bg: #f8fafc;
            --card: #ffffff;
            --text: #1e293b;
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
            max-width: 480px;
            padding: 50px 40px;
            border-radius: 24px;
            box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
            text-align: center;
            animation: fadeInScale 0.6s cubic-bezier(0.16, 1, 0.3, 1);
        }

        @keyframes fadeInScale {
            from { opacity: 0; transform: scale(0.9); }
            to { opacity: 1; transform: scale(1); }
        }

        .icon-circle {
            width: 80px;
            height: 80px;
            background: rgba(<?php echo $msg_type === 'success' ? '34, 197, 94' : ($msg_type === 'warning' ? '245, 158, 11' : '239, 68, 68'); ?>, 0.1);
            color: var(--primary);
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 40px;
            margin: 0 auto 25px;
            border: 2px solid var(--primary);
        }

        h1 { font-size: 28px; color: var(--text); margin-bottom: 20px; font-weight: 700; }
        p { font-size: 16px; color: #64748b; line-height: 1.6; margin-bottom: 30px; }
        .action-btn {
            display: block;
            width: 100%;
            padding: 16px;
            background: var(--secondary);
            color: white;
            text-decoration: none;
            border-radius: 12px;
            font-weight: 700;
            transition: all 0.3s;
            box-shadow: 0 4px 6px -1px rgba(30, 64, 175, 0.2);
        }
        .action-btn:hover { background: #1e3a8a; transform: translateY(-2px); }
    </style>
</head>
<body>
    <div class="container">
        <div class="icon-circle"><?php echo $icon; ?></div>
        <h1><?php echo $title; ?></h1>
        <p><?php echo $message; ?></p>
        <p style="font-size: 14px; margin-top: -10px;"><?php echo $subtext; ?></p>
        
        <a href="<?php echo $baseUrl; ?>/student/dashboard" class="action-btn">Go to Dashboard</a>
        
        <div style="margin-top: 20px;">
            <a href="<?php echo $baseUrl; ?>/" style="color: #94a3b8; font-size: 13px; text-decoration: none;">Return to Home</a>
        </div>
    </div>
</body>
</html>
