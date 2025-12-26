-- Secure Merchants Table
-- 1. Drop existing permissive policy
DROP POLICY IF EXISTS "Enable read access for all users" ON merchants;

-- 2. Create Row Level Security Policy (Rows)
-- Allow public to see all rows (so they can book), but we will restrict columns next.
CREATE POLICY "Enable public read access" ON merchants FOR SELECT USING (true);

-- 3. Column Level Security (Fields)
-- Revoke default SELECT on all columns for anon and authenticated
REVOKE SELECT ON merchants FROM anon, authenticated;

-- Grant SELECT only on safe columns
GRANT SELECT (id, name, type, booking_url, google_place_id, subscription_plan) ON merchants TO anon, authenticated;

-- Service Role maintains full access (superuser/owner usually has it, but good to ensure)
GRANT ALL ON merchants TO service_role;
