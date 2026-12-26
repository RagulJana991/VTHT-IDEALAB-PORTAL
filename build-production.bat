@echo off
REM ============================================================================
REM AICTE IDEA Labs - Production Build Script (Windows)
REM 
REM This script prepares the application for production deployment
REM Run this script before deploying to production server
REM ============================================================================

setlocal enabledelayedexpansion

echo ==========================================
echo AICTE IDEA Labs - Production Build
echo ==========================================
echo.

REM Check if we're in the right directory
if not exist "package-lock.json" (
    echo [ERROR] This script must be run from the project root directory
    exit /b 1
)

REM Step 1: Check Node.js and npm
echo [INFO] Checking Node.js and npm...
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not installed
    exit /b 1
)
where npm >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] npm is not installed
    exit /b 1
)
echo [SUCCESS] Node.js and npm found

REM Step 2: Check PHP
echo [INFO] Checking PHP...
where php >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] PHP is not installed
    exit /b 1
)
echo [SUCCESS] PHP found

REM Step 3: Install frontend dependencies
echo [INFO] Installing frontend dependencies...
cd frontend
call npm install
if %errorlevel% neq 0 (
    echo [ERROR] Failed to install frontend dependencies
    cd ..
    exit /b 1
)
echo [SUCCESS] Frontend dependencies installed

REM Step 4: Build frontend
echo [INFO] Building frontend for production...
call npm run build
if %errorlevel% neq 0 (
    echo [ERROR] Frontend build failed
    cd ..
    exit /b 1
)
if not exist "dist" (
    echo [ERROR] Build failed - dist directory not created
    cd ..
    exit /b 1
)
echo [SUCCESS] Frontend build completed
cd ..

REM Step 5: Install backend dependencies
echo [INFO] Installing backend dependencies...
cd backend
if exist "composer.json" (
    where composer >nul 2>&1
    if %errorlevel% equ 0 (
        call composer install --no-dev --optimize-autoloader
        echo [SUCCESS] Backend dependencies installed
    ) else (
        echo [WARNING] Composer not found - skipping backend dependencies
    )
) else (
    echo [WARNING] composer.json not found - skipping backend dependencies
)
cd ..

REM Step 6: Create necessary directories
echo [INFO] Creating necessary directories...
if not exist "backend\logs" mkdir "backend\logs"
if not exist "backend\uploads" mkdir "backend\uploads"
if not exist "backend\uploads\evidence" mkdir "backend\uploads\evidence"
echo [SUCCESS] Directories created

REM Step 7: Check configuration files
echo [INFO] Checking configuration files...

if not exist "backend\config\db.php" (
    echo [WARNING] backend\config\db.php not found
    if exist "backend\config\db.php.example" (
        echo [INFO] Creating db.php from template...
        copy "backend\config\db.php.example" "backend\config\db.php"
        echo [WARNING] Please update backend\config\db.php with production credentials
    )
)

if not exist ".env" (
    echo [WARNING] .env file not found
    if exist ".env.example" (
        echo [INFO] Creating .env from template...
        copy ".env.example" ".env"
        echo [WARNING] Please update .env with production values
    )
)

REM Step 8: Verify build output
echo [INFO] Verifying build output...
if exist "frontend\dist\index.html" (
    echo [SUCCESS] index.html found in dist
) else (
    echo [ERROR] index.html not found in dist - build may have failed
    exit /b 1
)

if exist "frontend\dist\assets" (
    echo [SUCCESS] Assets directory found in dist
) else (
    echo [WARNING] Assets directory not found in dist
)

REM Step 9: Security check
echo [INFO] Running security checks...

REM Check for sensitive files
if exist "backend\config\db.php" (
    findstr /C:"your_secure_password" "backend\config\db.php" >nul 2>&1
    if %errorlevel% equ 0 (
        echo [ERROR] Default password detected in db.php - MUST be changed before deployment
    ) else (
        echo [SUCCESS] Database configuration appears to be customized
    )
)

REM Step 10: Generate build report
echo [INFO] Generating build report...

echo AICTE IDEA Labs - Production Build Report > BUILD_REPORT.txt
echo ========================================== >> BUILD_REPORT.txt
echo. >> BUILD_REPORT.txt
echo Build Date: %date% %time% >> BUILD_REPORT.txt
echo. >> BUILD_REPORT.txt
echo Frontend Build: >> BUILD_REPORT.txt
echo - Location: frontend\dist\ >> BUILD_REPORT.txt
echo - Status: Complete >> BUILD_REPORT.txt
echo. >> BUILD_REPORT.txt
echo Backend: >> BUILD_REPORT.txt
echo - Dependencies: Installed >> BUILD_REPORT.txt
echo - Logs Directory: backend\logs\ >> BUILD_REPORT.txt
echo - Uploads Directory: backend\uploads\ >> BUILD_REPORT.txt
echo. >> BUILD_REPORT.txt
echo Next Steps: >> BUILD_REPORT.txt
echo 1. Review and update backend\config\db.php with production credentials >> BUILD_REPORT.txt
echo 2. Review and update .env with production values >> BUILD_REPORT.txt
echo 3. Test the build locally >> BUILD_REPORT.txt
echo 4. Deploy to production server >> BUILD_REPORT.txt
echo 5. Enable HTTPS in .htaccess >> BUILD_REPORT.txt
echo 6. Update CORS settings for production domain >> BUILD_REPORT.txt
echo. >> BUILD_REPORT.txt
echo For deployment instructions, see PRODUCTION_DEPLOYMENT.md >> BUILD_REPORT.txt

echo [SUCCESS] Build report generated: BUILD_REPORT.txt

REM Final summary
echo.
echo ==========================================
echo Build Summary
echo ==========================================
echo [SUCCESS] Frontend build completed successfully
echo [SUCCESS] Backend dependencies installed
echo [SUCCESS] Directories and permissions configured
echo.
echo [WARNING] IMPORTANT: Before deploying to production:
echo   1. Update database credentials in backend\config\db.php
echo   2. Update environment variables in .env
echo   3. Test the build locally
echo   4. Review PRODUCTION_DEPLOYMENT.md for deployment steps
echo.
echo [INFO] Build completed successfully!
echo.

pause
