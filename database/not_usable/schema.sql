-- Create enum types
CREATE TYPE property_status AS ENUM ('Vacant', 'Rented', 'Maintenance', 'Reserved');
CREATE TYPE tenant_status AS ENUM ('Active', 'Inactive');
CREATE TYPE bill_status AS ENUM ('Unpaid', 'Paid', 'Partial', 'Cancelled');
CREATE TYPE payment_mode AS ENUM ('Cash', 'Online', 'Other');
CREATE TYPE settlement_status AS ENUM ('Cleared', 'Pending');

-- Properties table (parent table)
CREATE TABLE IF NOT EXISTS properties (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    address TEXT,
    rent_amount NUMERIC NOT NULL,
    status property_status DEFAULT 'Vacant',
    current_tenant UUID,
    last_tenant UUID,
    vacated_on DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tenants table (references properties)
CREATE TABLE IF NOT EXISTS tenants (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    property_id UUID NOT NULL REFERENCES properties(id) ON DELETE RESTRICT,
    full_name VARCHAR(255) NOT NULL,
    contact_number VARCHAR(20),
    security_deposit NUMERIC NOT NULL,
    monthly_rent NUMERIC NOT NULL,
    payment_due_date INTEGER NOT NULL,
    status tenant_status DEFAULT 'Active',
    move_in_date DATE NOT NULL,
    deboarding_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT fk_property FOREIGN KEY (property_id) 
        REFERENCES properties(id) ON DELETE RESTRICT
);

-- Update properties table with tenant references
ALTER TABLE properties
ADD CONSTRAINT fk_current_tenant FOREIGN KEY (current_tenant) 
    REFERENCES tenants(id) ON DELETE SET NULL,
ADD CONSTRAINT fk_last_tenant FOREIGN KEY (last_tenant) 
    REFERENCES tenants(id) ON DELETE SET NULL;

-- Bills table (references tenants)
CREATE TABLE IF NOT EXISTS bills (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL,
    property_id UUID NOT NULL,
    month DATE NOT NULL,
    amount NUMERIC NOT NULL,
    paid_amount NUMERIC DEFAULT 0,
    status bill_status DEFAULT 'Unpaid',
    due_date DATE NOT NULL,
    payment_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT fk_tenant FOREIGN KEY (tenant_id) 
        REFERENCES tenants(id) ON DELETE RESTRICT,
    CONSTRAINT fk_property FOREIGN KEY (property_id) 
        REFERENCES properties(id) ON DELETE RESTRICT
);

-- Payments table (references bills and tenants)
CREATE TABLE IF NOT EXISTS payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL,
    property_id UUID NOT NULL,
    bill_id UUID,
    total_amount NUMERIC NOT NULL,
    payment_date DATE NOT NULL,
    payment_mode payment_mode DEFAULT 'Cash',
    payment_to VARCHAR(50),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT fk_tenant FOREIGN KEY (tenant_id) 
        REFERENCES tenants(id) ON DELETE RESTRICT,
    CONSTRAINT fk_property FOREIGN KEY (property_id) 
        REFERENCES properties(id) ON DELETE RESTRICT,
    CONSTRAINT fk_bill FOREIGN KEY (bill_id) 
        REFERENCES bills(id) ON DELETE SET NULL
);

-- Settlements table (references tenants and properties)
CREATE TABLE IF NOT EXISTS tenant_settlements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL,
    property_id UUID NOT NULL,
    total_amount NUMERIC NOT NULL,
    paid_amount NUMERIC NOT NULL,
    outstanding_amount NUMERIC NOT NULL,
    security_deposit NUMERIC NOT NULL,
    additional_payment NUMERIC DEFAULT 0,
    settlement_date DATE NOT NULL,
    settlement_notes TEXT,
    status settlement_status DEFAULT 'Pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT fk_tenant FOREIGN KEY (tenant_id) 
        REFERENCES tenants(id) ON DELETE RESTRICT,
    CONSTRAINT fk_property FOREIGN KEY (property_id) 
        REFERENCES properties(id) ON DELETE RESTRICT
);

-- Add indexes for better query performance
CREATE INDEX idx_properties_status ON properties(status);
CREATE INDEX idx_tenants_status ON tenants(status);
CREATE INDEX idx_bills_status ON bills(status);
CREATE INDEX idx_bills_tenant ON bills(tenant_id);
CREATE INDEX idx_payments_tenant ON payments(tenant_id);
CREATE INDEX idx_settlements_tenant ON tenant_settlements(tenant_id);
