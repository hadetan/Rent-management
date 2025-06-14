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
  paid_amount: number;
  dueAmount?: number; // Calculated on the frontend
  created_at: string;
  updated_at: string;
  // Joined relations
  tenant: {
    id: string;
    full_name: string;
  };
  property: {
    id: string;
    name: string;
  };
}

export interface BillFormData {
  month: string;  
  status: BillStatus;
  tenant_id: string;
  property_id: string;
  amount: number;
  paid_amount: number;  // Add this field
  due_date: string;
  notes?: string;  // Add this property
}

export interface GenerateBillsOptions {
  month: string;
  year: number;
  due_date: string;
}
