-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS pg_cron;

-- Create cron schema
CREATE SCHEMA IF NOT EXISTS cron;
GRANT USAGE ON SCHEMA cron TO postgres;

-- Create enum types
DO $$ BEGIN
    -- Property related enums
    CREATE TYPE property_type AS ENUM ('Apartment', 'House', 'Commercial');
    CREATE TYPE property_status AS ENUM ('Rented', 'Vacant', 'Maintenance', 'Reserved');
    
    -- Tenant related enums
    CREATE TYPE tenant_status AS ENUM ('Active', 'Inactive');
    
    -- Bill related enums
    CREATE TYPE bill_status AS ENUM ('Unpaid', 'Paid', 'Partial', 'Cancelled');
    
    -- Payment related enums
    CREATE TYPE payment_mode AS ENUM ('Cash', 'Online', 'Other');
    CREATE TYPE payment_to AS ENUM ('Ahamad', 'Rehan', 'Irfan', 'Salman', 'Asad', 'Other');
    
    -- Document related enums
    CREATE TYPE document_type AS ENUM ('Aadhar_Card', 'PAN_Card', 'Rental_Agreement', 'Police_Verification', 'Other');
    
    -- Maintenance related enums
    CREATE TYPE maintenance_type AS ENUM ('Repair', 'Renovation', 'Regular', 'Emergency', 'Other');
    
    -- Settlement related enums
    CREATE TYPE settlement_status AS ENUM ('Pending', 'Cleared');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Create updated_at function for triggers
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create properties table
CREATE TABLE IF NOT EXISTS public.properties (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    address TEXT NOT NULL,
    property_type property_type NOT NULL,
    floor_unit TEXT,
    area NUMERIC,
    planned_rent NUMERIC NOT NULL,
    amenities JSONB DEFAULT '[]',
    status property_status NOT NULL DEFAULT 'Vacant',
    date_added DATE NOT NULL DEFAULT CURRENT_DATE,
    current_tenant UUID,
    last_tenant UUID,
    vacated_on DATE,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create tenants table
CREATE TABLE IF NOT EXISTS public.tenants (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    full_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT,
    emergency_contact TEXT,
    aadhar_no TEXT NOT NULL,
    pan_no TEXT,
    start_date DATE NOT NULL,
    end_date DATE,
    monthly_rent NUMERIC NOT NULL,
    security_deposit NUMERIC NOT NULL,
    payment_due_date INTEGER NOT NULL DEFAULT 5,
    property_id UUID REFERENCES properties(id) ON DELETE CASCADE,
    status tenant_status NOT NULL DEFAULT 'Active',
    deboarding_date DATE,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create bills table
CREATE TABLE IF NOT EXISTS public.bills (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
    property_id UUID REFERENCES properties(id) ON DELETE CASCADE,
    month DATE NOT NULL,
    amount NUMERIC NOT NULL,
    paid_amount NUMERIC DEFAULT 0,
    status bill_status DEFAULT 'Unpaid',
    due_date DATE NOT NULL,
    payment_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create payments table
CREATE TABLE IF NOT EXISTS public.payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    bill_id UUID REFERENCES bills(id) ON DELETE CASCADE,
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
    property_id UUID REFERENCES properties(id) ON DELETE CASCADE,
    settlement_id UUID,
    total_amount NUMERIC NOT NULL,
    gst_amount NUMERIC DEFAULT 0,
    payment_date DATE NOT NULL,
    payment_mode payment_mode NOT NULL,
    payment_to payment_to NOT NULL,
    settlement_payment BOOLEAN DEFAULT false,
    settlement_date TIMESTAMP WITH TIME ZONE,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create tenant_documents table
CREATE TABLE IF NOT EXISTS public.tenant_documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
    document_type document_type NOT NULL,
    file_name TEXT NOT NULL,
    file_path TEXT NOT NULL,
    uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create maintenance_records table
CREATE TABLE IF NOT EXISTS public.maintenance_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    property_id UUID REFERENCES properties(id) ON DELETE CASCADE,
    maintenance_type maintenance_type NOT NULL,
    description TEXT NOT NULL,
    cost NUMERIC NOT NULL DEFAULT 0,
    start_date DATE NOT NULL,
    end_date DATE,
    status TEXT NOT NULL DEFAULT 'Pending',
    vendor_details TEXT,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create tenant_settlements table
CREATE TABLE IF NOT EXISTS public.tenant_settlements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
    property_id UUID REFERENCES properties(id) ON DELETE CASCADE,
    total_amount NUMERIC NOT NULL,
    paid_amount NUMERIC NOT NULL,
    outstanding_amount NUMERIC NOT NULL,
    security_deposit NUMERIC NOT NULL,
    additional_payment NUMERIC DEFAULT 0,
    settlement_date DATE NOT NULL,
    settlement_notes TEXT,
    status settlement_status DEFAULT 'Pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Add foreign key constraints for properties
ALTER TABLE properties 
    ADD CONSTRAINT fk_current_tenant FOREIGN KEY (current_tenant) REFERENCES tenants(id) ON DELETE SET NULL,
    ADD CONSTRAINT fk_last_tenant FOREIGN KEY (last_tenant) REFERENCES tenants(id) ON DELETE SET NULL;

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_properties_status ON properties(status);
CREATE INDEX IF NOT EXISTS idx_properties_current_tenant ON properties(current_tenant);
CREATE INDEX IF NOT EXISTS idx_properties_last_tenant ON properties(last_tenant);
CREATE INDEX IF NOT EXISTS idx_tenants_status ON tenants(status);
CREATE INDEX IF NOT EXISTS idx_tenants_property ON tenants(property_id);
CREATE INDEX IF NOT EXISTS idx_bills_tenant ON bills(tenant_id);
CREATE INDEX IF NOT EXISTS idx_bills_property ON bills(property_id);
CREATE INDEX IF NOT EXISTS idx_bills_status ON bills(status);
CREATE INDEX IF NOT EXISTS idx_payments_tenant ON payments(tenant_id);
CREATE INDEX IF NOT EXISTS idx_payments_bill ON payments(bill_id);
CREATE INDEX IF NOT EXISTS idx_settlements_tenant ON tenant_settlements(tenant_id);

-- Create updated_at triggers
CREATE TRIGGER update_properties_updated_at
    BEFORE UPDATE ON properties
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tenants_updated_at
    BEFORE UPDATE ON tenants
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_bills_updated_at
    BEFORE UPDATE ON bills
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_payments_updated_at
    BEFORE UPDATE ON payments
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tenant_documents_updated_at
    BEFORE UPDATE ON tenant_documents
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_maintenance_records_updated_at
    BEFORE UPDATE ON maintenance_records
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Create property status update trigger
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

-- Create monthly bills generation function
CREATE OR REPLACE FUNCTION generate_monthly_bills()
RETURNS void AS $$
DECLARE
    current_month text;
BEGIN
    current_month := to_char(CURRENT_DATE, 'FMMonth YYYY');
    INSERT INTO bills (
        tenant_id,
        property_id,
        amount,
        month,
        due_date,
        status
    )
    SELECT 
        t.id,
        t.property_id,
        t.monthly_rent,
        current_month,
        (date_trunc('month', CURRENT_DATE) + interval '1 month - 1 day')::date,
        'Unpaid'
    FROM tenants t
    WHERE t.status = 'Active'
    AND NOT EXISTS (
        SELECT 1 
        FROM bills b 
        WHERE b.tenant_id = t.id 
        AND b.month = current_month
    );
END;
$$ LANGUAGE plpgsql;

-- Schedule monthly bills generation
SELECT cron.schedule(
    'generate-monthly-bills',
    '0 0 1 * *',
    $$SELECT generate_monthly_bills();$$
);

-- Enable Row Level Security
ALTER TABLE properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE bills ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE tenant_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE maintenance_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE tenant_settlements ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Enable full access for authenticated users" ON properties
    FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Enable full access for authenticated users" ON tenants
    FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Enable full access for authenticated users" ON bills
    FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Enable full access for authenticated users" ON payments
    FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Enable full access for authenticated users" ON tenant_documents
    FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Enable full access for authenticated users" ON maintenance_records
    FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Enable full access for authenticated users" ON tenant_settlements
    FOR ALL USING (auth.role() = 'authenticated');
