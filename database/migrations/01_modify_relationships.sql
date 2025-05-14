-- First add missing columns to properties table
ALTER TABLE properties
    ADD COLUMN IF NOT EXISTS current_tenant UUID,
    ADD COLUMN IF NOT EXISTS last_tenant UUID,
    ADD COLUMN IF NOT EXISTS vacated_on DATE;

-- First drop existing foreign key constraints if any
ALTER TABLE IF EXISTS bills 
    DROP CONSTRAINT IF EXISTS bills_tenant_id_fkey,
    DROP CONSTRAINT IF EXISTS bills_property_id_fkey;

ALTER TABLE IF EXISTS payments 
    DROP CONSTRAINT IF EXISTS payments_tenant_id_fkey,
    DROP CONSTRAINT IF EXISTS payments_property_id_fkey,
    DROP CONSTRAINT IF EXISTS payments_bill_id_fkey;

ALTER TABLE IF EXISTS tenant_settlements
    DROP CONSTRAINT IF EXISTS tenant_settlements_tenant_id_fkey,
    DROP CONSTRAINT IF EXISTS tenant_settlements_property_id_fkey;

ALTER TABLE IF EXISTS tenants
    DROP CONSTRAINT IF EXISTS tenants_property_id_fkey;

ALTER TABLE IF EXISTS properties
    DROP CONSTRAINT IF EXISTS properties_current_tenant_fkey,
    DROP CONSTRAINT IF EXISTS properties_last_tenant_fkey;

-- Now add the new constraints
ALTER TABLE tenants
    ADD CONSTRAINT tenants_property_id_fkey 
    FOREIGN KEY (property_id) 
    REFERENCES properties(id) ON DELETE RESTRICT;

ALTER TABLE bills
    ADD CONSTRAINT bills_tenant_id_fkey 
    FOREIGN KEY (tenant_id) 
    REFERENCES tenants(id) ON DELETE RESTRICT,
    ADD CONSTRAINT bills_property_id_fkey 
    FOREIGN KEY (property_id) 
    REFERENCES properties(id) ON DELETE RESTRICT;

ALTER TABLE payments
    ADD CONSTRAINT payments_tenant_id_fkey 
    FOREIGN KEY (tenant_id) 
    REFERENCES tenants(id) ON DELETE RESTRICT,
    ADD CONSTRAINT payments_property_id_fkey 
    FOREIGN KEY (property_id) 
    REFERENCES properties(id) ON DELETE RESTRICT,
    ADD CONSTRAINT payments_bill_id_fkey 
    FOREIGN KEY (bill_id) 
    REFERENCES bills(id) ON DELETE SET NULL;

ALTER TABLE tenant_settlements
    ADD CONSTRAINT tenant_settlements_tenant_id_fkey 
    FOREIGN KEY (tenant_id) 
    REFERENCES tenants(id) ON DELETE RESTRICT,
    ADD CONSTRAINT tenant_settlements_property_id_fkey 
    FOREIGN KEY (property_id) 
    REFERENCES properties(id) ON DELETE RESTRICT;

-- Now add the properties constraints since we have the columns
ALTER TABLE properties
    ADD CONSTRAINT properties_current_tenant_fkey 
    FOREIGN KEY (current_tenant) 
    REFERENCES tenants(id) ON DELETE SET NULL,
    ADD CONSTRAINT properties_last_tenant_fkey 
    FOREIGN KEY (last_tenant) 
    REFERENCES tenants(id) ON DELETE SET NULL;

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_bills_tenant ON bills(tenant_id);
CREATE INDEX IF NOT EXISTS idx_bills_property ON bills(property_id);
CREATE INDEX IF NOT EXISTS idx_payments_tenant ON payments(tenant_id);
CREATE INDEX IF NOT EXISTS idx_payments_bill ON payments(bill_id);
CREATE INDEX IF NOT EXISTS idx_tenants_property ON tenants(property_id);
