import { useState, useEffect } from 'react';
import { supabase } from '../services/supabase.ts';

export const useDashboard = () => {
  const [pendingBills, setPendingBills] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const { data, error } = await supabase
        .from('bills')
        .select('*')
        .in('status', ['Unpaid', 'Partial'])
        .order('due_date', { ascending: true });

      if (error) throw error;
      setPendingBills(data || []);
    } catch (err) {
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  return {
    pendingBills,
    loading,
    error,
  };
};