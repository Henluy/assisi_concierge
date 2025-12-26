-- Create bookings table
CREATE TABLE IF NOT EXISTS bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    experience_id UUID REFERENCES experiences(id),
    user_id TEXT NOT NULL, -- Telegrad ID or Session ID
    date DATE NOT NULL,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'cancelled')),
    stripe_session_id TEXT,
    amount_paid NUMERIC,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- RLS
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;

-- Allow users to read their own bookings (simplified for MVP: allow insert/read based on user_id match if we had auth, currently public insert)
CREATE POLICY "Enable insert for everyone" ON bookings FOR INSERT WITH CHECK (true);
CREATE POLICY "Enable read for everyone" ON bookings FOR SELECT USING (true);
