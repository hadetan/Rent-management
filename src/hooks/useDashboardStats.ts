import { useState, useEffect } from 'react';
import { supabase } from '../services/supabase.ts';
import { DashboardStats } from '../types/dashboard.ts';

export const useDashboardStats = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    async function fetchDashboardStats() {
      try {
        const [properties, payments, tenants] = await Promise.all([
          supabase.from('properties').select('*'),
          supabase.from('payments').select('*'),
          supabase.from('tenants').select('*')
        ]);

        // Calculate statistics
        const totalProperties = properties.data?.length || 0;
        const occupiedProperties = properties.data?.filter(p => p.status === 'Rented').length || 0;
        const vacantProperties = totalProperties - occupiedProperties;

        // Calculate this month's collection
        const currentMonth = new Date().getMonth();
        const monthlyCollection = payments.data
          ?.filter(p => new Date(p.payment_date).getMonth() === currentMonth)
          .reduce((sum, payment) => sum + payment.total_amount, 0) || 0;

        setStats({
          totalProperties,
          occupiedProperties,
          vacantProperties,
          monthlyCollection,
          rentCollection: calculateRentCollection(payments.data || []),
          propertyStatus: calculatePropertyStatus(properties.data || []),
          recentPayments: (payments.data || []).slice(0, 5)
        });
      } catch (err) {
        setError(err as Error);
      } finally {
        setLoading(false);
      }
    }

    fetchDashboardStats();
  }, []);

  return { stats, loading, error };
};

// Helper functions
function calculateRentCollection(payments: any[]) {
  // Group payments by month
  return payments.reduce((acc, payment) => {
    const month = new Date(payment.payment_date).toLocaleString('default', { month: 'short' });
    acc[month] = (acc[month] || 0) + payment.total_amount;
    return acc;
  }, {});
}

function calculatePropertyStatus(properties: any[]) {
  return {
    rented: properties.filter(p => p.status === 'Rented').length,
    vacant: properties.filter(p => p.status === 'Vacant').length
  };
}
