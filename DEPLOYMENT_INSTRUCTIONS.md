# 🚀 AICTE IDEA Labs - Production Deployment Package

**Version**: 1.0.0  
**Date**: February 13, 2026  
**Status**: PRODUCTION READY ✅

---

## 📦 What's Included in This Package

```
AICTE-VG/
├── frontend/
│   ├── dist/              ✅ Production build (already built)
│   ├── src/               ℹ️ Source code (for reference)
│   └── package.json       ℹ️ Dependencies list
├── backend/
│   ├── api/               ✅ All API endpoints
│   ├── config/            ⚠️ NEEDS CONFIGURATION
│   ├── logs/              ✅ Ready for logs
│   └── uploads/           ✅ Ready for uploads
├── index.php              ✅ Main entry point
├── .htaccess              ✅ Apache configuration
└── Documentation/         ✅ All guides
```

---

## ⚠️ CRITICAL: Before Deploying

### 1. Update Database Credentials
**File**: `backend/config/db.php`

```php
// CHANGE THESE VALUES:
$host = "localhost";           // Your production DB host
$port = "3306";               // Your production DB port
$db   = "aicte";              // Your production DB name
$user = "root";               // Your production DB user
$pass = "CHANGE_THIS_PASSWORD";  // ⚠️ MUST CHANGE!
```

### 2. Create Environment File
**File**: `.env` (copy from `.env.example`)

```bash
# Copy the template
cp .env.example .env

# Then edit .env with production values
```

### 3. Enable HTTPS (Recommended)
**File**: `.htaccess` (lines 9-10)

```apache
# Uncomment these lines:
RewriteCond %{HTTPS} off
RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
```

### 4. Update CORS Settings
**File**: `backend/config/security.php` (line 41)

```php
// Add your production domain:
$allowed_origins = [
    'https://your-production-domain.com'  // ADD THIS
];
```

---

## 📋 Deployment Steps

### Step 1: Prepare the Package
1. ✅ Frontend is already built (`frontend/dist/`)
2. ⚠️ Update `backend/config/db.php` with production credentials
3. ⚠️ Create `.env` file from `.env.example`
4. ⚠️ Change default admin/student passwords in database

### Step 2: Upload to Server
```bash
# Option 1: FTP/SFTP
# Upload entire AICTE-VG folder to your server

# Option 2: SCP (Linux)
scp -r AICTE-VG/ user@server:/var/www/html/

# Option 3: Git
git clone <your-repo> /var/www/html/AICTE-VG
```

### Step 3: Configure Server
```bash
# Set file permissions
chmod 755 backend/logs
chmod 755 backend/uploads
chmod 644 index.php
chmod 644 .htaccess

# Enable Apache modules
sudo a2enmod rewrite headers expires deflate
sudo systemctl restart apache2
```

### Step 4: Setup Database
```bash
# Create database
mysql -u root -p -e "CREATE DATABASE aicte CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# Import schema
mysql -u root -p aicte < backend/setup_db.sql

# Update admin password (recommended)
mysql -u root -p aicte -e "UPDATE users SET password = 'new_hashed_password' WHERE role = 'admin';"
```

### Step 5: Test Deployment
1. Visit: `https://your-domain.com/AICTE-VG/`
2. Test login (admin and student)
3. Test event creation
4. Test registration workflow
5. Check error logs: `backend/logs/app_errors.log`

---

## 🔒 Security Checklist

- [ ] Database password changed from default
- [ ] `.env` file created with production values
- [ ] HTTPS enabled in `.htaccess`
- [ ] CORS settings updated for production domain
- [ ] Default admin password changed
- [ ] Default student passwords changed
- [ ] File permissions set correctly (755 for directories, 644 for files)
- [ ] Error display disabled (already configured)
- [ ] Security headers enabled (already configured)

---

## 📁 Files to Exclude from ZIP (Already in .gitignore)

These files should NOT be in your production package:
- ❌ `node_modules/` (too large, not needed)
- ❌ `vendor/` (install on server with composer)
- ❌ `backend/config/db.php` (contains credentials - use template)
- ❌ `.env` (contains credentials - create on server)
- ❌ `backend/logs/*.log` (old logs)
- ❌ `.git/` (version control, not needed)

---

## 🎯 What to Include in ZIP

### Essential Files (MUST include):
- ✅ `frontend/dist/` - Production build
- ✅ `backend/` - All backend code
- ✅ `index.php` - Main entry point
- ✅ `.htaccess` - Apache config
- ✅ `backend/setup_db.sql` - Database schema
- ✅ All documentation files (*.md)

### Configuration Templates (MUST include):
- ✅ `.env.example` - Environment template
- ✅ `backend/config/db.php.example` - Database template
- ✅ `backend/config/security.php` - Security config

### Optional (for reference):
- ℹ️ `frontend/src/` - Source code
- ℹ️ `frontend/package.json` - Dependencies list
- ℹ️ `backend/composer.json` - PHP dependencies

---

## 🚀 Quick Deployment (Production Server)

### For Linux Server:
```bash
# 1. Extract ZIP
unzip AICTE-VG.zip -d /var/www/html/

# 2. Set permissions
cd /var/www/html/AICTE-VG
chmod 755 backend/logs backend/uploads
chmod 644 index.php .htaccess

# 3. Configure
cp .env.example .env
nano .env  # Edit with production values
nano backend/config/db.php  # Update credentials

# 4. Setup database
mysql -u root -p < backend/setup_db.sql

# 5. Enable Apache modules
sudo a2enmod rewrite headers expires deflate
sudo systemctl restart apache2

# 6. Test
curl http://localhost/AICTE-VG/
```

### For Windows Server (XAMPP):
1. Extract ZIP to `C:\xampp\htdocs\`
2. Rename folder to remove spaces: `AICTE-VG`
3. Update `backend/config/db.php`
4. Create `.env` from `.env.example`
5. Import `backend/setup_db.sql` via phpMyAdmin
6. Restart Apache
7. Access: `http://localhost/AICTE-VG/`

---

## 📊 Post-Deployment Verification

### Test Checklist:
- [ ] Homepage loads without errors
- [ ] Admin login works
- [ ] Student login works
- [ ] Can create new event
- [ ] Can register for event
- [ ] Can mark attendance
- [ ] Can generate certificates
- [ ] Can generate PDF reports
- [ ] All API endpoints respond
- [ ] File uploads work
- [ ] No errors in browser console
- [ ] No errors in `backend/logs/app_errors.log`

---

## 🐛 Troubleshooting

### Issue: 404 on all routes
**Solution**: Enable mod_rewrite
```bash
sudo a2enmod rewrite
sudo systemctl restart apache2
```

### Issue: Database connection failed
**Solution**: Check credentials in `backend/config/db.php`

### Issue: Assets not loading
**Solution**: Check file permissions and paths

### Issue: CORS errors
**Solution**: Update allowed origins in `backend/config/security.php`

---

## 📞 Support

- **Documentation**: See README.md
- **Quick Start**: See QUICKSTART.md
- **Deployment Guide**: See PRODUCTION_DEPLOYMENT.md
- **Checklist**: See PRODUCTION_CHECKLIST.md

---

## ✅ Production Ready Status

- ✅ Code optimized and minified
- ✅ Security hardened
- ✅ Error handling configured
- ✅ Logging enabled
- ✅ Documentation complete
- ✅ Build tested and verified

**Your project is ready for production deployment!** 🎉

---

**Last Updated**: February 13, 2026  
**Version**: 1.0.0  
**Build Status**: SUCCESS ✅
