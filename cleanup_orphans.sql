-- CRITICAL: Run this to fix "Email already exists" errors for partial registrations

START TRANSACTION;

-- 1. Delete Orphan LoginCredentials (orphans cause "Email already exists")
-- Safe to delete if they have no User or Driver profile attached.
DELETE lc FROM login_credentials lc
LEFT JOIN users u ON lc.id = u.id
LEFT JOIN driver_profiles d ON lc.id = d.credential_id
WHERE u.id IS NULL AND d.id IS NULL
  AND lc.email != 'pullemhemalatha@gmail.com'; -- Protect Admin just in case

-- 2. Delete Orphan Users (if any, though MapsId usually prevents this)
DELETE u FROM users u
LEFT JOIN login_credentials lc ON u.id = lc.id
WHERE lc.id IS NULL;

-- 3. Delete Orphan Drivers
DELETE d FROM drivers d
LEFT JOIN login_credentials lc ON d.id = lc.id
WHERE lc.id IS NULL;

COMMIT;

-- 4. (Optional) Select remaining to verify
SELECT * FROM login_credentials;
