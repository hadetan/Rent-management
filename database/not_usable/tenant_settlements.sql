CREATE TABLE IF NOT EXISTS public.tenant_settlements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID REFERENCES tenants(id),
    property_id UUID REFERENCES properties(id),
    total_amount NUMERIC NOT NULL,
    paid_amount NUMERIC NOT NULL,
    outstanding_amount NUMERIC NOT NULL,
    security_deposit NUMERIC NOT NULL,
    settlement_date DATE NOT NULL,
    settlement_notes TEXT,
    status TEXT NOT NULL DEFAULT 'Pending', -- 'Pending', 'Cleared'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Enable RLS
ALTER TABLE tenant_settlements ENABLE ROW LEVEL SECURITY;

-- Create policy
CREATE POLICY "Enable full access for authenticated users" ON tenant_settlements
    FOR ALL USING (auth.role() = 'authenticated');

-- First drop the existing foreign key constraint if it exists
ALTER TABLE IF EXISTS tenant_settlements 
DROP CONSTRAINT IF EXISTS tenant_settlements_tenant_id_fkey;

-- Then recreate it with CASCADE
ALTER TABLE tenant_settlements
ADD CONSTRAINT tenant_settlements_tenant_id_fkey
FOREIGN KEY (tenant_id)
REFERENCES tenants(id)
ON DELETE CASCADE;

-- Do the same for property_id
ALTER TABLE IF EXISTS tenant_settlements
DROP CONSTRAINT IF EXISTS tenant_settlements_property_id_fkey;

ALTER TABLE tenant_settlements
ADD CONSTRAINT tenant_settlements_property_id_fkey
FOREIGN KEY (property_id)
REFERENCES properties(id)
ON DELETE CASCADE;

-- Add additional_payment column if it doesn't exist
ALTER TABLE IF EXISTS tenant_settlements
ADD COLUMN IF NOT EXISTS additional_payment NUMERIC DEFAULT 0;

-- Add foreign key for payments
ALTER TABLE payments 
ADD COLUMN settlement_id UUID REFERENCES tenant_settlements(id);

-- Add tracking columns to payments table
ALTER TABLE IF EXISTS payments
ADD COLUMN settlement_payment BOOLEAN DEFAULT false,
ADD COLUMN settlement_date TIMESTAMP WITH TIME ZONE;
