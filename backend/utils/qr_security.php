<?php
/**
 * QR Security Utility for Dynamic Attendance
 * Generates and validates 5-second rotation tokens
 */

class QRSecurity {
    private static $salt = "aicte_idea_lab_secure_qr_2026"; // Internal Secret
    private static $window_seconds = 5; // Token window size

    /**
     * Checks if advanced rotating QR logic is enabled in system settings
     */
    public static function isAdvancedSecurityEnabled($type = 'attendance') {
        global $pdo;
        if (!isset($pdo)) {
            require_once __DIR__ . '/../config/db.php';
        }
        $key = ($type === 'feedback') ? 'feedback_security' : 'attendance_security';
        try {
            $stmt = $pdo->prepare("SELECT setting_value FROM system_settingsil WHERE setting_key = ?");
            $stmt->execute([$key]);
            $val = $stmt->fetchColumn();

            // Fallback for transition: check 'advanced_security' if specific key not set
            if ($val === false) {
                $stmt = $pdo->prepare("SELECT setting_value FROM system_settingsil WHERE setting_key = 'advanced_security'");
                $stmt->execute();
                $val = $stmt->fetchColumn();
            }

            return $val === '1';
        } catch (Exception $e) {
            return true; // Default to ON for safety
        }
    }

    /**
     * Generates a token for the current 5-second window
     */
    public static function generateToken($eventId) {
        $timeBlock = floor(time() / self::$window_seconds);
        return hash_hmac('sha256', $eventId . $timeBlock, self::$salt);
    }

    /**
     * Validates a token, allowing for a small grace period (2 blocks)
     */
    public static function validateToken($eventId, $token, $type = 'attendance') {
        // --- MASTER SWITCH CHECK ---
        if (!self::isAdvancedSecurityEnabled($type)) {
            return true; // If logic is 'Stopped', any token (or none) is valid
        }

        if (empty($token)) return false;
        
        $currentTimeBlock = floor(time() / self::$window_seconds);
        
        // Check current block and the previous two blocks (to account for scan time/network lag)
        for ($i = 0; $i <= 2; $i++) {
            $checkBlock = $currentTimeBlock - $i;
            $validToken = hash_hmac('sha256', $eventId . $checkBlock, self::$salt);
            if (hash_equals($validToken, $token)) {
                return true;
            }
        }
        
        return false;
    }
}
?>
