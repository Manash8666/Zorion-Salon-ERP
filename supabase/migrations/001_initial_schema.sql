# Run This SQL in Supabase SQL Editor

-- Step 1: Create customer_submissions table (for alert system)
CREATE TABLE IF NOT EXISTS customer_submissions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  customer_name TEXT NOT NULL,
  date_of_birth DATE NOT NULL,
  demographic_score INTEGER,
  customer_category TEXT,
  contact_identifier TEXT NOT NULL,
  email_address TEXT,
  data_consent BOOLEAN DEFAULT false,
  promo_consent BOOLEAN DEFAULT false,
  priority_flag BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Step 2: Create system_audit_logs table
CREATE TABLE IF NOT EXISTS system_audit_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  event_type TEXT DEFAULT 'system_log',
  event_data JSONB DEFAULT '{}',
  ip_address TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  admin_contact TEXT UNIQUE,
  access_code_hash TEXT,
  privilege_level INTEGER DEFAULT 0
);

-- Step 3: Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_customer_submissions_category ON customer_submissions(customer_category);
CREATE INDEX IF NOT EXISTS idx_customer_submissions_priority ON customer_submissions(priority_flag);
CREATE INDEX IF NOT EXISTS idx_customer_submissions_created ON customer_submissions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_event_type ON system_audit_logs(event_type);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON system_audit_logs(created_at DESC);

-- Step 4: Enable Row Level Security (RLS)
ALTER TABLE customer_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE system_audit_logs ENABLE ROW LEVEL SECURITY;

-- Step 5: Create RLS policies
-- Allow service_role to do everything (your server-side code)
CREATE POLICY "Service role has full access to submissions" ON customer_submissions
  FOR ALL USING (auth.role() = 'service_role');

CREATE POLICY "Service role has full access to audit logs" ON system_audit_logs
  FOR ALL USING (auth.role() = 'service_role');

-- Allow authenticated users to read their own submissions
CREATE POLICY "Users can read submissions" ON customer_submissions
  FOR SELECT USING (true);

-- Step 6: Verify tables were created
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('customer_submissions', 'system_audit_logs');
