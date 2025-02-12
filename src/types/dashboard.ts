export interface DashboardStats {
  totalProperties: number;
  occupiedProperties: number;
  vacantProperties: number;
  monthlyCollection: number;
  rentCollection: Record<string, number>;
  propertyStatus: {
    rented: number;
    vacant: number;
  };
  recentPayments: Payment[];
}

export interface Payment {
  id: string;
  payment_date: string;
  total_amount: number;
  payment_mode: 'Cash' | 'Online' | 'Other';
  tenant_id: string;
  property_id: string;
}
