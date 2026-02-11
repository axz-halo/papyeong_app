-- Supabase Schema for Fashion Judge

-- 1. Create analysis_sessions table
CREATE TABLE IF NOT EXISTS analysis_sessions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'analyzing', 'completed', 'failed')),
  image_urls TEXT[] DEFAULT '{}'
);

-- 2. Create analysis_results table
CREATE TABLE IF NOT EXISTS analysis_results (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id UUID REFERENCES analysis_sessions(id) ON DELETE CASCADE,
  overall_grade TEXT NOT NULL,
  overall_score INTEGER NOT NULL,
  category_scores JSONB NOT NULL DEFAULT '{}',
  judge_feedbacks JSONB NOT NULL DEFAULT '[]',
  style_profile JSONB NOT NULL DEFAULT '{}',
  extracted_items JSONB NOT NULL DEFAULT '[]',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Create index on session_id
CREATE INDEX IF NOT EXISTS idx_results_session_id ON analysis_results(session_id);

-- 4. Enable RLS
ALTER TABLE analysis_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE analysis_results ENABLE ROW LEVEL SECURITY;

-- 5. Allow public read/write (for anonymous usage)
CREATE POLICY "Allow public read on sessions" ON analysis_sessions FOR SELECT USING (true);
CREATE POLICY "Allow public insert on sessions" ON analysis_sessions FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update on sessions" ON analysis_sessions FOR UPDATE USING (true);

CREATE POLICY "Allow public read on results" ON analysis_results FOR SELECT USING (true);
CREATE POLICY "Allow public insert on results" ON analysis_results FOR INSERT WITH CHECK (true);

-- 6. Create storage bucket (run in Supabase dashboard or via API)
-- INSERT INTO storage.buckets (id, name, public) VALUES ('fashion-images', 'fashion-images', true);
