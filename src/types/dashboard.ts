export interface DashboardStats {
  totalProperties: number;
  occupiedProperties: number;
  vacantProperties: number;
  monthlyCollection: number;
  rentCollection: {
    collected: Record<string, number>;
    pending: Record<string, number>;
  };
  propertyStatus: {
    rented: number;
    vacant: number;
  };
  recentPayments: Payment[];
  upcomingLeaseEndings: Array<{
    tenant_id: string;
    tenant_name: string;
    property_name: string;
    end_date: string;
    days_remaining: number;
  }>;
}

export interface Payment {
  id: string;
  payment_date: string;
  total_amount: number;
  payment_mode: 'Cash' | 'Online' | 'Other';
  tenant_id: string;
  property_id: string;
}
