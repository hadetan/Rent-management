export type MaintenanceType = 'Repair' | 'Renovation' | 'Regular' | 'Emergency' | 'Other';
export type MaintenanceStatus = 'Pending' | 'In Progress' | 'Completed' | 'Cancelled';

export interface MaintenanceRecord {
  id: string;
  property_id: string;
  maintenance_type: MaintenanceType;
  description: string;
  cost: number;
  start_date: string;
  end_date?: string;
  status: MaintenanceStatus;
  vendor_details?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface MaintenanceFormData extends Omit<MaintenanceRecord, 'id' | 'created_at' | 'updated_at'> {}
