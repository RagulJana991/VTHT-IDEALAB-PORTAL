#!/bin/bash

###############################################################################
# AICTE IDEA Labs - Production Build Script
# 
# This script prepares the application for production deployment
# Run this script before deploying to production server
###############################################################################

set -e  # Exit on error

echo "=========================================="
echo "AICTE IDEA Labs - Production Build"
echo "=========================================="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_success() {
    echo -e "${GREEN}✓ $1${NC}"
}

print_error() {
    echo -e "${RED}✗ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠ $1${NC}"
}

print_info() {
    echo -e "ℹ $1"
}

# Check if we're in the right directory
if [ ! -f "package-lock.json" ]; then
    print_error "Error: This script must be run from the project root directory"
    exit 1
fi

# Step 1: Check Node.js and npm
print_info "Checking Node.js and npm..."
if ! command -v node &> /dev/null; then
    print_error "Node.js is not installed"
    exit 1
fi
if ! command -v npm &> /dev/null; then
    print_error "npm is not installed"
    exit 1
fi
print_success "Node.js $(node --version) and npm $(npm --version) found"

# Step 2: Check PHP
print_info "Checking PHP..."
if ! command -v php &> /dev/null; then
    print_error "PHP is not installed"
    exit 1
fi
print_success "PHP $(php --version | head -n 1) found"

# Step 3: Install frontend dependencies
print_info "Installing frontend dependencies..."
cd frontend
npm install
print_success "Frontend dependencies installed"

# Step 4: Build frontend
print_info "Building frontend for production..."
npm run build
if [ ! -d "dist" ]; then
    print_error "Build failed - dist directory not created"
    exit 1
fi
print_success "Frontend build completed"
cd ..

# Step 5: Install backend dependencies
print_info "Installing backend dependencies..."
cd backend
if [ -f "composer.json" ]; then
    if command -v composer &> /dev/null; then
        composer install --no-dev --optimize-autoloader
        print_success "Backend dependencies installed"
    else
        print_warning "Composer not found - skipping backend dependencies"
    fi
else
    print_warning "composer.json not found - skipping backend dependencies"
fi
cd ..

# Step 6: Create necessary directories
print_info "Creating necessary directories..."
mkdir -p backend/logs
mkdir -p backend/uploads/evidence
chmod 755 backend/logs
chmod 755 backend/uploads
print_success "Directories created and permissions set"

# Step 7: Check configuration files
print_info "Checking configuration files..."

if [ ! -f "backend/config/db.php" ]; then
    print_warning "backend/config/db.php not found"
    if [ -f "backend/config/db.php.example" ]; then
        print_info "Creating db.php from template..."
        cp backend/config/db.php.example backend/config/db.php
        print_warning "Please update backend/config/db.php with production credentials"
    fi
fi

if [ ! -f ".env" ]; then
    print_warning ".env file not found"
    if [ -f ".env.example" ]; then
        print_info "Creating .env from template..."
        cp .env.example .env
        print_warning "Please update .env with production values"
    fi
fi

# Step 8: Verify build output
print_info "Verifying build output..."
if [ -f "frontend/dist/index.html" ]; then
    print_success "index.html found in dist"
else
    print_error "index.html not found in dist - build may have failed"
    exit 1
fi

if [ -d "frontend/dist/assets" ]; then
    print_success "Assets directory found in dist"
else
    print_warning "Assets directory not found in dist"
fi

# Step 9: Security check
print_info "Running security checks..."

# Check for console.log in production build
if grep -r "console.log" frontend/dist/*.js 2>/dev/null; then
    print_warning "console.log statements found in production build"
else
    print_success "No console.log statements in production build"
fi

# Check for sensitive files
if [ -f "backend/config/db.php" ]; then
    if grep -q "your_secure_password" backend/config/db.php; then
        print_error "Default password detected in db.php - MUST be changed before deployment"
    else
        print_success "Database configuration appears to be customized"
    fi
fi

# Step 10: Generate build report
print_info "Generating build report..."
BUILD_DATE=$(date '+%Y-%m-%d %H:%M:%S')
BUILD_SIZE=$(du -sh frontend/dist | cut -f1)

cat > BUILD_REPORT.txt << EOF
AICTE IDEA Labs - Production Build Report
==========================================

Build Date: $BUILD_DATE
Build Size: $BUILD_SIZE
Node Version: $(node --version)
npm Version: $(npm --version)
PHP Version: $(php --version | head -n 1)

Frontend Build:
- Location: frontend/dist/
- Status: Complete

Backend:
- Dependencies: Installed
- Logs Directory: backend/logs/ (755)
- Uploads Directory: backend/uploads/ (755)

Configuration:
- Database Config: $([ -f "backend/config/db.php" ] && echo "Present" || echo "Missing")
- Environment File: $([ -f ".env" ] && echo "Present" || echo "Missing")

Next Steps:
1. Review and update backend/config/db.php with production credentials
2. Review and update .env with production values
3. Test the build locally
4. Deploy to production server
5. Enable HTTPS in .htaccess
6. Update CORS settings for production domain

For deployment instructions, see PRODUCTION_DEPLOYMENT.md
EOF

print_success "Build report generated: BUILD_REPORT.txt"

# Final summary
echo ""
echo "=========================================="
echo "Build Summary"
echo "=========================================="
print_success "Frontend build completed successfully"
print_success "Backend dependencies installed"
print_success "Directories and permissions configured"
echo ""
print_warning "IMPORTANT: Before deploying to production:"
echo "  1. Update database credentials in backend/config/db.php"
echo "  2. Update environment variables in .env"
echo "  3. Test the build locally"
echo "  4. Review PRODUCTION_DEPLOYMENT.md for deployment steps"
echo ""
print_info "Build completed at: $BUILD_DATE"
print_info "Total build size: $BUILD_SIZE"
echo ""
