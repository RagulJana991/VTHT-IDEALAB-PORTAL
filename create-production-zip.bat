@echo off
REM ============================================================================
REM AICTE IDEA Labs - Create Production ZIP Package
REM ============================================================================

echo ==========================================
echo Creating Production Package
echo ==========================================
echo.

REM Check if 7-Zip or WinRAR is available
where 7z >nul 2>&1
if %errorlevel% equ 0 (
    set ZIPPER=7z
    goto :create_zip
)

where winrar >nul 2>&1
if %errorlevel% equ 0 (
    set ZIPPER=winrar
    goto :create_zip
)

echo [WARNING] No ZIP tool found (7-Zip or WinRAR)
echo Please create ZIP manually or install 7-Zip
echo.
echo Files to include:
echo - frontend/dist/
echo - backend/
echo - index.php
echo - .htaccess
echo - All .md files
echo - .env.example
echo.
echo Files to EXCLUDE:
echo - node_modules/
echo - frontend/node_modules/
echo - backend/vendor/
echo - .git/
echo - backend/logs/*.log
echo - backend/config/db.php (use db.php.example instead)
echo.
pause
exit /b 1

:create_zip
echo [INFO] Creating production ZIP package...
echo.

REM Create output directory
if not exist "..\Production-Packages" mkdir "..\Production-Packages"

REM Set output filename with timestamp
for /f "tokens=2-4 delims=/ " %%a in ('date /t') do (set mydate=%%c-%%a-%%b)
for /f "tokens=1-2 delims=/:" %%a in ('time /t') do (set mytime=%%a%%b)
set ZIPNAME=AICTE-VG-Production-%mydate%-%mytime%.zip

echo Creating: %ZIPNAME%
echo.

if "%ZIPPER%"=="7z" (
    REM Using 7-Zip
    7z a -tzip "..\Production-Packages\%ZIPNAME%" ^
        frontend\dist ^
        backend ^
        index.php ^
        .htaccess ^
        *.md ^
        .env.example ^
        -xr!node_modules ^
        -xr!vendor ^
        -xr!.git ^
        -xr!*.log ^
        -x!backend\config\db.php
)

if "%ZIPPER%"=="winrar" (
    REM Using WinRAR
    winrar a -afzip -r -ep1 "..\Production-Packages\%ZIPNAME%" ^
        frontend\dist ^
        backend ^
        index.php ^
        .htaccess ^
        *.md ^
        .env.example ^
        -xnode_modules ^
        -xvendor ^
        -x.git ^
        -x*.log ^
        -xbackend\config\db.php
)

echo.
echo ==========================================
echo Package Created Successfully!
echo ==========================================
echo.
echo Location: ..\Production-Packages\%ZIPNAME%
echo.
echo IMPORTANT REMINDERS:
echo 1. Update backend/config/db.php with production credentials
echo 2. Create .env file from .env.example
echo 3. Change default admin/student passwords
echo 4. Enable HTTPS in .htaccess
echo 5. Update CORS settings in backend/config/security.php
echo.
echo See DEPLOYMENT_INSTRUCTIONS.md for complete guide
echo.
pause
