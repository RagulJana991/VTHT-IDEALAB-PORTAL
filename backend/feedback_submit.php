<?php
// backend/feedback_submit.php
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    die("Invalid request method.");
}

$eventId = $_POST['event_id'] ?? null;
$rollNumber = $_POST['roll_number'] ?? null;
$email = $_POST['email'] ?? null;

if (!$eventId || !$rollNumber || !$email) {
    die("Error: Event ID, Roll Number, and Email are required.");
}

// 1. Verify Student (Lenient matching: Roll Number + Email, or just Roll Number)
try {
    // Priority 1: Match both Roll and Email precisely
    $stmt = $pdo->prepare("SELECT id FROM studentsil WHERE vh_number = ? AND email = ?");
    $stmt->execute([$rollNumber, $email]);
    $student = $stmt->fetch();

    if (!$student) {
        // Priority 2: Match by Roll Number only (allows fallback for personal emails)
        $stmt = $pdo->prepare("SELECT id FROM studentsil WHERE vh_number = ?");
        $stmt->execute([$rollNumber]);
        $student = $stmt->fetch();
        
        if (!$student) {
             die("Error: Student record not found. Please ensure your Roll Number (e.g. VH123) is correct.");
        }
    }
    $studentId = $student['id'];

    // Verify if registered for this event
    $regStmt = $pdo->prepare("SELECT id FROM registrationsil WHERE event_id = ? AND student_id = ?");
    $regStmt->execute([$eventId, $studentId]);
    $registration = $regStmt->fetch();
    
    if (!$registration) {
        die("Error: You are not registered for this event. Feedback is only allowed for registered attendees.");
    }

    // 2. Map form data to base table
    $overallRating = (int)($_POST['q2_quality'] ?? 5);
    
    // Format comments for precise parsing in report generation
    $details = "Q1 Clarity of Objectives: " . ($_POST['q1_objectives'] ?? '5') . "/5\n";
    $details .= "Q2 Overall Quality: " . ($_POST['q2_quality'] ?? '5') . "/5\n";
    $details .= "Q3 Topic Relevance: " . ($_POST['q3_relevance'] ?? '5') . "/5\n";
    $details .= "Q4 Resource Person: " . ($_POST['q4_resource'] ?? '5') . "/5\n";
    $details .= "Q5 Hands-on Sessions: " . ($_POST['q5_hands_on'] ?? '5') . "/5\n";
    $details .= "Q6 Organization Flow: " . ($_POST['q6_organization'] ?? '5') . "/5\n";
    $details .= "Q7 Computation Confidence: " . ($_POST['q7_computation'] ?? '5') . "/5\n";
    $details .= "Q8 Simulation Confidence: " . ($_POST['q8_simulation'] ?? '5') . "/5\n";
    $details .= "Q9 Would Recommend: " . ($_POST['q9_recommend'] ?? 'Yes') . "\n";
    $details .= "Q10 Overall Usefulness: " . ($_POST['q10_usefulness'] ?? '5') . "/5\n\n";
    
    $details .= "Comments: " . ($_POST['liked_most'] ?? 'N/A') . "\n";

    // 3. Insert or Update Feedback
    $sql = "INSERT INTO feedbackil (event_id, student_id, rating, comments, submitted_at) 
            VALUES (?, ?, ?, ?, NOW()) 
            ON DUPLICATE KEY UPDATE rating = VALUES(rating), comments = VALUES(comments), submitted_at = NOW()";
    
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$eventId, $studentId, $overallRating, $details]);

    // Success styling
    echo "<!DOCTYPE html>
    <html>
    <head>
        <title>Submission Successful</title>
        <link href='https://fonts.googleapis.com/css2?family=Outfit:wght@400;700&display=swap' rel='stylesheet'>
        <style>
            body { font-family: 'Outfit', sans-serif; height: 100vh; display: flex; align-items: center; justify-content: center; background: #f8fafc; margin: 0; }
            .success-card { background: white; padding: 40px; border-radius: 20px; box-shadow: 0 10px 30px rgba(0,0,0,0.1); text-align: center; max-width: 400px; }
            .icon { font-size: 60px; color: #22c55e; margin-bottom: 20px; }
            h2 { color: #1e293b; margin-bottom: 10px; }
            p { color: #64748b; line-height: 1.6; }
            .btn { display: inline-block; margin-top: 25px; padding: 12px 25px; background: #4f46e5; color: white; text-decoration: none; border-radius: 10px; font-weight: 600; }
        </style>
    </head>
    <body>
        <div class='success-card'>
            <div class='icon'>✅</div>
            <h2>Feedback Submitted!</h2>
            <p>Thank you for your valuable feedback. Your participation certificate will be generated shortly.</p>
            <a href='../index.php' class='btn'>Back to Home</a>
        </div>
        <script>
            // Redirect after 5 seconds
            setTimeout(() => {
                window.location.href = '../index.php';
            }, 5000);
        </script>
    </body>
    </html>";

} catch (PDOException $e) {
    die("Database error: " . $e->getMessage());
}
?>
