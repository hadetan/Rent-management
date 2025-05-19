export type AlertType = 'payment_due' | 'payment_overdue' | 'lease_ending';

export interface Alert {
  id: string;
  type: AlertType;
  message: string;
  due_date: string;
  tenant_id: string;
  property_id: string;
  tenant_name: string;
  property_name: string;
  bill_id: string;
  amount: number;
  paid_amount?: number;
  days_remaining?: number;
}
