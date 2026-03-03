USE ride_sharing_db;

-- 1. Ensure Roles are correct
INSERT IGNORE INTO roles (id, name) VALUES (1, 'ROLE_USER');
INSERT IGNORE INTO roles (id, name) VALUES (2, 'ROLE_DRIVER');
INSERT IGNORE INTO roles (id, name) VALUES (3, 'ROLE_ADMIN');

-- 2. Restore pullemhemalatha@gmail.com (as Admin)
-- Using exact hash from snapshot: $2a$10$u.fgIb/AsB8661v0hSC7g.wzcbxspksHpJECukAdnJ00j8DW4iFfK
INSERT INTO login_credentials (email, password_hash, role_id, is_first_login) 
VALUES ('pullemhemalatha@gmail.com', '$2a$10$u.fgIb/AsB8661v0hSC7g.wzcbxspksHpJECukAdnJ00j8DW4iFfK', 3, 0)
ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash), role_id = 3;

-- 3. Restore test.passenger@example.com
INSERT IGNORE INTO login_credentials (email, password_hash, role_id, is_first_login)
VALUES ('test.passenger@example.com', '$2a$10$x09r5FR29skpTjVPIHKRYOWbk9s0xkwAxaar1WyZGKcZ9JvBR/GJW', 1, 0);

-- 4. Restore test.driver@example.com
INSERT IGNORE INTO login_credentials (email, password_hash, role_id, is_first_login)
VALUES ('test.driver@example.com', '$2a$10$x09r5FR29skpTjVPIHKRYOWbk9s0xkwAxaar1WyZGKcZ9JvBR/GJW', 2, 0);

-- 5. Fix admin@example.com role
UPDATE login_credentials SET role_id = 3 WHERE email = 'admin@example.com';
