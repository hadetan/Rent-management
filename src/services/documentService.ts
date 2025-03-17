import { supabase } from './supabase.ts';
import { TenantDocument, DocumentType } from '../types/document.ts';

export const documentService = {
  async uploadDocument(file: File, tenantId: string, documentType: DocumentType) {
    const fileExt = file.name.split('.').pop();
    const fileName = `${tenantId}/${documentType}_${Date.now()}.${fileExt}`;
    const filePath = `tenant-documents/${fileName}`;

    // Upload file to Supabase storage
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('documents')
      .upload(filePath, file);

    if (uploadError) {
      throw new Error(`Error uploading document: ${uploadError.message}`);
    }

    // Create document record in database
    const { data: docData, error: docError } = await supabase
      .from('tenant_documents')
      .insert([{
        tenant_id: tenantId,
        document_type: documentType,
        file_name: file.name,
        file_path: filePath
      }])
      .select()
      .single();

    if (docError) {
      throw new Error(`Error creating document record: ${docError.message}`);
    }

    return docData;
  },

  async getDocuments(tenantId: string) {
    const { data, error } = await supabase
      .from('tenant_documents')
      .select('*')
      .eq('tenant_id', tenantId)
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(`Error fetching documents: ${error.message}`);
    }

    return data as TenantDocument[];
  },

  async deleteDocument(documentId: string) {
    // First get the document to get the file path
    const { data: doc, error: fetchError } = await supabase
      .from('tenant_documents')
      .select('file_path')
      .eq('id', documentId)
      .single();

    if (fetchError) {
      throw new Error(`Error fetching document: ${fetchError.message}`);
    }

    // Delete from storage
    const { error: storageError } = await supabase.storage
      .from('documents')
      .remove([doc.file_path]);

    if (storageError) {
      throw new Error(`Error deleting file: ${storageError.message}`);
    }

    // Delete from database
    const { error: deleteError } = await supabase
      .from('tenant_documents')
      .delete()
      .eq('id', documentId);

    if (deleteError) {
      throw new Error(`Error deleting document record: ${deleteError.message}`);
    }
  },

  getDocumentUrl(filePath: string) {
    const { data } = supabase.storage
      .from('tenant-documents')
      .getPublicUrl(filePath);
    
    return data.publicUrl;
  }
};
