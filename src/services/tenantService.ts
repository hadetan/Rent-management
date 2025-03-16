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

  async deboardTenant(id: string, settlementData: any) {
    try {
      // Start a transaction by using .from().insert() multiple times before committing
      const { data: settlement, error: settlementError } = await supabase
        .from('tenant_settlements')
        .insert([{
          tenant_id: id,
          property_id: settlementData.property_id,
          total_amount: settlementData.total_amount,
          paid_amount: settlementData.paid_amount,
          outstanding_amount: settlementData.outstanding_amount,
          security_deposit: settlementData.security_deposit,
          additional_payment: settlementData.additional_payment,
          settlement_date: settlementData.settlement_date,
          settlement_notes: settlementData.settlement_notes,
          status: settlementData.outstanding_amount > 0 ? 'Pending' : 'Cleared'
        }])
        .select();

      if (settlementError) throw settlementError;

      // Update tenant status to Inactive
      const { error: tenantError } = await supabase
        .from('tenants')
        .update({ status: 'Inactive' })
        .eq('id', id);

      if (tenantError) throw tenantError;

      // Update property status to Vacant
      const { error: propertyError } = await supabase
        .from('properties')
        .update({ status: 'Vacant' })
        .eq('id', settlementData.property_id);

      if (propertyError) throw propertyError;

      // Update bills status to Cancelled
      const { error: billsError } = await supabase
        .from('bills')
        .update({ status: 'Cancelled' })
        .eq('tenant_id', id)
        .eq('status', 'Due');

      if (billsError) throw billsError;

      return { success: true, data: settlement };
    } catch (err: any) {
      console.error('Error in deboardTenant:', err);
      throw err;
    }
  },

  async getOutstandingSettlements() {
    try {
      const { data, error } = await supabase
        .from('tenant_settlements')
        .select(`
          *,
          tenant:tenants (
            id,
            full_name,
            phone,
            email
          ),
          property:properties (
            id,
            name
          )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      console.log('Settlements data:', data); // Debug log
      return data || [];
    } catch (err) {
      console.error('Error in getOutstandingSettlements:', err);
      throw err;
    }
  }
};
