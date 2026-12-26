<?php
ini_set('display_errors', 0); 
error_reporting(E_ALL);
ini_set('log_errors', 1);
ini_set('error_log', './logs/dept_errors.log');

// backend/feedback_form.php
require_once 'config.php';
require_once 'utils/qr_security.php';

$eventId = $_GET['event_id'] ?? null;
$token = $_GET['token'] ?? null;
$advancedSecurity = QRSecurity::isAdvancedSecurityEnabled('feedback');

if (!$eventId) {
    die("Invalid Request: Event ID is required.");
}

// SECURE: Validate Dynamic Rotating Token
if (!QRSecurity::validateToken($eventId, $token, 'feedback')) {
    ?>
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8"><title>Feedback QR Expired</title>
        <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;700&display=swap" rel="stylesheet">
        <style>
            body { font-family: 'Outfit', sans-serif; background: #fff1f2; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; text-align: center; padding: 20px;}
            .box { background: white; padding: 40px; border-radius: 20px; box-shadow: 0 10px 25px rgba(0,0,0,0.05); max-width: 400px; border: 1px solid #fecaca; }
            h1 { color: #be123c; font-size: 24px; margin-bottom: 10px;}
            p { color: #881337; line-height: 1.5; margin-bottom: 20px;}
            .btn { background: #be123c; color: white; padding: 12px 24px; border-radius: 10px; text-decoration: none; font-weight: bold; display: inline-block; }
        </style>
    </head>
    <body>
        <div class="box">
            <h1>⌛ QR Code Expired</h1>
            <p>The feedback QR code has expired. In accordance with IDEA Lab security protocols, codes rotate every 5 seconds.</p>
            <p><strong>Please scan the latest QR code displayed on the screen.</strong></p>
            <a href="javascript:location.reload()" class="btn">Try Again</a>
        </div>
    </body>
    </html>
    <?php
    exit;
}

// Fetch event details
try {
    $stmt = $pdo->prepare("SELECT event_name FROM eventsil WHERE id = ?");
    $stmt->execute([$eventId]);
    $event = $stmt->fetch();
    
    if (!$event) {
        die("Invalid Request: Event not found.");
    }
} catch (PDOException $e) {
    die("Database error occurred.");
}
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Detailed Feedback - <?php echo htmlspecialchars($event['event_name']); ?></title>
    <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;700&display=swap" rel="stylesheet">
    <style>
        :root {
            --primary: #764ba2;
            --secondary: #667eea;
            --bg: #f8fafc;
            --card: #ffffff;
            --text: #1e293b;
            --border: #e2e8f0;
        }

        * {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
            font-family: 'Outfit', sans-serif;
        }

        body {
            background: linear-gradient(135deg, var(--secondary) 0%, var(--primary) 100%);
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 40px 20px;
        }

        .container {
            background: var(--card);
            width: 100%;
            max-width: 800px;
            padding: 40px;
            border-radius: 20px;
            box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
            animation: slideUp 0.6s ease-out;
        }

        @keyframes slideUp {
            from { opacity: 0; transform: translateY(30px); }
            to { opacity: 1; transform: translateY(0); }
        }

        .header {
            text-align: center;
            margin-bottom: 40px;
            border-bottom: 1px solid var(--border);
            padding-bottom: 20px;
        }

        .header h1 {
            font-size: 28px;
            color: var(--text);
            margin-bottom: 8px;
        }

        .header p {
            font-size: 16px;
            color: #64748b;
        }

        .section-title {
            font-size: 18px;
            font-weight: 700;
            color: var(--primary);
            margin: 30px 0 15px;
            display: flex;
            align-items: center;
            gap: 10px;
        }

        .section-title::after {
            content: '';
            flex: 1;
            height: 1px;
            background: var(--border);
        }

        .form-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 20px;
        }

        .form-group {
            margin-bottom: 20px;
        }

        .form-group.full-width {
            grid-column: span 2;
        }

        .form-group label {
            display: block;
            font-size: 14px;
            font-weight: 600;
            color: var(--text);
            margin-bottom: 8px;
        }

        .form-group input[type="text"], 
        .form-group input[type="email"], 
        .form-group textarea,
        .form-group select {
            width: 100%;
            padding: 12px 16px;
            border: 2px solid var(--border);
            border-radius: 10px;
            font-size: 15px;
            transition: all 0.3s;
            outline: none;
            background: #fdfdfd;
        }

        .form-group input:focus, 
        .form-group textarea:focus,
        .form-group select:focus {
            border-color: var(--secondary);
            background: #fff;
            box-shadow: 0 0 0 4px rgba(102, 126, 234, 0.1);
        }

        .rating-card {
            background: #f8fafc;
            padding: 15px;
            border-radius: 12px;
            border: 1px solid var(--border);
        }

        .rating-options {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-top: 10px;
        }

        .rating-item {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 5px;
        }

        .rating-item input {
            cursor: pointer;
            width: 18px;
            height: 18px;
        }

        .rating-item span {
            font-size: 12px;
            color: #64748b;
        }

        .checkbox-group {
            display: flex;
            gap: 30px;
            margin-top: 5px;
        }

        .checkbox-item {
            display: flex;
            align-items: center;
            gap: 8px;
            cursor: pointer;
            font-size: 15px;
            color: var(--text);
        }

        .checkbox-item input {
            width: 18px;
            height: 18px;
            cursor: pointer;
        }

        .submit-btn {
            width: 100%;
            padding: 16px;
            margin-top: 20px;
            background: linear-gradient(135deg, var(--secondary) 0%, var(--primary) 100%);
            border: none;
            border-radius: 12px;
            color: white;
            font-size: 18px;
            font-weight: 700;
            cursor: pointer;
            transition: transform 0.2s, box-shadow 0.2s;
        }

        .submit-btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 10px 20px rgba(118, 75, 162, 0.3);
        }

        @media (max-width: 600px) {
            .form-grid { grid-template-columns: 1fr; }
            .form-group.full-width { grid-column: span 1; }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Comprehensive Feedback</h1>
            <p><?php echo htmlspecialchars($event['event_name']); ?></p>
        </div>

        <form action="feedback_submit.php" method="POST">
            <input type="hidden" name="event_id" value="<?php echo (int)$eventId; ?>">
            
            <div class="section-title">Identity Verification</div>
            <div class="form-grid">
                <div class="form-group">
                    <label>Roll Number</label>
                    <input type="text" name="roll_number" placeholder="e.g. 21CS001" required>
                </div>
                <div class="form-group">
                    <label>Official or Personal Email</label>
                    <input type="email" name="email" placeholder="e.g. name@gmail.com or official@clg.edu" required>
                </div>
            </div>

            <div class="section-title">Program Assessment (1-5)</div>
            <div class="form-grid">
                <!-- Q1 -->
                <div class="form-group rating-card full-width">
                    <label>1. Clarity of workshop objectives and expected learning outcomes.</label>
                    <div class="rating-options">
                        <?php for($i=1; $i<=5; $i++): ?>
                        <div class="rating-item">
                            <span><?php echo $i; ?></span>
                            <input type="radio" name="q1_objectives" value="<?php echo $i; ?>" required>
                        </div>
                        <?php endfor; ?>
                    </div>
                </div>

                <!-- Q2 -->
                <div class="form-group rating-card full-width">
                    <label>2. How would you rate the overall quality of the program?</label>
                    <div class="rating-options">
                        <?php for($i=1; $i<=5; $i++): ?>
                        <div class="rating-item">
                            <span><?php echo $i; ?></span>
                            <input type="radio" name="q2_quality" value="<?php echo $i; ?>" required>
                        </div>
                        <?php endfor; ?>
                    </div>
                </div>

                <!-- Q3 -->
                <div class="form-group rating-card full-width">
                    <label>3. The topics covered in <?php echo htmlspecialchars($event['event_name']); ?> are relevant and useful.</label>
                    <div class="rating-options">
                        <?php for($i=1; $i<=5; $i++): ?>
                        <div class="rating-item">
                            <span><?php echo $i; ?></span>
                            <input type="radio" name="q3_relevance" value="<?php echo $i; ?>" required>
                        </div>
                        <?php endfor; ?>
                    </div>
                </div>

                <!-- Q4 -->
                <div class="form-group rating-card full-width">
                    <label>4. Rate the clarity and effectiveness of the resource person(s).</label>
                    <div class="rating-options">
                        <?php for($i=1; $i<=5; $i++): ?>
                        <div class="rating-item">
                            <span><?php echo $i; ?></span>
                            <input type="radio" name="q4_resource" value="<?php echo $i; ?>" required>
                        </div>
                        <?php endfor; ?>
                    </div>
                </div>

                <!-- Q5 -->
                <div class="form-group rating-card full-width">
                    <label>5. How helpful were the hands-on practice sessions?</label>
                    <div class="rating-options">
                        <?php for($i=1; $i<=5; $i++): ?>
                        <div class="rating-item">
                            <span><?php echo $i; ?></span>
                            <input type="radio" name="q5_hands_on" value="<?php echo $i; ?>" required>
                        </div>
                        <?php endfor; ?>
                    </div>
                </div>

                <!-- Q6 -->
                <div class="form-group rating-card full-width">
                    <label>6. How do you rate the organization and flow of the training sessions?</label>
                    <div class="rating-options">
                        <?php for($i=1; $i<=5; $i++): ?>
                        <div class="rating-item">
                            <span><?php echo $i; ?></span>
                            <input type="radio" name="q6_organization" value="<?php echo $i; ?>" required>
                        </div>
                        <?php endfor; ?>
                    </div>
                </div>

                <!-- Q7 -->
                <div class="form-group rating-card full-width">
                    <label>7. I am confident in applying these concepts for engineering computations after the program.</label>
                    <div class="rating-options">
                        <?php for($i=1; $i<=5; $i++): ?>
                        <div class="rating-item">
                            <span><?php echo $i; ?></span>
                            <input type="radio" name="q7_computation" value="<?php echo $i; ?>" required>
                        </div>
                        <?php endfor; ?>
                    </div>
                </div>

                <!-- Q8 -->
                <div class="form-group rating-card full-width">
                    <label>8. I am confident in using these tools for simulation and modeling applications.</label>
                    <div class="rating-options">
                        <?php for($i=1; $i<=5; $i++): ?>
                        <div class="rating-item">
                            <span><?php echo $i; ?></span>
                            <input type="radio" name="q8_simulation" value="<?php echo $i; ?>" required>
                        </div>
                        <?php endfor; ?>
                    </div>
                </div>

                <!-- Q9 -->
                <div class="form-group rating-card full-width">
                    <label>9. Would you recommend this program to others?</label>
                    <div class="checkbox-group" style="padding: 10px 0;">
                        <label class="checkbox-item"><input type="radio" name="q9_recommend" value="Yes" required> Yes</label>
                        <label class="checkbox-item"><input type="radio" name="q9_recommend" value="Maybe"> Maybe</label>
                        <label class="checkbox-item"><input type="radio" name="q9_recommend" value="No"> No</label>
                    </div>
                </div>

                <!-- Q10 -->
                <div class="form-group rating-card full-width">
                    <label>10. Overall usefulness of the program in enhancing your technical and design skills.</label>
                    <div class="rating-options">
                        <?php for($i=1; $i<=5; $i++): ?>
                        <div class="rating-item">
                            <span><?php echo $i; ?></span>
                            <input type="radio" name="q10_usefulness" value="<?php echo $i; ?>" required>
                        </div>
                        <?php endfor; ?>
                    </div>
                </div>
            </div>

            <div class="section-title">Additional Comments</div>
            <div class="form-group full-width">
                <label>What did you like the most / suggestions for improvement?</label>
                <textarea name="liked_most" rows="3" placeholder="Tell us about your experience..."></textarea>
            </div>

            <button type="submit" class="submit-btn" id="submitBtn">Submit Comprehensive Feedback</button>
        </form>
    </div>
    <script>
        // --- Device Lock Logic for Feedback ---
        const eventId = "<?php echo (int)$eventId; ?>";
        const storageKey = `feedback_lock_${eventId}`;
        const isSecurityEnabled = <?php echo $advancedSecurity ? 'true' : 'false'; ?>;

        window.addEventListener('DOMContentLoaded', () => {
            if (isSecurityEnabled && localStorage.getItem(storageKey)) {
                const container = document.querySelector('.container');
                container.innerHTML = `
                    <div style="text-align: center; padding: 60px 20px;">
                        <div style="font-size: 60px; margin-bottom: 20px;">✅</div>
                        <h1 style="color: #1e293b; font-size: 24px; margin-bottom: 10px;">Feedback Already Recorded</h1>
                        <p style="color: #64748b; font-size: 16px;">This device has already submitted feedback for this event.</p>
                        <p style="color: #94a3b8; font-size: 13px; margin-top: 20px;">One submission per student per device is permitted.</p>
                    </div>
                `;
            }
        });

        document.querySelector('form').addEventListener('submit', async function(e) {
            e.preventDefault();
            const rollNumberInput = document.querySelector('input[name="roll_number"]');
            const emailInput = document.querySelector('input[name="email"]');
            const submitBtn = document.getElementById('submitBtn');

            if (!rollNumberInput.value.trim() || !emailInput.value.trim()) {
                return;
            }

            const rollNumber = rollNumberInput.value.trim();
            const email = emailInput.value.trim();

            submitBtn.disabled = true;
            submitBtn.style.opacity = "0.7";
            submitBtn.innerText = "Verifying Registration...";

            try {
                const response = await fetch(`check_feedback_registration.php?event_id=${eventId}&roll_number=${encodeURIComponent(rollNumber)}&email=${encodeURIComponent(email)}`);
                const result = await response.json();

                if (result.status !== "success") {
                    alert(result.message || "You are not registered for this event.");
                    submitBtn.disabled = false;
                    submitBtn.style.opacity = "1";
                    submitBtn.innerText = "Submit Comprehensive Feedback";
                    return;
                }

                // Set lock in local storage and submit form
                localStorage.setItem(storageKey, 'true');
                this.submit();
            } catch (err) {
                console.error("Verification error:", err);
                alert("Connection error: Unable to verify registration. Please try again.");
                submitBtn.disabled = false;
                submitBtn.style.opacity = "1";
                submitBtn.innerText = "Submit Comprehensive Feedback";
            }
        });
    </script>
</body>
</html>
