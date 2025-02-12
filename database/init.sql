-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create enum types
CREATE TYPE property_type AS ENUM ('Apartment', 'House', 'Commercial');
CREATE TYPE property_status AS ENUM ('Rented', 'Vacant');
CREATE TYPE tenant_status AS ENUM ('Active', 'Inactive');
CREATE TYPE bill_status AS ENUM ('Due', 'Completed', 'Cancelled');
CREATE TYPE payment_mode AS ENUM ('Cash', 'Online', 'Other');
CREATE TYPE payment_to AS ENUM ('Ahamad', 'Rehan', 'Irfan', 'Salman', 'Asad', 'Other');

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
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create bills table
CREATE TABLE IF NOT EXISTS public.bills (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    month TEXT NOT NULL,
    status bill_status NOT NULL DEFAULT 'Due',
    tenant_id UUID REFERENCES tenants(id),
    property_id UUID REFERENCES properties(id),
    amount NUMERIC NOT NULL,
    due_date DATE NOT NULL,
    payment_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create payments table
CREATE TABLE IF NOT EXISTS public.payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    bill_id UUID REFERENCES bills(id),
    tenant_id UUID REFERENCES tenants(id),
    property_id UUID REFERENCES properties(id),
    total_amount NUMERIC NOT NULL,
    gst_amount NUMERIC DEFAULT 0,
    payment_date DATE NOT NULL,
    payment_mode payment_mode NOT NULL,
    payment_to payment_to NOT NULL,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create updated_at triggers
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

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

-- Enable Row Level Security (RLS)
ALTER TABLE properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE bills ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Enable full access for authenticated users" ON properties
    FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Enable full access for authenticated users" ON tenants
    FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Enable full access for authenticated users" ON bills
    FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Enable full access for authenticated users" ON payments
    FOR ALL USING (auth.role() = 'authenticated');
