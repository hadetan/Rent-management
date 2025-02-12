export type BillStatus = 'Due' | 'Completed' | 'Cancelled';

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

export interface BillFormData extends Omit<Bill, 'id' | 'created_at' | 'updated_at' | 'tenant' | 'property'> {
  id?: string;
}

export interface GenerateBillsOptions {
  month: string;
  year: number;
  due_date: string;
}
