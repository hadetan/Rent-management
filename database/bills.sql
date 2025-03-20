-- Update bills table to change month column type
ALTER TABLE IF EXISTS bills 
ALTER COLUMN month TYPE DATE USING month::date;
