ALTER TABLE documents ADD COLUMN type TEXT NOT NULL DEFAULT 'findings'
  CHECK (type IN ('findings', 'comparison', 'research', 'plan', 'status', 'benchmark', 'design'));
