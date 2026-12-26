<?php
/**
 * AICTE IDEA Labs - Production Entry Point
 * 
 * This file serves as the main entry point for the production application.
 * It serves the built React frontend and handles SPA routing.
 */

// Production error handling - log errors but don't display them
ini_set('display_errors', 1);
error_reporting(E_ALL);
ini_set('log_errors', 1);
ini_set('error_log', __DIR__ . '/backend/logs/app_errors.log');

// Security Headers
header("X-Content-Type-Options: nosniff");
header("X-Frame-Options: SAMEORIGIN");
header("X-XSS-Protection: 1; mode=block");
header("Referrer-Policy: strict-origin-when-cross-origin");

// Define base paths
define('BASE_PATH', __DIR__);
define('FRONTEND_DIST', BASE_PATH . '/frontend/dist');
define('BACKEND_PATH', BASE_PATH . '/backend');

/**
 * Check if request is for backend API
 */
function isApiRequest() {
    $requestUri = $_SERVER['REQUEST_URI'];
    return strpos($requestUri, '/backend/') !== false;
}

/**
 * Check if request is for a static asset
 */
function isStaticAsset() {
    $requestUri = $_SERVER['REQUEST_URI'];
    $extension = pathinfo(parse_url($requestUri, PHP_URL_PATH), PATHINFO_EXTENSION);
    
    $staticExtensions = ['js', 'css', 'png', 'jpg', 'jpeg', 'gif', 'svg', 'ico', 'woff', 'woff2', 'ttf', 'eot', 'json', 'pdf', 'webmanifest', 'txt', 'xml'];
    return in_array(strtolower($extension), $staticExtensions);
}

/**
 * Serve static files from frontend/dist
 */
function serveStaticFile($requestUri) {
    // Remove query string
    $path = parse_url($requestUri, PHP_URL_PATH);
    
    // Remove leading slash
    $path = ltrim($path, '/');
    
    // Detect and remove base path (folder name)
    // Normalize slashes for Windows compatibility
    $scriptName = str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME']));
    $basePath = ltrim($scriptName, '/');
    if (!empty($basePath) && strpos($path, $basePath) === 0) {
        $path = substr($path, strlen($basePath));
    }
    
    // Robust fallback: if first segment is not a known asset/route, it's the subfolder base path
    $pathParts = explode('/', ltrim($path, '/'));
    $knownRootAssets = ['assets', 'labs', 'bg', 'icons', 'logos', 'screenshots', 'offline.html', 'service-worker.js', 'site.webmanifest', 'vite.svg', 'robots.txt', 'sitemap.xml'];
    if (count($pathParts) > 1 && !in_array($pathParts[0], $knownRootAssets)) {
        array_shift($pathParts);
        $path = implode('/', $pathParts);
    }
    $path = ltrim($path, '/');

    // SPA FIX: If the path contains 'assets/', strip everything before it
    // This handles requests like /admin/assets/file.js -> assets/file.js
    $assetsPos = strpos($path, 'assets/');
    if ($assetsPos !== false) {
        $path = substr($path, $assetsPos);
    }
    
    // Check if file exists in dist folder
    $filePath = FRONTEND_DIST . '/' . $path;
    
    // If not found, check if it's a root file (like manifest.json) requested from a subfolder
    if (!file_exists($filePath) || !is_file($filePath)) {
        $filename = basename($path);
        $rootFilePath = FRONTEND_DIST . '/' . $filename;
        if (file_exists($rootFilePath) && is_file($rootFilePath)) {
            $filePath = $rootFilePath;
        }
    }

    if (file_exists($filePath) && is_file($filePath)) {
        // Set appropriate content type
        $extension = pathinfo($filePath, PATHINFO_EXTENSION);
        $contentTypes = [
            'js' => 'application/javascript',
            'css' => 'text/css',
            'png' => 'image/png',
            'jpg' => 'image/jpeg',
            'jpeg' => 'image/jpeg',
            'gif' => 'image/gif',
            'svg' => 'image/svg+xml',
            'ico' => 'image/x-icon',
            'woff' => 'font/woff',
            'woff2' => 'font/woff2',
            'ttf' => 'font/ttf',
            'eot' => 'application/vnd.ms-fontobject',
            'json' => strpos($filePath, 'manifest.json') !== false || strpos($filePath, 'site.webmanifest') !== false ? 'application/manifest+json' : 'application/json',
            'webmanifest' => 'application/manifest+json',
            'txt' => 'text/plain; charset=UTF-8',
            'xml' => 'application/xml; charset=UTF-8'
        ];
        
        if (isset($contentTypes[$extension])) {
            header('Content-Type: ' . $contentTypes[$extension]);
        }
        
        // Set cache headers for static assets
        header('Cache-Control: public, max-age=31536000');
        
        readfile($filePath);
        exit;
    }
    
    return false;
}

