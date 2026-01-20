-- ============================================================
-- GAMIFICATION MIGRATION: Digital Pilgrim Passport
-- Sprint 15 - Phase 3: Virality & Retention
-- ============================================================

-- 1. USER BADGES TABLE
-- Stores badges earned by users (Pilgrim, Explorer, Gourmet, etc.)
CREATE TABLE IF NOT EXISTS user_badges (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  badge_type TEXT NOT NULL, -- 'pilgrim', 'explorer', 'gourmet', 'historian'
  badge_name JSONB NOT NULL, -- { en: "...", it: "...", fr: "...", de: "...", es: "..." }
  badge_icon TEXT NOT NULL, -- Emoji or icon path
  earned_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  metadata JSONB, -- Additional info (e.g., location where earned)
  UNIQUE(user_id, badge_type)
);

-- 2. CHECK-INS TABLE
-- Records user visits to specific locations (for gamification)
CREATE TABLE IF NOT EXISTS user_check_ins (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  location_id TEXT NOT NULL, -- Reference to place ID
  location_name TEXT NOT NULL,
  location_type TEXT, -- 'church', 'restaurant', 'museum', 'viewpoint'
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  checked_in_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  check_in_date DATE DEFAULT CURRENT_DATE NOT NULL -- For unique constraint
);

-- Unique index: One check-in per location per day per user
CREATE UNIQUE INDEX IF NOT EXISTS idx_user_check_ins_unique_daily 
ON user_check_ins (user_id, location_id, check_in_date);

-- 3. POSTCARDS TABLE
-- Stores generated AI postcards for sharing
CREATE TABLE IF NOT EXISTS user_postcards (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  image_url TEXT, -- Stored image URL (could be base64 or CDN)
  title JSONB, -- Multilingual title
  locations_visited INT DEFAULT 0,
  share_token TEXT UNIQUE DEFAULT gen_random_uuid()::text, -- For public sharing link
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ============================================================
-- RLS POLICIES
-- ============================================================

ALTER TABLE user_badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_check_ins ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_postcards ENABLE ROW LEVEL SECURITY;

-- Users can only see and manage their own badges
CREATE POLICY "Users can manage their own badges" ON user_badges
  FOR ALL USING (auth.uid() = user_id);

-- Users can only see and manage their own check-ins
CREATE POLICY "Users can manage their own check_ins" ON user_check_ins
  FOR ALL USING (auth.uid() = user_id);

-- Users can see their own postcards; Public can see via share_token (handled in API)
CREATE POLICY "Users can manage their own postcards" ON user_postcards
  FOR ALL USING (auth.uid() = user_id);

-- ============================================================
-- BADGE DEFINITIONS (Static reference, can be used in code)
-- ============================================================
COMMENT ON TABLE user_badges IS 'Gamification badges for the Digital Pilgrim Passport. Badge types: pilgrim (5 churches), explorer (10 locations), gourmet (3 restaurants), historian (visited museum).';
