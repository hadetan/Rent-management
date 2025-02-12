-- Update foreign key constraints for bills
ALTER TABLE bills
DROP CONSTRAINT IF EXISTS bills_tenant_id_fkey,
ADD CONSTRAINT bills_tenant_id_fkey
FOREIGN KEY (tenant_id)
REFERENCES tenants(id)
ON DELETE CASCADE;

-- Update foreign key constraints for payments
ALTER TABLE payments
DROP CONSTRAINT IF EXISTS payments_tenant_id_fkey,
ADD CONSTRAINT payments_tenant_id_fkey
FOREIGN KEY (tenant_id)
REFERENCES tenants(id)
ON DELETE CASCADE;

-- Update foreign key constraints for tenant_documents
ALTER TABLE tenant_documents
DROP CONSTRAINT IF EXISTS tenant_documents_tenant_id_fkey,
ADD CONSTRAINT tenant_documents_tenant_id_fkey
FOREIGN KEY (tenant_id)
REFERENCES tenants(id)
ON DELETE CASCADE;

-- Create a trigger to update property status when tenant is deleted
CREATE OR REPLACE FUNCTION update_property_status_on_tenant_delete()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE properties
  SET status = 'Vacant'
  WHERE id = OLD.property_id;
  RETURN OLD;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_property_status_on_tenant_delete
BEFORE DELETE ON tenants
FOR EACH ROW
EXECUTE FUNCTION update_property_status_on_tenant_delete();
