-- First, drop any existing policies
DROP POLICY IF EXISTS "Give public access to documents" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated uploads" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated users full access" ON storage.objects;

-- Create the policies for the documents bucket
CREATE POLICY "Allow authenticated users full access"
ON storage.objects FOR ALL USING (
  auth.role() = 'authenticated'
);

CREATE POLICY "Public read access"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'documents');

CREATE POLICY "Authenticated insert access"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'documents');
