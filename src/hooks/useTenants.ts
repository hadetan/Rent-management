import { useState, useEffect } from 'react';
import { supabase } from '../services/supabase.ts';
import { Tenant, TenantFormData } from '../types/tenant';

export const useTenants = () => {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    fetchTenants();
  }, []);

  const fetchTenants = async () => {
    try {
      const { data, error } = await supabase
        .from('tenants')
        .select(`
          *,
          property:properties(name)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTenants(data || []);
    } catch (err) {
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  const addTenant = async (tenantData: TenantFormData) => {
    try {
      const { data, error } = await supabase
        .from('tenants')
        .insert([tenantData])
        .select()
        .single();

      if (error) throw error;
      setTenants([data, ...tenants]);
      return data;
    } catch (err) {
      throw err;
    }
  };

  const updateTenant = async (id: string, tenantData: TenantFormData) => {
    try {
      const { data, error } = await supabase
        .from('tenants')
        .update(tenantData)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      setTenants(tenants.map(t => t.id === id ? data : t));
      return data;
    } catch (err) {
      throw err;
    }
  };

  const deleteTenant = async (id: string) => {
    try {
      const { error } = await supabase
        .from('tenants')
        .delete()
        .eq('id', id);

      if (error) throw error;
      setTenants(tenants.filter(t => t.id !== id));
    } catch (err) {
      throw err;
    }
  };

  return {
    tenants,
    loading,
    error,
    addTenant,
    updateTenant,
    deleteTenant,
  };
};
