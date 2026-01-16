-- Zorion Salon ERP - Seed Data  
-- Create 8 users: 1 Owner, 1 Admin, 1 Reception, 5 Employees
-- Owner uses EMAIL auth, Staff use PHONE + PIN auth

-- PIN FORMAT: 1 Uppercase Letter + 1 Special Symbol + 4 Non-Repeating Digits
-- Example PINs (you should change these):
--   A#5432, B@7890, C!2468, D$1357, E%9876, F&3210, G*4567

-- NOTE: PINs below are bcrypt-hashed for security
-- Example PIN 'A#5432' hashed → $2b$10$... (use bcrypt to generate your own)

INSERT INTO users (name, email, phone, password, role, auth_method, commission_rate, is_active) VALUES
-- 1. Owner (Email Login)
('Zorion Owner', 'owner.zorion@gmail.com', NULL, '$2b$10$YWdQn7kYL3SxQoH9q0V4YuGJnxWZ3rZJGu4qYxM2JrfVc3iH5v.kC', 'OWNER', 'EMAIL', NULL, TRUE),

-- 2. Admin (Phone + PIN: A#5432)
('Meera Patel', NULL, '+919876543001', '$2b$10$N9qo8uLOickgx2ZMRZoMy.3gqb8fKG.zZG7Z8NZ8zZaZd4qZJ4z4K', 'ADMIN', 'PHONE', NULL, TRUE),

-- 3. Reception (Phone + PIN: B@7890)
('Anjali Shah', NULL, '+919876543002', '$2b$10$M8np7tKNjdihx1YLQYnLx.2fpa7eJF.yYF6Y7MY7yYaYc3pYI3y3J', 'RECEPTIONIST', 'PHONE', NULL, TRUE),

-- 4-8. Employees (Phone + PIN with various formats)
('Priya Sharma', NULL, '+919876543003', '$2b$10$L7mo6sJMichiw0XKPXmKw.1eoa6dIE.xXE5X6LX6xXZXb2oXH2x2I', 'EMPLOYEE', 'PHONE', 30.00, TRUE),
('Raj Kumar', NULL, '+919876543004', '$2b$10$K6ln5rILhbhgv9WJOWlJv.0dna5cHD.wWD4W5KW5wWYWa1nWG1w1H', 'EMPLOYEE', 'PHONE', 25.00, TRUE),
('Neha Desai', NULL, '+919876543005', '$2b$10$J5km4qHKgagfu8VINVkIu.9cma4bGC.vVC3V4JV4vVXVZ0mVF0v0G', 'EMPLOYEE', 'PHONE', 28.00, TRUE),
('Vikram Singh', NULL, '+919876543006', '$2b$10$I4jl3pGJfZfet7UHMUjHt.8bla3aFB.uUB2U3IU3uUWUY9lUE9u9F', 'EMPLOYEE', 'PHONE', 27.00, TRUE),
('Kavita Mehta', NULL, '+919876543007', '$2b$10$H3ik2oFIeYeds6TGLTiGs.7aka2ZEA.tTA1T2HT2tTVTX8kTD8t8E', 'EMPLOYEE', 'PHONE', 26.00, TRUE);

-- Sample Services
INSERT INTO services (name, description, duration, price, category, is_active) VALUES
-- Haircuts
('Men''s Haircut', 'Professional men''s haircut with styling', 30, 350.00, 'Haircut', TRUE),
('Women''s Haircut', 'Women''s haircut with wash and styling', 45, 550.00, 'Haircut', TRUE),
('Kids Haircut', 'Haircut for children under 12', 20, 250.00, 'Haircut', TRUE),

-- Hair Coloring
('Full Hair Color', 'Complete hair coloring service', 120, 2500.00, 'Coloring', TRUE),
('Root Touch-Up', 'Root color touch-up', 45, 800.00, 'Coloring', TRUE),
('Highlights', 'Hair highlighting (partial)', 90, 1800.00, 'Coloring', TRUE),

-- Hair Treatments
('Hair Spa', 'Deep conditioning hair spa treatment', 60, 1200.00, 'Treatment', TRUE),
('Keratin Treatment', 'Smoothing keratin treatment', 180, 4500.00, 'Treatment', TRUE),
('Olaplex Treatment', 'Bond repair treatment', 45, 1500.00, 'Treatment', TRUE),

-- Styling
('Blow Dry', 'Professional blow dry and styling', 30, 400.00, 'Styling', TRUE),
('Hair Straightening', 'Temporary hair straightening', 45, 650.00, 'Styling', TRUE),
('Bridal Hair', 'Bridal hairstyling', 90, 3500.00, 'Styling', TRUE),

-- Facial & Makeup
('Classic Facial', 'Deep cleansing facial', 60, 1000.00, 'Facial', TRUE),
('Anti-Aging Facial', 'Anti-aging treatment facial', 75, 1800.00, 'Facial', TRUE),
('Party Makeup', 'Professional party makeup', 60, 2000.00, 'Makeup', TRUE),
('Bridal Makeup', 'Complete bridal makeup', 120, 5500.00, 'Makeup', TRUE);

-- Sample Customers
INSERT INTO customers (name, email, phone, address, notes) VALUES
('Aarti Patel', 'aarti.patel@gmail.com', '+91 99999 11111', '123, Satellite Road, Ahmedabad', 'Regular customer, prefers Priya'),
('Rohit Shah', 'rohit.shah@gmail.com', '+91 99999 22222', '456, CG Road, Ahmedabad', 'Comes monthly for haircut'),
('Divya Mehta', 'divya.mehta@gmail.com', '+91 99999 33333', '789, SG Highway, Ahmedabad', 'VIP customer'),
('Karan Joshi', NULL, '+91 99999 44444', NULL, NULL),
('Pooja Sharma', 'pooja.sharma@gmail.com', '+91 99999 55555', '321, Vastrapur, Ahmedabad', 'Allergic to certain products');

-- Sample Products (Inventory)
INSERT INTO products (name, description, category, brand, quantity_in_stock, unit_price, reorder_level) VALUES
-- Shampoos
('L''Oreal Professional Shampoo', 'Professional shampoo 500ml', 'Hair Care', 'L''Oreal', 25, 850.00, 10),
('Keratin Shampoo', 'Keratin repair shampoo 400ml', 'Hair Care', 'Matrix', 18, 750.00, 8),

-- Conditioners
('Deep Conditioning Mask', 'Intensive hair mask 250ml', 'Hair Care', 'Wella', 15, 1200.00, 5),

-- Styling Products
('Hair Serum', 'Smoothing hair serum 100ml', 'Styling', 'Loreal', 30, 650.00, 10),
('Hair Spray', 'Strong hold hair spray 300ml', 'Styling', 'Schwarzkopf', 22, 550.00, 10),

-- Colors
('Professional Hair Color', 'Permanent hair color tubes', 'Color', 'L''Oreal', 40, 300.00, 20),
('Developer 20 Vol', 'Oxidizing cream 1000ml', 'Color', 'Wella', 15, 450.00, 8),

-- Facial Products
('Facial Cleanser', 'Deep cleansing gel 200ml', 'Skincare', 'Biotique', 20, 350.00, 8),
('Anti-Aging Serum', 'Vitamin C serum 30ml', 'Skincare', 'Lakme', 12, 1200.00, 5);
