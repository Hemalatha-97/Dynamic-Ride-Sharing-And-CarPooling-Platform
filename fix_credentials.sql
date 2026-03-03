use ridedb_main;

-- 1. Define the password hash for 'Saha@93470'
SET @hashed_pass = '$2a$10$u.fgIb/AsB8661v0hSC7g.wzcbxspksHpJECukAdnJ00j8DW4iFfK';

-- 2. Update existing accounts (add pushpagolla1@gmail.com)
UPDATE login_credentials SET password_hash = @hashed_pass, is_first_login = 0 WHERE email IN ('pullemhemalatha@gmail.com', 'pushpagolla1@gmail.com', 'pullemsahasthra@gmail.com');

-- 3. Handle missing emails (Add if missing)
INSERT IGNORE INTO login_credentials (email, password_hash, role_id, is_first_login) 
SELECT 'pullemhemalatha@gmail.com', @hashed_pass, 2, 0
WHERE NOT EXISTS (SELECT 1 FROM login_credentials WHERE email = 'pullemhemalatha@gmail.com');

INSERT IGNORE INTO login_credentials (email, password_hash, role_id, is_first_login) 
SELECT 'pushpagolla1@gmail.com', @hashed_pass, 2, 0
WHERE NOT EXISTS (SELECT 1 FROM login_credentials WHERE email = 'pushpagolla1@gmail.com');

INSERT IGNORE INTO login_credentials (email, password_hash, role_id, is_first_login) 
SELECT 'pullemsahasthra@gmail.com', @hashed_pass, 3, 0
WHERE NOT EXISTS (SELECT 1 FROM login_credentials WHERE email = 'pullemsahasthra@gmail.com');

-- 4. Ensure admin entry for pullemsahasthra@gmail.com (if needed)
INSERT IGNORE INTO admins (id, department, employee_id, full_name)
SELECT id, 'IT', 'ADMIN001', 'Sahasthra Pullem'
FROM login_credentials WHERE email = 'pullemsahasthra@gmail.com';

-- 5. Approve statuses in related tables
UPDATE users SET status = 'APPROVED' 
WHERE id IN (SELECT id FROM login_credentials WHERE email IN ('pullemhemalatha@gmail.com', 'pushpagolla1@gmail.com', 'pullemsahasthra@gmail.com'));

UPDATE driver_profiles SET status = 'APPROVED' 
WHERE credential_id IN (SELECT id FROM login_credentials WHERE email = 'pushpagolla1@gmail.com');

UPDATE drivers SET status = 'APPROVED' 
WHERE id IN (SELECT id FROM login_credentials WHERE email = 'pushpagolla1@gmail.com');
