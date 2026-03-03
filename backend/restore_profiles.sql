USE ride_sharing_db;

-- 1. Restore User profile for pullemhemalatha@gmail.com (credential_id = 1)
INSERT IGNORE INTO users (id, first_name, last_name, phone, status)
VALUES (1, 'Hemalatha', 'Pullem', '9876543210', 'APPROVED')
ON DUPLICATE KEY UPDATE status = 'APPROVED';

-- 2. Restore Driver profile for pullemhemalatha@gmail.com (credential_id = 1)
-- Check if it should be a driver too (role_id 3 is ADMIN, often has both)
INSERT IGNORE INTO driver_profiles (credential_id, first_name, last_name, phone, status)
VALUES (1, 'Hemalatha', 'Pullem', '9876543210', 'APPROVED')
ON DUPLICATE KEY UPDATE status = 'APPROVED';

-- 3. Restore User profile for test.passenger@example.com (if it was deleted)
-- Find its ID first
INSERT IGNORE INTO users (id, first_name, last_name, phone, status)
SELECT id, 'Test', 'Passenger', '1234567890', 'APPROVED' FROM login_credentials WHERE email = 'test.passenger@example.com'
ON DUPLICATE KEY UPDATE status = 'APPROVED';

-- 4. Restore Driver profile for test.driver@example.com
INSERT IGNORE INTO driver_profiles (credential_id, first_name, last_name, phone, status)
SELECT id, 'Test', 'Driver', '0987654321', 'APPROVED' FROM login_credentials WHERE email = 'test.driver@example.com'
ON DUPLICATE KEY UPDATE status = 'APPROVED';
