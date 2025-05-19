import { supabase } from './supabase.ts';
import { Alert } from '../types/alert.ts';

export const alertService = {
  async getPaymentAlerts(): Promise<Alert[]> {
    const today = new Date();
    const alerts: Alert[] = [];

    // Get all active tenants with their bills
    const { data: bills, error } = await supabase
      .from('bills')
      .select(`
        *,
        tenants!inner(
          id,
          full_name,
          payment_due_date
        ),
        properties!inner(
          id,
          name
        )
      `)
      .in('status', ['Unpaid', 'Partial'])  // Include partial payments
      .order('due_date');

    if (error) throw error;

    bills?.forEach(bill => {
      const dueDate = new Date(bill.due_date);
      const daysUntilDue = Math.ceil((dueDate.getTime() - today.getTime()) / (1000 * 3600 * 24));

      // Payment is overdue
      if (daysUntilDue < 0) {
        alerts.push({
          id: `overdue-${bill.id}`,
          type: 'payment_overdue',
          message: `Payment overdue by ${Math.abs(daysUntilDue)} days`,
          due_date: bill.due_date,
          tenant_id: bill.tenant_id,
          property_id: bill.property_id,
          tenant_name: bill.tenants.full_name,
          property_name: bill.properties.name,
          amount: bill.amount,
          bill_id: bill.id,
          paid_amount: bill.paid_amount || 0,
          days_remaining: daysUntilDue
        });
      }
      // Payment due in next 5 days
      else if (daysUntilDue <= 5) {
        alerts.push({
          id: `due-${bill.id}`,
          type: 'payment_due',
          message: `Payment due in ${daysUntilDue} days`,
          due_date: bill.due_date,
          tenant_id: bill.tenant_id,
          property_id: bill.property_id,
          tenant_name: bill.tenants.full_name,
          property_name: bill.properties.name,
          amount: bill.amount,
          bill_id: bill.id,
          days_remaining: daysUntilDue
        });
      }
    });

    return alerts;
  }
};