/**
 * Main routing logic
 */
try {
    $requestUri = $_SERVER['REQUEST_URI'];
    
    // 1. Handle API requests - ALWAYS handle these first and never return HTML
    if (isApiRequest()) {
        // We shouldn't be here if .htaccess is working correctly
        // But if we are, try to route directly or return 404 JSON
        http_response_code(404);
        header('Content-Type: application/json');
        echo json_encode(['error' => 'API endpoint not found', 'path' => $requestUri]);
        exit;
    }
    
    // 2. Handle static assets
    if (isStaticAsset()) {
        if (serveStaticFile($requestUri)) {
            exit;
        }
    }
    
    // 3. Serve the React SPA for all other routes
    $indexPath = FRONTEND_DIST . '/index.html';
    
    if (!file_exists($indexPath)) {
        // Only return HTML error for non-API requests
        throw new Exception('Frontend build not found at ' . FRONTEND_DIST . '. Please ensure the build is complete.');
    }

    
    // Read and modify the index.html to fix asset paths
    $html = file_get_contents($indexPath);
    
    // Ensure assets are loaded from the correct path
    // Note: Vite build already includes the base path (/AICTE-VG/)
    // No need to modify paths here as it causes duplication
    // $html = str_replace('href="/', 'href="/AICTE-VG/', $html);
    // $html = str_replace('src="/', 'src="/AICTE-VG/', $html);
    
    // Set proper content type
    header('Content-Type: text/html; charset=UTF-8');
    
    // Output the modified HTML
    echo $html;
    
} catch (Exception $e) {
    // Log the error
    error_log('Application Error: ' . $e->getMessage());
    
    // Show user-friendly error page
    http_response_code(500);
    ?>
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Application Error</title>
        <style>
            body {
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
                display: flex;
                justify-content: center;
                align-items: center;
                min-height: 100vh;
                margin: 0;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            }
            .error-container {
                background: white;
                padding: 3rem;
                border-radius: 12px;
                box-shadow: 0 20px 60px rgba(0,0,0,0.3);
                text-align: center;
                max-width: 500px;
            }
            h1 {
                color: #e53e3e;
                margin-bottom: 1rem;
                font-size: 2rem;
            }
            p {
                color: #4a5568;
                line-height: 1.6;
                margin-bottom: 1.5rem;
            }
            .error-code {
                background: #fed7d7;
                color: #c53030;
                padding: 0.5rem 1rem;
                border-radius: 6px;
                font-family: 'Courier New', monospace;
                font-size: 0.9rem;
                display: inline-block;
            }
            .contact-info {
                margin-top: 2rem;
                padding-top: 2rem;
                border-top: 1px solid #e2e8f0;
                color: #718096;
                font-size: 0.9rem;
            }
        </style>
    </head>
    <body>
        <div class="error-container">
            <h1>⚠️ Application Error</h1>
            <p>We're sorry, but something went wrong. Our team has been notified and is working to fix the issue.</p>
            <div class="error-code">Error Code: 500</div>
            <div class="contact-info">
                <p>If this problem persists, please contact the system administrator.</p>
            </div>
        </div>
    </body>
    </html>
    <?php
    exit;
}
?>
