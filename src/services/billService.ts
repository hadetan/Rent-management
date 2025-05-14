import { supabase } from './supabase.ts';
import { Bill, BillStatus, BillFormData } from '../types/bill.ts';

export const billService = {
  async fetchBills() {
    const { data, error } = await supabase
      .from('bills')
      .select(`
        *,
        tenant:tenants (
          id,
          full_name
        ),
        property:properties (
          id,
          name
        )
      `)
      .order('due_date', { ascending: false })  // Primary sort by due date
      .order('created_at', { ascending: false }); // Secondary sort by creation time

    if (error) throw error;
    return data;
  },

  async getBillById(id: string) {
    const { data, error } = await supabase
      .from('bills')
      .select(`
        *,
        tenant:tenants(id, full_name),
        property:properties(id, name)
      `)
      .eq('id', id)
      .single();

    if (error) {
      throw new Error(`Error fetching bill: ${error.message}`);
    }

    return data as Bill;
  },

  async createBill(billData: BillFormData) {
    // If bill is marked as Paid, set paid_amount to full amount
    const billToCreate = {
      ...billData,
      paid_amount: billData.status === 'Paid' ? billData.amount : 0
    };

    const { data, error } = await supabase
      .from('bills')
      .insert([billToCreate])
      .select()
      .single();

    if (error) {
      throw new Error(`Error creating bill: ${error.message}`);
    }

    return data as Bill;
  },

  async updateBillStatus(id: string, status: BillStatus) {
    const updates = {
      status,
      ...(status === 'Completed' ? { payment_date: new Date().toISOString() } : {})
    };

    const { data, error } = await supabase
      .from('bills')
      .update(updates)
      .eq('id', id)
      .select(`
        *,
        tenant:tenants(id, full_name),
        property:properties(id, name)
      `)
      .single();

    if (error) {
      throw new Error(`Error updating bill status: ${error.message}`);
    }

    return data as Bill;
  },

  async deleteBill(id: string) {
    try {
      // First delete related payments
      const { error: paymentsError } = await supabase
        .from('payments')
        .delete()
        .eq('bill_id', id);

      if (paymentsError) {
        throw new Error(`Error deleting related payments: ${paymentsError.message}`);
      }

      // Then delete the bill
      const { error: billError } = await supabase
        .from('bills')
        .delete()
        .eq('id', id);

      if (billError) {
        throw new Error(`Error deleting bill: ${billError.message}`);
      }
    } catch (err) {
      throw new Error(`Error in delete operation: ${err.message}`);
    }
  },

  async generateMonthlyBills() {
    // Get all active tenants
    const { data: tenants, error: tenantsError } = await supabase
      .from('tenants')
      .select('*')
      .eq('status', 'Active');

    if (tenantsError) {
      throw new Error(`Error fetching tenants: ${tenantsError.message}`);
    }

    const today = new Date();
    const month = today.toLocaleString('default', { month: 'long' });
    const year = today.getFullYear();
    const monthYear = `${month} ${year}`;

    // Check for existing bills for this month
    const { data: existingBills, error: checkError } = await supabase
      .from('bills')
      .select('tenant_id')
      .eq('month', monthYear);

    if (checkError) {
      throw new Error(`Error checking existing bills: ${checkError.message}`);
    }

    // Filter out tenants who already have bills for this month
    const existingTenantIds = new Set(existingBills?.map(bill => bill.tenant_id));
    const tenantsNeedingBills = tenants?.filter(tenant => !existingTenantIds.has(tenant.id));

    if (!tenantsNeedingBills?.length) {
      return { message: 'No new bills to generate', count: 0 };
    }

    // Generate new bills
    const newBills = tenantsNeedingBills.map(tenant => ({
      month: monthYear,
      status: 'Due' as BillStatus,
      tenant_id: tenant.id,
      property_id: tenant.property_id,
      amount: tenant.monthly_rent,
      due_date: new Date(year, today.getMonth(), tenant.payment_due_date)
        .toISOString()
        .split('T')[0],
    }));

    const { error: insertError } = await supabase
      .from('bills')
      .insert(newBills);

    if (insertError) {
      throw new Error(`Error generating bills: ${insertError.message}`);
    }

    return {
      message: 'Bills generated successfully',
      count: newBills.length
    };
  }
};
