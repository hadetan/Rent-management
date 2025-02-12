export type DocumentType = 'Aadhar_Card' | 'PAN_Card' | 'Rental_Agreement' | 'Police_Verification' | 'Other';

export interface TenantDocument {
  id: string;
  tenant_id: string;
  document_type: DocumentType;
  file_name: string;
  file_path: string;
  uploaded_at: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface DocumentUploadResponse {
  path: string;
  fullPath: string;
}
