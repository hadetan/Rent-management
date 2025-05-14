-- Drop indexes first
DROP INDEX IF EXISTS idx_bills_tenant;
DROP INDEX IF EXISTS idx_bills_property;
DROP INDEX IF EXISTS idx_payments_tenant;
DROP INDEX IF EXISTS idx_payments_bill;
DROP INDEX IF EXISTS idx_tenants_property;

-- Drop all the constraints we added
ALTER TABLE properties
    DROP CONSTRAINT IF EXISTS properties_current_tenant_fkey,
    DROP CONSTRAINT IF EXISTS properties_last_tenant_fkey;

ALTER TABLE tenant_settlements
    DROP CONSTRAINT IF EXISTS tenant_settlements_tenant_id_fkey,
    DROP CONSTRAINT IF EXISTS tenant_settlements_property_id_fkey;

ALTER TABLE payments
    DROP CONSTRAINT IF EXISTS payments_tenant_id_fkey,
    DROP CONSTRAINT IF EXISTS payments_property_id_fkey,
    DROP CONSTRAINT IF EXISTS payments_bill_id_fkey;

ALTER TABLE bills
    DROP CONSTRAINT IF EXISTS bills_tenant_id_fkey,
    DROP CONSTRAINT IF EXISTS bills_property_id_fkey;

ALTER TABLE tenants
    DROP CONSTRAINT IF EXISTS tenants_property_id_fkey;

-- Remove added columns from properties
ALTER TABLE properties
    DROP COLUMN IF EXISTS current_tenant,
    DROP COLUMN IF EXISTS last_tenant,
    DROP COLUMN IF EXISTS vacated_on;
