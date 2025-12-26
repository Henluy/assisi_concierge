-- Add monetization fields to merchants
ALTER TABLE merchants 
ADD COLUMN IF NOT EXISTS google_place_id TEXT,
ADD COLUMN IF NOT EXISTS subscription_plan TEXT DEFAULT 'standard' CHECK (subscription_plan IN ('standard', 'sponsored'));

-- Index for faster lookup by Place ID (crucial for Place API integration)
CREATE INDEX IF NOT EXISTS idx_merchants_google_place_id ON merchants(google_place_id);

-- Create profiles table for User Quotas (Freemium)
CREATE TABLE IF NOT EXISTS profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(), -- Can map to Supabase Auth ID if used, or anon cookie ID
    user_id TEXT UNIQUE NOT NULL, -- External ID (Telegram ID, Cookie ID, etc.)
    plan TEXT DEFAULT 'free' CHECK (plan IN ('free', 'premium')),
    daily_requests_count INTEGER DEFAULT 0,
    last_request_date DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS for Profiles
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public profiles access" ON profiles FOR SELECT USING (true);
CREATE POLICY "Public profiles insert" ON profiles FOR INSERT WITH CHECK (true);
CREATE POLICY "Public profiles update" ON profiles FOR UPDATE USING (true);

-- Function to reset daily quota automatically
CREATE OR REPLACE FUNCTION check_and_reset_quota()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.last_request_date < CURRENT_DATE THEN
        NEW.daily_requests_count := 0;
        NEW.last_request_date := CURRENT_DATE;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_reset_quota
BEFORE UPDATE ON profiles
FOR EACH ROW
EXECUTE FUNCTION check_and_reset_quota();
