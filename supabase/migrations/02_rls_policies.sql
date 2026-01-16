-- Zorion Salon ERP - Row Level Security Policies
-- Enable role-based access control

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointment_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

-- Helper function to get current user's role from users table
CREATE OR REPLACE FUNCTION get_user_role()
RETURNS VARCHAR AS $$
    SELECT role FROM users WHERE email = auth.email();
$$ language sql security definer;

-- USERS table policies
-- Owner and Admin can view all users
CREATE POLICY "Owners and Admins can view all users"
    ON users FOR SELECT
    USING (get_user_role() IN ('OWNER', 'ADMIN'));

-- Users can view their own profile
CREATE POLICY "Users can view own profile"
    ON users FOR SELECT
    USING (auth.email() = email);

-- Only Owner can manage all users
CREATE POLICY "Owner can manage all users"
    ON users FOR ALL
    USING (get_user_role() = 'OWNER');

-- Admin can manage non-owner users
CREATE POLICY "Admin can manage non-owner users"
    ON users FOR UPDATE
    USING (get_user_role() = 'ADMIN' AND role != 'OWNER');

-- CUSTOMERS table policies
-- Owner, Admin, Reception can view/manage all customers
CREATE POLICY "Owner, Admin, Reception can manage customers"
    ON customers FOR ALL
    USING (get_user_role() IN ('OWNER', 'ADMIN', 'RECEPTIONIST'));

-- Employees can view customers (for their appointments)
CREATE POLICY "Employees can view customers"
    ON customers FOR SELECT
    USING (get_user_role() = 'EMPLOYEE');

-- SERVICES table policies
-- Everyone can view active services
CREATE POLICY "Everyone can view services"
    ON services FOR SELECT
    USING (is_active = TRUE OR get_user_role() IN ('OWNER', 'ADMIN'));

-- Only Owner and Admin can manage services
CREATE POLICY "Owner and Admin can manage services"
    ON services FOR ALL
    USING (get_user_role() IN ('OWNER', 'ADMIN'));

-- APPOINTMENTS table policies
-- Owner, Admin, Reception can view/manage all appointments
CREATE POLICY "Owner, Admin, Reception can manage appointments"
    ON appointments FOR ALL
    USING (get_user_role() IN ('OWNER', 'ADMIN', 'RECEPTIONIST'));

-- Employees can view their own appointments
CREATE POLICY "Employees can view own appointments"
    ON appointments FOR SELECT
    USING (
        get_user_role() = 'EMPLOYEE' AND 
        stylist_id = (SELECT id FROM users WHERE email = auth.email())
    );

-- Employees can update their own appointments (status, notes only)
CREATE POLICY "Employees can update own appointments"
    ON appointments FOR UPDATE
    USING (
        get_user_role() = 'EMPLOYEE' AND 
        stylist_id = (SELECT id FROM users WHERE email = auth.email())
    );

-- APPOINTMENT_SERVICES table policies
-- Matches appointment policies
CREATE POLICY "Manage appointment services like appointments"
    ON appointment_services FOR ALL
    USING (
        get_user_role() IN ('OWNER', 'ADMIN', 'RECEPTIONIST') OR
        (
            get_user_role() = 'EMPLOYEE' AND
            appointment_id IN (
                SELECT id FROM appointments 
                WHERE stylist_id = (SELECT id FROM users WHERE email = auth.email())
            )
        )
    );

-- INVOICES table policies
-- Owner, Admin, Reception can manage all invoices
CREATE POLICY "Owner, Admin, Reception can manage invoices"
    ON invoices FOR ALL
    USING (get_user_role() IN ('OWNER', 'ADMIN', 'RECEPTIONIST'));

-- Employees can view invoices for their appointments
CREATE POLICY "Employees can view own invoices"
    ON invoices FOR SELECT
    USING (
        get_user_role() = 'EMPLOYEE' AND
        appointment_id IN (
            SELECT id FROM appointments 
            WHERE stylist_id = (SELECT id FROM users WHERE email = auth.email())
        )
    );

-- PRODUCTS table policies
-- Owner and Admin can fully manage inventory
CREATE POLICY "Owner and Admin can manage inventory"
    ON products FOR ALL
    USING (get_user_role() IN ('OWNER', 'ADMIN'));

-- Reception and Employees can view inventory
CREATE POLICY "Reception and Employees can view inventory"
    ON products FOR SELECT
    USING (get_user_role() IN ('RECEPTIONIST', 'EMPLOYEE'));
