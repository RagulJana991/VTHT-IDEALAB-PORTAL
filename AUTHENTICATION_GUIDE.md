# Student Authentication System - Implementation Guide

## Overview
This document describes the complete student authentication system with password-based login, first-time password setup, and forgot password functionality.

## Database Changes

### SQL Migration
Run the following SQL migration to add password authentication to the students table:

```sql
-- File: backend/migrations/add_password_to_students.sql

ALTER TABLE studentsil 
ADD COLUMN password_hash VARCHAR(255) DEFAULT NULL AFTER mobile_number,
ADD COLUMN password_updated_at DATETIME DEFAULT NULL AFTER password_hash,
ADD COLUMN is_first_login TINYINT(1) DEFAULT 1 AFTER password_updated_at;

CREATE INDEX idx_vh_password ON studentsil(vh_number, password_hash);
```

**To apply the migration:**
1. Open phpMyAdmin or MySQL command line
2. Select your database
3. Run the SQL commands above

## Authentication Flow

### 1. First-Time Login
- **Default Password**: Students use their VH number as the password
- **Example**: If VH number is `VH12345`, the password is also `VH12345`
- **After Login**: System detects `is_first_login = 1` and shows password setup modal
- **Password Setup**: Student must create a new password (minimum 6 characters)
- **Password Storage**: New password is hashed using PHP's `password_hash()` function
- **Flag Update**: `is_first_login` is set to `0` after password is created

### 2. Regular Login
- **Credentials**: VH number + custom password
- **Verification**: Password is verified against stored hash using `password_verify()`
- **Success**: Student is logged into the dashboard

### 3. Forgot Password
- **Verification**: Student provides VH number + registered email
- **Reset**: Password is reset to VH number (default password)
- **Flag Update**: `is_first_login` is set back to `1`
- **Next Login**: Student can login with VH number and will be prompted to set new password

## API Endpoints

### 1. Verify Student (Login)
**File**: `backend/api/auth/verify_student.php`

**Request**:
```json
POST /api/auth/verify_student.php
{
  "vh_number": "VH12345",
  "password": "student_password"
}
```

**Response (Success)**:
```json
{
  "status": "success",
  "message": "Student verified successfully",
  "data": {
    "student_id": 123,
    "name": "John Doe",
    "email": "john@example.com",
    "vh_number": "VH12345",
    "department_id": 1,
    "academic_year_id": 2,
    "semester": 3,
    "mobile_number": "1234567890",
    "is_first_login": true
  }
}
```

### 2. Set Password (First-time Setup)
**File**: `backend/api/auth/set_password.php`

**Request**:
```json
POST /api/auth/set_password.php
{
  "student_id": 123,
  "new_password": "mynewpassword",
  "confirm_password": "mynewpassword"
}
```

**Response (Success)**:
```json
{
  "status": "success",
  "message": "Password set successfully"
}
```

### 3. Reset Password (Forgot Password)
**File**: `backend/api/auth/reset_password.php`

**Request**:
```json
POST /api/auth/reset_password.php
{
  "vh_number": "VH12345",
  "email": "john@example.com"
}
```

**Response (Success)**:
```json
{
  "status": "success",
  "message": "Password has been reset. You can now login using your VH number as the password.",
  "data": {
    "vh_number": "VH12345"
  }
}
```

## Frontend Components

### Login.jsx Updates
1. **State Management**: Added states for password setup and forgot password modals
2. **Login Handler**: Checks `is_first_login` flag and shows appropriate modal
3. **Password Setup Handler**: Validates and sets new password
4. **Forgot Password Handler**: Resets password to VH number
5. **UI Elements**: 
   - "Forgot Password?" link in login modal
   - Password setup modal for first-time users
   - Forgot password modal with VH number + email verification

## Security Features

1. **Password Hashing**: All passwords are hashed using PHP's `PASSWORD_DEFAULT` algorithm
2. **Password Validation**: Minimum 6 characters required
3. **Confirmation**: Password must be entered twice during setup
4. **Email Verification**: Forgot password requires both VH number and email match
5. **Active Status Check**: Only active students can login

## Testing the System

### Test First-Time Login:
1. Ensure a student record exists with `password_hash = NULL` and `is_first_login = 1`
2. Login with VH number as both username and password
3. Verify password setup modal appears
4. Create a new password
5. Verify you can login with the new password

### Test Forgot Password:
1. Click "Forgot Password?" on login modal
2. Enter VH number and registered email
3. Verify success message
4. Login with VH number as password
5. Set a new password

## Troubleshooting

### Issue: "Invalid password" on first login
- **Solution**: Ensure `password_hash` is NULL in database for that student

### Issue: Password setup modal doesn't appear
- **Solution**: Check that `is_first_login` is set to 1 in database

### Issue: Forgot password not working
- **Solution**: Verify VH number and email match exactly in database

## Future Enhancements

1. **Email Notifications**: Send email when password is reset
2. **Password Strength Meter**: Visual indicator of password strength
3. **Password History**: Prevent reuse of recent passwords
4. **Account Lockout**: Lock account after multiple failed attempts
5. **Two-Factor Authentication**: Add 2FA for enhanced security

## Files Modified/Created

### Backend:
- `backend/migrations/add_password_to_students.sql` (NEW)
- `backend/api/auth/verify_student.php` (MODIFIED)
- `backend/api/auth/set_password.php` (NEW)
- `backend/api/auth/reset_password.php` (NEW)

### Frontend:
- `frontend/src/pages/Login.jsx` (MODIFIED)

## Support

For issues or questions, contact the development team.
