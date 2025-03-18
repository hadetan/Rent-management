import { supabase } from './supabase.ts';

export const paymentService = {
  async fetchPayments() {
    const { data, error } = await supabase
      .from('payments')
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
      .order('payment_date', { ascending: false })
      .order('created_at', { ascending: false }); // Secondary sort by creation time

    if (error) throw error;
    return data;
  },

  // ...rest of existing code...
};
