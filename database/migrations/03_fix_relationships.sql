-- First drop all conflicting constraints
ALTER TABLE properties
    DROP CONSTRAINT IF EXISTS properties_current_tenant_fkey,
    DROP CONSTRAINT IF EXISTS properties_last_tenant_fkey;

-- Drop the columns causing circular reference
ALTER TABLE properties
    DROP COLUMN IF EXISTS current_tenant,
    DROP COLUMN IF EXISTS last_tenant,
    DROP COLUMN IF EXISTS vacated_on;

-- Keep only the main foreign key from tenant to property
ALTER TABLE tenants
    DROP CONSTRAINT IF EXISTS tenants_property_id_fkey,
    ADD CONSTRAINT tenants_property_id_fkey 
    FOREIGN KEY (property_id) 
    REFERENCES properties(id) ON DELETE RESTRICT;
