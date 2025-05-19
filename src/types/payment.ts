export type PaymentMode = 'Cash' | 'Online' | 'Other';
export type PaymentTo = 'Ahamad' | 'Rehan' | 'Irfan' | 'Salman' | 'Asad' | 'Other';
export type BillStatus = 'Unpaid' | 'Paid' | 'Partial' | 'Cancelled';

export interface Bill {
  id: string;
  month: string;
  status: BillStatus;
  tenant_id: string;
  property_id: string;
  amount: number;
  due_date: string;
  payment_date?: string;
  created_at: string;
  updated_at: string;
  paid_amount?: number;
}

export interface Payment {
  id: string;
  bill_id: string;
  tenant_id: string;
  property_id: string;
  total_amount: number;
  gst_amount: number;
  payment_date: string;
  payment_mode: PaymentMode;
  payment_to: PaymentTo;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface PaymentWithDetails extends Payment {
  tenant: { full_name: string };
  property: { name: string };
  bill: { month: string };
}
