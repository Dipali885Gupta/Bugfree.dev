-- Home page text, prices, teams and weekly rows, edited in Admin > Home page.
-- Safe to run more than once. Until a row is saved the site uses content/landing.json and body.html.
CREATE TABLE IF NOT EXISTS home_content (
  id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  content JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE home_content ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read access" ON home_content;
CREATE POLICY "Public read access" ON home_content FOR SELECT USING (true);

DROP POLICY IF EXISTS "Admin full access" ON home_content;
CREATE POLICY "Admin full access" ON home_content FOR ALL USING (auth.role() = 'authenticated');
