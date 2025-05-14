-- Drop existing foreign key constraint
ALTER TABLE payments 
DROP CONSTRAINT IF EXISTS payments_bill_id_fkey;

-- Add new constraint with CASCADE delete
ALTER TABLE payments
ADD CONSTRAINT payments_bill_id_fkey 
FOREIGN KEY (bill_id) 
REFERENCES bills(id) 
ON DELETE CASCADE;
