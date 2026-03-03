-- Use the correct database
use ridedb_main;

-- 1. Define the password hash for 'Saha@93470'
-- This hash corresponds to 'Saha@93470' using BCrypt
SET @hashed_pass = '$2a$10$u.fgIb/AsB8661v0hSC7g.wzcbxspksHpJECukAdnJ00j8DW4iFfK';

-- 2. Clean up any existing duplicate or wrong entries if necessary
-- (Optional, but let's just make sure the three main accounts are correct)

-- ADMIN: pullemhemalatha@gmail.com
INSERT IGNORE INTO login_credentials (email, password_hash, role_id, is_first_login) VALUES ('pullemhemalatha@gmail.com', @hashed_pass, 3, 0);
UPDATE login_credentials SET password_hash = @hashed_pass, role_id = 3, is_first_login = 0 WHERE email = 'pullemhemalatha@gmail.com';

-- DRIVER: pushpagolla1@gmail.com
INSERT IGNORE INTO login_credentials (email, password_hash, role_id, is_first_login) VALUES ('pushpagolla1@gmail.com', @hashed_pass, 2, 0);
UPDATE login_credentials SET password_hash = @hashed_pass, role_id = 2, is_first_login = 0 WHERE email = 'pushpagolla1@gmail.com';

-- USER: pullemsahasthra@gmail.com
INSERT IGNORE INTO login_credentials (email, password_hash, role_id, is_first_login) VALUES ('pullemsahasthra@gmail.com', @hashed_pass, 1, 0);
UPDATE login_credentials SET password_hash = @hashed_pass, role_id = 1, is_first_login = 0 WHERE email = 'pullemsahasthra@gmail.com';

-- Also add generic ones for ease of testing
INSERT IGNORE INTO login_credentials (email, password_hash, role_id, is_first_login) VALUES ('user@example.com', @hashed_pass, 1, 0);
UPDATE login_credentials SET password_hash = @hashed_pass, role_id = 1, is_first_login = 0 WHERE email = 'user@example.com';

INSERT IGNORE INTO login_credentials (email, password_hash, role_id, is_first_login) VALUES ('driver@example.com', @hashed_pass, 2, 0);
UPDATE login_credentials SET password_hash = @hashed_pass, role_id = 2, is_first_login = 0 WHERE email = 'driver@example.com';

-- 3. Ensure profiles exist and are APPROVED
-- Admin Profile
INSERT IGNORE INTO admins (id, department, employee_id, full_name)
SELECT id, 'Management', 'ADM-001', 'Hemalatha Pullem'
FROM login_credentials WHERE email = 'pullemhemalatha@gmail.com';

-- Driver Profile
INSERT IGNORE INTO driver_profiles (credential_id, first_name, last_name, status, phone, license_number, vehicle_details)
SELECT id, 'Pushpa', 'Golla', 'APPROVED', '9999988888', 'ABC12345', 'Toyota Camry'
FROM login_credentials WHERE email = 'pushpagolla1@gmail.com';
UPDATE driver_profiles SET status = 'APPROVED' WHERE credential_id IN (SELECT id FROM login_credentials WHERE email = 'pushpagolla1@gmail.com');

-- User Profile
INSERT IGNORE INTO users (id, first_name, last_name, status, phone)
SELECT id, 'Sahasthra', 'Pullem', 'APPROVED', '7777766666'
FROM login_credentials WHERE email = 'pullemsahasthra@gmail.com';
UPDATE users SET status = 'APPROVED' WHERE id IN (SELECT id FROM login_credentials WHERE email = 'pullemsahasthra@gmail.com');

-- Generic User/Driver Profiles
INSERT IGNORE INTO users (id, first_name, last_name, status, phone)
SELECT id, 'Generic', 'User', 'APPROVED', '1234567890'
FROM login_credentials WHERE email = 'user@example.com';
UPDATE users SET status = 'APPROVED' WHERE id IN (SELECT id FROM login_credentials WHERE email = 'user@example.com');

INSERT IGNORE INTO driver_profiles (credential_id, first_name, last_name, status, phone, license_number, vehicle_details)
SELECT id, 'Generic', 'Driver', 'APPROVED', '0987654321', 'GENERIC-LIC', 'Generic Car'
FROM login_credentials WHERE email = 'driver@example.com';
UPDATE driver_profiles SET status = 'APPROVED' WHERE credential_id IN (SELECT id FROM login_credentials WHERE email = 'driver@example.com');

-- Also ensure statuses in 'users' table are correct (sometimes used for both)
UPDATE users SET status = 'APPROVED' WHERE id IN (SELECT id FROM login_credentials WHERE email IN ('pullemhemalatha@gmail.com', 'user@example.com'));
