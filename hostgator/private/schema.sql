CREATE TABLE IF NOT EXISTS patient_forms (
    id CHAR(36) PRIMARY KEY,
    created_at DATETIME NOT NULL,
    payload LONGTEXT NOT NULL,
    pdf_pending MEDIUMTEXT NULL,
    email_status VARCHAR(16) NOT NULL DEFAULT 'pending',
    INDEX forms_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS rate_limits (
    bucket CHAR(64) PRIMARY KEY,
    attempts INT NOT NULL DEFAULT 1,
    expires_at BIGINT NOT NULL,
    INDEX rate_expiry (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
