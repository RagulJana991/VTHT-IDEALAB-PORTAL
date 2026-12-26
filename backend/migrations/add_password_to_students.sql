-- Add password_hash column to studentsil table
-- This migration adds password authentication to the student login system

ALTER TABLE studentsil 
ADD COLUMN password_hash VARCHAR(255) DEFAULT NULL AFTER mobile_number,
ADD COLUMN password_updated_at DATETIME DEFAULT NULL AFTER password_hash,
ADD COLUMN is_first_login TINYINT(1) DEFAULT 1 AFTER password_updated_at;

-- Add index for faster password lookups
CREATE INDEX idx_vh_password ON studentsil(vh_number, password_hash);

-- Note: Students will use their VH number as default password on first login
-- After first login, they will be prompted to set a new password
