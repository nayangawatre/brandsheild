-- ===================================================
-- Phase 8: Add OTP verification fields to users table
-- ===================================================

ALTER TABLE users ADD COLUMN IF NOT EXISTS otp_code VARCHAR(10);
ALTER TABLE users ADD COLUMN IF NOT EXISTS otp_expires_at TIMESTAMP;
ALTER TABLE users ADD COLUMN IF NOT EXISTS email_verified BOOLEAN NOT NULL DEFAULT true;

-- Ensure existing registered users remain verified
UPDATE users SET email_verified = true WHERE email_verified IS NULL;
