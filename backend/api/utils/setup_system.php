<?php
require_once __DIR__ . "/../../config/db.php";

echo "<h2>AICTE IDEA Lab - System Setup</h2>";

try {
    // 1. Create Table
    $pdo->exec("CREATE TABLE IF NOT EXISTS system_settingsil (
        setting_key VARCHAR(100) PRIMARY KEY,
        setting_value VARCHAR(255)
    )");
    echo "✅ Table 'system_settingsil' ready.<br>";

    // 2. Insert Default Value
    $stmt = $pdo->prepare("SELECT COUNT(*) FROM system_settingsil WHERE setting_key = 'advanced_security'");
    $stmt->execute();
    if ($stmt->fetchColumn() == 0) {
        $pdo->exec("INSERT INTO system_settingsil (setting_key, setting_value) VALUES ('advanced_security', '1')");
        echo "✅ Default security setting initialized to 'ON'.<br>";
    } else {
        echo "ℹ️ Security setting already exists.<br>";
    }

    echo "<br><b>Success! You can now close this tab and go back to your Admin Dashboard. The Start/Stop buttons will work now.</b>";

} catch (Exception $e) {
    echo "❌ Error during setup: " . $e->getMessage();
}
?>
