export type TenantStatus = 'Active' | 'Inactive';

export interface Tenant {
  property?: {
    name: string;
    [key: string]: any;
  };
  id: string;
  full_name: string;
  phone: string;
  email: string;
  emergency_contact: string;
  aadhar_no: string;
  pan_no: string;
  start_date: string;
  end_date: string;
  monthly_rent: number;
  security_deposit: number;
  payment_due_date: number;
  property_id: string;
  status: TenantStatus;
  notes?: string;
  created_at: string;
  updated_at: string;
}


export interface TenantFormData extends Omit<Tenant, 'id' | 'created_at' | 'updated_at'> {
  id?: string;
}
