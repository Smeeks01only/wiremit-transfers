-- Sample Data

-- CUSTOMERS

INSERT INTO customers (first_name, last_name, email)
VALUES
('Tinashe', 'Dzikiti', 'tinashe@example.com'),
('Rudo', 'Moyo', 'rudo@example.com'),
('Tendai', 'Ndlovu', 'tendai@example.com');

-- RECIPIENTS

INSERT INTO recipients (
    customer_id,
    first_name,
    last_name,
    account_number,
    bank_name
)
VALUES
(1, 'Brian', 'Moyo', '100001', 'CBZ Bank'),
(1, 'Sarah', 'Dube', '100002', 'Stanbic Bank'),
(2, 'Peter', 'Ncube', '200001', 'FBC Bank'),
(3, 'Grace', 'Sibanda', '300001', 'ZB Bank');

-- TRANSFERS

INSERT INTO transfers (
    customer_id,
    recipient_id,
    amount,
    fee,
    total,
    status,
    created_at
)
VALUES
-- Customer 1
(1, 1, 100.00, 3.00, 103.00, 'PENDING',
 '2026-12-09 08:00:00+02'),

(1, 2, 50.00, 2.00, 52.00, 'PAID',
 '2026-12-08 14:30:00+02'),

(1, 1, 200.00, 6.00, 206.00, 'FAILED',
 '2026-11-20 10:00:00+02'),

(1, 2, 10.00, 2.00, 12.00, 'CANCELLED',
 '2026-11-15 09:00:00+02'),

-- Customer 2
(2, 3, 500.00, 15.00, 515.00, 'PENDING',
 '2026-12-09 07:30:00+02'),

(2, 3, 80.00, 2.40, 82.40, 'PAID',
 '2026-12-05 12:00:00+02'),

(2, 3, 30.00, 2.00, 32.00, 'FAILED',
 '2026-10-25 16:00:00+02'),

-- Customer 3
(3, 4, 1000.00, 30.00, 1030.00, 'PAID',
 '2026-12-01 11:00:00+02'),

(3, 4, 66.67, 2.00, 68.67, 'PENDING',
 '2026-12-09 06:00:00+02'),

(3, 4, 150.00, 4.50, 154.50, 'CANCELLED',
 '2026-09-10 13:00:00+02');
