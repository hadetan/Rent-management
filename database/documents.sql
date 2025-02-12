-- Create enum for document types
CREATE TYPE document_type AS ENUM (
    'Aadhar_Card',
    'PAN_Card',
    'Rental_Agreement',
    'Police_Verification',
    'Other'
);

-- Create documents table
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

-- Enable RLS
ALTER TABLE tenant_documents ENABLE ROW LEVEL SECURITY;

-- Create policy
CREATE POLICY "Enable full access for authenticated users" ON tenant_documents
    FOR ALL USING (auth.role() = 'authenticated');

-- Create updated_at trigger
CREATE TRIGGER update_tenant_documents_updated_at
    BEFORE UPDATE ON tenant_documents
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
