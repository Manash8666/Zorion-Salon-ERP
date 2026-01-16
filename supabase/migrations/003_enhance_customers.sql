-- Add new fields to customers table to support premium contact logic
-- Corresponds to logic moved from customer_submissions

DO $$ 
BEGIN 
    -- Add customer_category if not exists
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'customers' AND column_name = 'customer_category') THEN
        ALTER TABLE customers ADD COLUMN customer_category VARCHAR(100);
    END IF;

    -- Add data_consent if not exists
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'customers' AND column_name = 'data_consent') THEN
        ALTER TABLE customers ADD COLUMN data_consent BOOLEAN DEFAULT false;
    END IF;

    -- Add promo_consent if not exists
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'customers' AND column_name = 'promo_consent') THEN
        ALTER TABLE customers ADD COLUMN promo_consent BOOLEAN DEFAULT false;
    END IF;

    -- Add is_premium_contact if not exists
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'customers' AND column_name = 'is_premium_contact') THEN
        ALTER TABLE customers ADD COLUMN is_premium_contact BOOLEAN DEFAULT false;
    END IF;

    -- Create index for premium queries
    CREATE INDEX IF NOT EXISTS idx_customers_premium ON customers(is_premium_contact);
END $$;
