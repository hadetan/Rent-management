-- First, drop existing columns if they exist
ALTER TABLE properties 
    DROP COLUMN IF EXISTS current_tenant,
    DROP COLUMN IF EXISTS last_tenant,
    DROP COLUMN IF EXISTS vacated_on;

-- Then add them back with proper constraints
ALTER TABLE properties 
    ADD COLUMN current_tenant UUID REFERENCES tenants(id) ON DELETE SET NULL,
    ADD COLUMN last_tenant UUID REFERENCES tenants(id) ON DELETE SET NULL,
    ADD COLUMN vacated_on DATE;

-- Add an explicit name to the foreign key constraints
ALTER TABLE properties 
    ADD CONSTRAINT fk_current_tenant FOREIGN KEY (current_tenant) REFERENCES tenants(id) ON DELETE SET NULL,
    ADD CONSTRAINT fk_last_tenant FOREIGN KEY (last_tenant) REFERENCES tenants(id) ON DELETE SET NULL;

-- Create an index to improve query performance
CREATE INDEX IF NOT EXISTS idx_properties_current_tenant ON properties(current_tenant);
CREATE INDEX IF NOT EXISTS idx_properties_last_tenant ON properties(last_tenant);
