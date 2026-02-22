-- 1. View All Users with Login Credentials
SELECT 
    u.id AS user_id, 
    u.first_name, 
    u.last_name, 
    lc.email, 
    u.status AS approval_status, 
    r.name AS role
FROM users u
JOIN login_credentials lc ON u.id = lc.id
JOIN roles r ON lc.role_id = r.id;

-- 2. View All Drivers with Login Credentials
SELECT 
    d.id AS driver_id, 
    d.first_name, 
    d.last_name, 
    lc.email, 
    d.status AS approval_status, 
    r.name AS role
FROM drivers d
JOIN login_credentials lc ON d.id = lc.id
JOIN roles r ON lc.role_id = r.id;

-- 3. View Raw Login Credentials (including Password Hashes)
SELECT 
    lc.id, 
    lc.email, 
    lc.password_hash, 
    r.name AS role, 
    lc.is_first_login,
    lc.temp_password_hash,
    lc.temp_password_expiry
FROM login_credentials lc
JOIN roles r ON lc.role_id = r.id;
