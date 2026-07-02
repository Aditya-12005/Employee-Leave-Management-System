-- ============================================================
--  Employee Leave Management System — Seed Data
--  Run AFTER schema.sql
-- ============================================================

USE leave_management_db;

-- ============================================================
--  EMPLOYEES
--
--  WHY HASHED PASSWORDS?
--  Spring Security uses BCryptPasswordEncoder to verify logins.
--  It NEVER stores or compares plain text passwords.
--  At login: BCrypt.matches("plainPassword", storedHash) → true/false
--  Storing plain text passwords is a critical security vulnerability.
--
--  Plain text password for ALL users below = "password123"
--  BCrypt hash (strength 10) verified via Spring's BCryptPasswordEncoder
-- ============================================================
INSERT INTO employees (name, email, password, department, role) VALUES
(
    'Sarah Mitchell',
    'manager@company.com',
    '$2a$10$cX5QJpnrxf2/r4EwtKF3qe0fxCe0mNEoVJirGY0K8sQjdIykZLOQO',
    'Human Resources',
    'MANAGER'
),
(
    'Bob Johnson',
    'bob@company.com',
    '$2a$10$cX5QJpnrxf2/r4EwtKF3qe0fxCe0mNEoVJirGY0K8sQjdIykZLOQO',
    'Engineering',
    'EMPLOYEE'
),
(
    'Carol Williams',
    'carol@company.com',
    '$2a$10$cX5QJpnrxf2/r4EwtKF3qe0fxCe0mNEoVJirGY0K8sQjdIykZLOQO',
    'Marketing',
    'EMPLOYEE'
),
(
    'David Lee',
    'david@company.com',
    '$2a$10$cX5QJpnrxf2/r4EwtKF3qe0fxCe0mNEoVJirGY0K8sQjdIykZLOQO',
    'Finance',
    'EMPLOYEE'
);

-- ============================================================
--  SAMPLE LEAVE REQUESTS
-- ============================================================
INSERT INTO leaves
    (employee_id, leave_type, start_date, end_date, reason, status, manager_comments)
VALUES
-- Bob's leaves
(2, 'SICK',   '2025-06-10', '2025-06-11', 'Fever and flu symptoms.',           'APPROVED', 'Get well soon.'),
(2, 'CASUAL', '2025-07-01', '2025-07-02', 'Personal family engagement.',       'PENDING',  NULL),
(2, 'EARNED', '2025-08-15', '2025-08-20', 'Annual family vacation trip.',      'REJECTED', 'Too many team members on leave that week.'),

-- Carol's leaves
(3, 'CASUAL', '2025-06-20', '2025-06-20', 'Home repair work scheduled.',       'APPROVED', 'Approved.'),
(3, 'SICK',   '2025-07-05', '2025-07-06', 'Doctor appointment and recovery.', 'PENDING',  NULL),

-- David's leaves
(4, 'EARNED', '2025-09-01', '2025-09-05', 'International travel — pre-booked.', 'PENDING', NULL);
