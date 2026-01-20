-- AI Usage Tracking & Quotas
CREATE TABLE IF NOT EXISTS ai_usage_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    identifier TEXT NOT NULL, -- user_id or chat_id (for guests)
    service_type TEXT NOT NULL, -- 'openai_chat', 'perplexity', 'tts', 'vision'
    model_name TEXT, -- e.g. 'gpt-4o-mini', 'sonar'
    input_tokens INTEGER DEFAULT 0,
    output_tokens INTEGER DEFAULT 0,
    estimated_cost DECIMAL(10, 6) DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for faster daily aggregation
CREATE INDEX IF NOT EXISTS idx_ai_usage_identifier_date ON ai_usage_logs (identifier, created_at);
CREATE INDEX IF NOT EXISTS idx_ai_usage_service_type ON ai_usage_logs (service_type);

-- RLS: Only admins can view usage logs
ALTER TABLE ai_usage_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view all AI logs" 
ON ai_usage_logs FOR SELECT 
TO authenticated 
USING (
    auth.jwt() ->> 'email' IN ('admin@assisi-concierge.com', 'sorohenluy@gmail.com') OR
    (auth.jwt() ->> 'email')::text LIKE '%@google.com'
);

CREATE POLICY "Public can insert AI logs" 
ON ai_usage_logs FOR INSERT 
TO anon, authenticated
WITH CHECK (true);
