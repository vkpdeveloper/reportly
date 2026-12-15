-- SHA-256 of the key handed to the reader who posted the comment, so they can
-- delete it later from the same browser. NULL for agent comments.
ALTER TABLE comments ADD COLUMN delete_hash TEXT;
