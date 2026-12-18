-- Keep editable MDX alongside the rendered snapshot used by the live reader.
ALTER TABLE sections ADD COLUMN mdx TEXT;
ALTER TABLE blocks ADD COLUMN mdx TEXT;
