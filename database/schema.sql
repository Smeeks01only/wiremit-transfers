-- TABLE: customers

CREATE TABLE customers (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    first_name VARCHAR(100) NOT NULL,

    last_name VARCHAR(100) NOT NULL,

    email VARCHAR(255) NOT NULL UNIQUE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- TABLE: recipients
-- Each recipient belongs to one customer


CREATE TABLE recipients (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    customer_id BIGINT NOT NULL,

    first_name VARCHAR(100) NOT NULL,

    last_name VARCHAR(100) NOT NULL,

    account_number VARCHAR(50) NOT NULL,

    bank_name VARCHAR(150) NOT NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_recipient_customer
        FOREIGN KEY (customer_id)
        REFERENCES customers(id)
        ON DELETE RESTRICT,

    CONSTRAINT unique_recipient_account
        UNIQUE (customer_id, account_number)
);

-- TABLE: transfers

CREATE TABLE transfers (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    customer_id BIGINT NOT NULL,

    recipient_id BIGINT NOT NULL,

    amount NUMERIC(12, 2) NOT NULL,

    fee NUMERIC(12, 2) NOT NULL,

    total NUMERIC(12, 2) NOT NULL,

    status VARCHAR(20) NOT NULL DEFAULT 'PENDING',

    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    -- Transfer amount must be between $10 and $1000
    CONSTRAINT chk_transfer_amount
        CHECK (amount >= 10.00 AND amount <= 1000.00),

    -- Fee must not be negative
    CONSTRAINT chk_transfer_fee
        CHECK (fee >= 0.00),

    -- Total must equal amount plus fee
    CONSTRAINT chk_transfer_total
        CHECK (total = amount + fee),

    -- Allowed transfer statuses
    CONSTRAINT chk_transfer_status
        CHECK (
            status IN (
                'PENDING',
                'PAID',
                'FAILED',
                'CANCELLED'
            )
        ),

    -- Customer must exist
    CONSTRAINT fk_transfer_customer
        FOREIGN KEY (customer_id)
        REFERENCES customers(id)
        ON DELETE RESTRICT,

    -- Recipient must exist
    CONSTRAINT fk_transfer_recipient
        FOREIGN KEY (recipient_id)
        REFERENCES recipients(id)
        ON DELETE RESTRICT
);

-- INDEXES

CREATE INDEX idx_transfers_customer_id
    ON transfers(customer_id);

CREATE INDEX idx_transfers_recipient_id
    ON transfers(recipient_id);

CREATE INDEX idx_transfers_status_created_at
    ON transfers(status, created_at);
