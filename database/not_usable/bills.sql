-- Update bills table to change month column type
ALTER TABLE IF EXISTS bills 
ALTER COLUMN month TYPE DATE USING month::date;

-- First create a new enum type
CREATE TYPE bill_status_new AS ENUM ('Unpaid', 'Paid', 'Partial', 'Cancelled');

-- Add paid_amount column if it doesn't exist
ALTER TABLE bills 
ADD COLUMN IF NOT EXISTS paid_amount NUMERIC DEFAULT 0;

-- Update existing data
UPDATE bills SET paid_amount = amount WHERE status = 'Completed';
UPDATE bills SET paid_amount = 0 WHERE status = 'Due';

-- Remove the default before changing type
ALTER TABLE bills ALTER COLUMN status DROP DEFAULT;

-- Temporarily change to text type to allow switching enum
ALTER TABLE bills ALTER COLUMN status TYPE TEXT;

-- Update the status values
UPDATE bills SET status = 'Unpaid' WHERE status = 'Due';
UPDATE bills SET status = 'Paid' WHERE status = 'Completed';

-- Switch to new enum type
ALTER TABLE bills ALTER COLUMN status TYPE bill_status_new USING status::bill_status_new;

-- Set the new default value
ALTER TABLE bills ALTER COLUMN status SET DEFAULT 'Unpaid';

-- Drop old enum type
DROP TYPE IF EXISTS bill_status;

-- Rename new enum type to original name
ALTER TYPE bill_status_new RENAME TO bill_status;
