-- ============================================================
--  Employee Leave Management System — Database Schema
--  MySQL 8.0+
-- ============================================================

CREATE DATABASE IF NOT EXISTS leave_management_db
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE leave_management_db;

-- ============================================================
--  TABLE: employees
-- ============================================================
CREATE TABLE IF NOT EXISTS employees (
    employee_id   BIGINT          NOT NULL AUTO_INCREMENT,
    name          VARCHAR(100)    NOT NULL,
    email         VARCHAR(150)    NOT NULL,
    password      VARCHAR(255)    NOT NULL,         -- BCrypt hashed
    department    VARCHAR(100)    NOT NULL,
    role          ENUM('EMPLOYEE','MANAGER')
                                  NOT NULL DEFAULT 'EMPLOYEE',
    created_at    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP
                                           ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT pk_employee      PRIMARY KEY (employee_id),
    CONSTRAINT uq_employee_email UNIQUE (email),

    INDEX idx_employee_email  (email),
    INDEX idx_employee_role   (role),
    INDEX idx_employee_dept   (department)
);

-- ============================================================
--  TABLE: leaves
-- ============================================================
CREATE TABLE IF NOT EXISTS leaves (
    leave_id          BIGINT      NOT NULL AUTO_INCREMENT,
    employee_id       BIGINT      NOT NULL,
    leave_type        ENUM(
                        'CASUAL',
                        'SICK',
                        'EARNED',
                        'UNPAID',
                        'MATERNITY',
                        'PATERNITY'
                      )           NOT NULL,
    start_date        DATE        NOT NULL,
    end_date          DATE        NOT NULL,
    reason            TEXT        NOT NULL,
    status            ENUM(
                        'PENDING',
                        'APPROVED',
                        'REJECTED',
                        'CANCELLED'
                      )           NOT NULL DEFAULT 'PENDING',
    manager_comments  TEXT,
    created_at        TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at        TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP
                                           ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT pk_leave         PRIMARY KEY (leave_id),
    CONSTRAINT fk_leave_employee
        FOREIGN KEY (employee_id)
        REFERENCES employees(employee_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,
    CONSTRAINT chk_leave_dates  CHECK (end_date >= start_date),

    INDEX idx_leave_employee_id (employee_id),
    INDEX idx_leave_status      (status),
    INDEX idx_leave_type        (leave_type),
    INDEX idx_leave_dates       (start_date, end_date)
);
