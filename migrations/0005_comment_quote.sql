-- The text a reader selected when they left the comment, so the viewer can
-- highlight it and agents can see what the comment is about.
ALTER TABLE comments ADD COLUMN quote TEXT;
