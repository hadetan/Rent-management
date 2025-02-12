-- Add this policy to your documents bucket
CREATE POLICY "Allow authenticated users full access"
ON storage.objects FOR ALL USING (
  auth.role() = 'authenticated'
);
