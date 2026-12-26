<?php
/**
 * AICTE IDEA Labs - Schools Registration Redirection
 * Redirects legacy school registration requests to the unified React App auth route.
 */

declare(strict_types=1);

header("Location: ./login?role=school&action=register");
exit();
?>
