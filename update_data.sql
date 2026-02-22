-- Update Admin Email (if needed)
UPDATE login_credentials 
SET email = 'new_admin_email@gmail.com' 
WHERE email = 'pullemhemalatha@gmail.com';

-- Update Driver Status to APPROVED
UPDATE drivers d
JOIN login_credentials lc ON d.id = lc.id
SET d.status = 'APPROVED'
WHERE lc.email = 'test.driver@example.com';

-- Update User Status to APPROVED
UPDATE users u
JOIN login_credentials lc ON u.id = lc.id
SET u.status = 'APPROVED'
WHERE lc.email = 'test.passenger@example.com';

-- Update Driver details
UPDATE drivers d
JOIN login_credentials lc ON d.id = lc.id
SET d.first_name = 'UpdatedName', d.phone = '9876543210'
WHERE lc.email = 'test.driver@example.com';
