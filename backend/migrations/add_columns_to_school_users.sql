-- Add columns to school_users table to align with institutional login security
-- password_updated_at: timestamp of last password update
-- is_first_login: flag for first-time password setup requirement
-- is_active: flag to enable or disable the account

ALTER TABLE school_users 
ADD COLUMN password_updated_at DATETIME DEFAULT NULL AFTER password,
ADD COLUMN is_first_login TINYINT(1) DEFAULT 0 AFTER password_updated_at,
ADD COLUMN is_active TINYINT(1) DEFAULT 1 AFTER is_first_login;

-- Create index for faster authentication lookups
CREATE INDEX idx_school_aicte_password ON school_users(aicte_id, password);
