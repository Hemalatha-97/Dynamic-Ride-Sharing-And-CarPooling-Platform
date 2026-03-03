-- Use the correct database
use ride_sharing_db;

-- 1. Define the password hash for 'Saha@93470'
SET @hashed_pass = '$2a$10$u.fgIb/AsB8661v0hSC7g.wzcbxspksHpJECukAdnJ00j8DW4iFfK';

-- 2. pullemhemalatha@gmail.com -> ADMIN (role_id 3)
INSERT IGNORE INTO login_credentials (email, password_hash, role_id, is_first_login) 
VALUES ('pullemhemalatha@gmail.com', @hashed_pass, 3, 0);
UPDATE login_credentials SET role_id = 3, password_hash = @hashed_pass WHERE email = 'pullemhemalatha@gmail.com';

-- 3. pullemsahasthra@gmail.com -> USER (role_id 1)
INSERT IGNORE INTO login_credentials (email, password_hash, role_id, is_first_login) 
VALUES ('pullemsahasthra@gmail.com', @hashed_pass, 1, 0);
UPDATE login_credentials SET role_id = 1, password_hash = @hashed_pass WHERE email = 'pullemsahasthra@gmail.com';

-- 4. pushpagolla1@gmail.com -> DRIVER (role_id 2)
INSERT IGNORE INTO login_credentials (email, password_hash, role_id, is_first_login) 
VALUES ('pushpagolla1@gmail.com', @hashed_pass, 2, 0);
UPDATE login_credentials SET role_id = 2, password_hash = @hashed_pass WHERE email = 'pushpagolla1@gmail.com';

-- 5. Setup Profile Tables
-- Admin
INSERT IGNORE INTO admins (id, department, employee_id, full_name)
SELECT id, 'Management', 'ADM-001', 'Hemalatha Pullem'
FROM login_credentials WHERE email = 'pullemhemalatha@gmail.com';

-- User
INSERT IGNORE INTO users (id, first_name, last_name, status)
SELECT id, 'Sahasthra', 'Pullem', 'APPROVED'
FROM login_credentials WHERE email = 'pullemsahasthra@gmail.com';
UPDATE users SET status = 'APPROVED' WHERE id IN (SELECT id FROM login_credentials WHERE email = 'pullemsahasthra@gmail.com');

-- Driver
INSERT IGNORE INTO driver_profiles (credential_id, status)
SELECT id, 'APPROVED'
FROM login_credentials WHERE email = 'pushpagolla1@gmail.com';
UPDATE driver_profiles SET status = 'APPROVED' WHERE credential_id IN (SELECT id FROM login_credentials WHERE email = 'pushpagolla1@gmail.com');

-- Ensure all are approved
UPDATE users SET status = 'APPROVED' WHERE id IN (SELECT id FROM login_credentials WHERE email = 'pullemhemalatha@gmail.com');
