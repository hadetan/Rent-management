-- Update tenants foreign key to cascade
ALTER TABLE tenants
DROP CONSTRAINT IF EXISTS tenants_property_id_fkey,
ADD CONSTRAINT tenants_property_id_fkey
FOREIGN KEY (property_id)
REFERENCES properties(id)
ON DELETE CASCADE;

-- Update maintenance records foreign key to cascade
ALTER TABLE maintenance_records
DROP CONSTRAINT IF EXISTS maintenance_records_property_id_fkey,
ADD CONSTRAINT maintenance_records_property_id_fkey
FOREIGN KEY (property_id)
REFERENCES properties(id)
ON DELETE CASCADE;

-- Update bills foreign key to cascade
ALTER TABLE bills
DROP CONSTRAINT IF EXISTS bills_property_id_fkey,
ADD CONSTRAINT bills_property_id_fkey
FOREIGN KEY (property_id)
REFERENCES properties(id)
ON DELETE CASCADE;
