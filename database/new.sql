-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS pg_cron;

-- Create cron schema if it doesn't exist
CREATE SCHEMA IF NOT EXISTS cron;
GRANT USAGE ON SCHEMA cron TO postgres;

-- Create all enum types
DO $$ 
BEGIN
    -- Property related enums
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'property_type') THEN
        CREATE TYPE property_type AS ENUM ('Apartment', 'House', 'Commercial');
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'property_status') THEN
        CREATE TYPE property_status AS ENUM ('Rented', 'Vacant', 'Maintenance', 'Reserved');
    END IF;

    -- Tenant related enums
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'tenant_status') THEN
        CREATE TYPE tenant_status AS ENUM ('Active', 'Inactive');
    END IF;

    -- Bill related enums
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'bill_status') THEN
        CREATE TYPE bill_status AS ENUM ('Unpaid', 'Paid', 'Partial', 'Cancelled');
    END IF;

    -- Payment related enums
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'payment_mode') THEN
        CREATE TYPE payment_mode AS ENUM ('Cash', 'Online', 'Other');
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'payment_to') THEN
        CREATE TYPE payment_to AS ENUM ('Ahamad', 'Rehan', 'Irfan', 'Salman', 'Asad', 'Other');
    END IF;

    -- Document related enums
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'document_type') THEN
        CREATE TYPE document_type AS ENUM (
            'Aadhar_Card',
            'PAN_Card',
            'Rental_Agreement',
            'Police_Verification',
            'Other'
        );
    END IF;

    -- Maintenance related enums
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'maintenance_type') THEN
        CREATE TYPE maintenance_type AS ENUM (
            'Repair',
            'Renovation',
            'Regular',
            'Emergency',
            'Other'
        );
    END IF;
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
    property_id UUID REFERENCES properties(id),
    status tenant_status NOT NULL DEFAULT 'Active',
    deboarding_date DATE,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create bills table
CREATE TABLE IF NOT EXISTS public.bills (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID REFERENCES tenants(id),
    property_id UUID REFERENCES properties(id),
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
    total_amount NUMERIC NOT NULL,
    gst_amount NUMERIC DEFAULT 0,
    payment_date DATE NOT NULL,
    payment_mode payment_mode NOT NULL,
    payment_to payment_to NOT NULL,
    notes TEXT,
    settlement_id UUID,
    settlement_payment BOOLEAN DEFAULT false,
    settlement_date TIMESTAMP WITH TIME ZONE,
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
    status TEXT NOT NULL DEFAULT 'Pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create all updated_at triggers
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

CREATE TRIGGER update_tenant_settlements_updated_at
    BEFORE UPDATE ON tenant_settlements
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Create function for monthly bills generation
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
        CURRENT_DATE,
        (date_trunc('month', CURRENT_DATE) + interval '1 month - 1 day')::date,
        'Unpaid'
    FROM tenants t
    WHERE t.status = 'Active'
    AND NOT EXISTS (
        SELECT 1 
        FROM bills b 
        WHERE b.tenant_id = t.id 
        AND to_char(b.month, 'FMMonth YYYY') = current_month
    );
END;
$$ LANGUAGE plpgsql;

-- Schedule the monthly bills generation
SELECT cron.schedule(
    'generate-monthly-bills',
    '0 0 1 * *',
    $$SELECT generate_monthly_bills();$$
);

-- Enable Row Level Security (RLS)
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
