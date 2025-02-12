import { supabase } from './supabase.ts';
import { Tenant } from '../types/tenant.ts';

export const tenantService = {
  // ...existing code...

  async deleteTenant(id: string) {
    try {
      // First, delete related documents
      const { error: docError } = await supabase
        .from('tenant_documents')
        .delete()
        .eq('tenant_id', id);

      if (docError) throw docError;

      // Delete related payments
      const { error: paymentsError } = await supabase
        .from('payments')
        .delete()
        .eq('tenant_id', id);

      if (paymentsError) throw paymentsError;

      // Delete related bills
      const { error: billsError } = await supabase
        .from('bills')
        .delete()
        .eq('tenant_id', id);

      if (billsError) throw billsError;

      // Get property ID before deleting tenant
      const { data: tenantData } = await supabase
        .from('tenants')
        .select('property_id')
        .eq('id', id)
        .single();

      // Finally delete the tenant
      const { error: tenantError } = await supabase
        .from('tenants')
        .delete()
        .eq('id', id);

      if (tenantError) throw tenantError;

      // Update property status to Vacant
      if (tenantData?.property_id) {
        const { error: propertyError } = await supabase
          .from('properties')
          .update({ status: 'Vacant' })
          .eq('id', tenantData.property_id);

        if (propertyError) throw propertyError;
      }

      return { success: true };
    } catch (err) {
      console.error('Error deleting tenant:', err);
      throw new Error(`Failed to delete tenant: ${err.message}`);
    }
  },

  // ...existing code...
};
