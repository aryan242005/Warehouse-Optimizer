-- Seed sample warehouse packages (idempotent — PostgreSQL compatible)
INSERT INTO packages (id, name, weight, profit, priority, category, created_at) VALUES
(1,  'Industrial Monitor',      12.5,  850.00,  'HIGH',     'Electronics',   NOW()),
(2,  'Laptop Bundle x5',         8.0, 1200.00,  'CRITICAL', 'Electronics',   NOW()),
(3,  'Safety Equipment Kit',    15.0,  650.00,  'HIGH',     'Safety',        NOW()),
(4,  'Ergonomic Office Chair',  25.0,  450.00,  'MEDIUM',   'Furniture',     NOW()),
(5,  'Server Components Box',   30.0, 2500.00,  'CRITICAL', 'Electronics',   NOW()),
(6,  'Fragile Glassware Set',    5.0,  380.00,  'HIGH',     'Fragile',       NOW()),
(7,  'Power Tools Box',         22.0,  920.00,  'MEDIUM',   'Tools',         NOW()),
(8,  'Medical Supplies Pack',   10.0, 1800.00,  'CRITICAL', 'Medical',       NOW()),
(9,  'Textile Rolls Bundle',    40.0,  600.00,  'LOW',      'Textiles',      NOW()),
(10, 'Chemical Containers',     18.0,  750.00,  'HIGH',     'Chemicals',     NOW()),
(11, 'Auto Parts Assortment',   35.0, 1100.00,  'MEDIUM',   'Automotive',    NOW()),
(12, 'Food Packages Pallet',    20.0,  400.00,  'MEDIUM',   'Food',          NOW()),
(13, 'Precision Instruments',    7.0, 3200.00,  'CRITICAL', 'Electronics',   NOW()),
(14, 'Construction Materials',  50.0,  300.00,  'LOW',      'Construction',  NOW()),
(15, 'Pharmaceutical Drugs',     4.0, 2800.00,  'CRITICAL', 'Medical',       NOW()),
(16, 'Networking Equipment',     9.5, 1650.00,  'HIGH',     'Electronics',   NOW()),
(17, 'Raw Copper Wiring',       28.0,  520.00,  'LOW',      'Electrical',    NOW()),
(18, 'Security Cameras Box',     6.5,  980.00,  'HIGH',     'Electronics',   NOW())
ON CONFLICT (id) DO NOTHING;

-- Reset the sequence so the next auto-generated ID starts after the seeded rows.
-- Without this, PostgreSQL would try to use ID=1 on the next INSERT and fail.
SELECT setval('packages_id_seq', (SELECT MAX(id) FROM packages));
