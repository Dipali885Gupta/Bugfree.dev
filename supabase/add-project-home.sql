-- Home page panel and story for a project, edited in Admin > Projects > "Home page".
-- Safe to run more than once. Existing rows are not changed.
ALTER TABLE projects ADD COLUMN IF NOT EXISTS home jsonb;
