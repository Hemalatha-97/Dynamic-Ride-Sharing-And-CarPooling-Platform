-- Create tables and seed minimal data
USE ridedb_main;

-- Users table
CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING'
);

-- Login credentials table
CREATE TABLE login_credentials (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role_id INT NOT NULL,
    is_first_login TINYINT(1) NOT NULL DEFAULT 1
);

-- Admins table
CREATE TABLE admins (
    id BIGINT PRIMARY KEY,
    department VARCHAR(50),
    employee_id VARCHAR(50),
    full_name VARCHAR(255)
);

-- Driver profiles table
CREATE TABLE driver_profiles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    credential_id BIGINT,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    FOREIGN KEY (credential_id) REFERENCES login_credentials(id)
);

-- Drivers table
CREATE TABLE drivers (
    id BIGINT PRIMARY KEY,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING'
);

-- Seed data
INSERT INTO login_credentials (email, password_hash, role_id, is_first_login) VALUES
    ('admin@example.com', '$2a$10$u.fgIb/AsB8661v0hSC7g.wzcbxspksHpJECukAdnJ00j8DW4iFfK', 1, 0),
    ('pullemhemalatha@gmail.com', '$2a$10$u.fgIb/AsB8661v0hSC7g.wzcbxspksHpJECukAdnJ00j8DW4iFfK', 2, 0),
    ('pushpagolla1@gmail.com', '$2a$10$u.fgIb/AsB8661v0hSC7g.wzcbxspksHpJECukAdnJ00j8DW4iFfK', 2, 0),
    ('pullemsahasthra@gmail.com', '$2a$10$u.fgIb/AsB8661v0hSC7g.wzcbxspksHpJECukAdnJ00j8DW4iFfK', 3, 0);

-- Link driver profile for pushpagolla1
INSERT INTO driver_profiles (credential_id, status) SELECT id, 'APPROVED' FROM login_credentials WHERE email = 'pushpagolla1@gmail.com';
INSERT INTO drivers (id, status) SELECT id, 'APPROVED' FROM login_credentials WHERE email = 'pushpagolla1@gmail.com';
