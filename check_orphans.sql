-- 1. Find Orphan LoginCredentials (No matching User or Driver)
-- These are emails that exist but cannot login because they have no profile.
SELECT lc.id, lc.email, r.name as role
FROM login_credentials lc
LEFT JOIN users u ON lc.id = u.id
LEFT JOIN drivers d ON lc.id = d.id
JOIN roles r ON lc.role_id = r.id
WHERE u.id IS NULL AND d.id IS NULL;

-- 2. Find Orphan Users (No matching LoginCredential)
-- These imply broken Foreign Keys (should be impossible with correct constraints)
SELECT u.id, u.first_name, u.status
FROM users u
LEFT JOIN login_credentials lc ON u.id = lc.id
WHERE lc.id IS NULL;

-- 3. Find Orphan Drivers (No matching LoginCredential)
SELECT d.id, d.first_name, d.status
FROM drivers d
LEFT JOIN login_credentials lc ON d.id = lc.id
WHERE lc.id IS NULL;

-- 4. Check for Mismatched Roles
-- User profile exists but Role says DRIVER, or vice versa
SELECT lc.id, lc.email, r.name as role, 'Has User Profile' as issue
FROM login_credentials lc
JOIN roles r ON lc.role_id = r.id
JOIN users u ON lc.id = u.id
WHERE r.name != 'ROLE_USER';

SELECT lc.id, lc.email, r.name as role, 'Has Driver Profile' as issue
FROM login_credentials lc
JOIN roles r ON lc.role_id = r.id
JOIN drivers d ON lc.id = d.id
WHERE r.name != 'ROLE_DRIVER';
