import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../services/supabase.ts';
import { Tenant } from '../types/tenant';

export const useTenants = () => {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tenantsWithDeboarding, setTenantsWithDeboarding] = useState<Record<string, boolean>>({});

  const fetchTenants = useCallback(async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('tenants')
        .select(`
          *,
          property:properties (
            id,
            name,
            address
          )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTenants(data || []);

      // Fetch deboarding eligibility in the same call
      const tenantsWithDeboard = (data || []).reduce((acc: Record<string, boolean>, tenant) => {
        acc[tenant.id] = tenant.status === 'Active';
        return acc;
      }, {});
      setTenantsWithDeboarding(tenantsWithDeboard);

    } catch (error: any) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const addTenant = async (tenantData: Tenant) => {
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

  const updateTenant = async (id: string, tenantData: Tenant) => {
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

  const deboardTenant = async (settlementData: any) => {
    try {
      // Insert settlement record
      const { error: settlementError } = await supabase
        .from('tenant_settlements')
        .insert([settlementData]);

      if (settlementError) throw settlementError;

      // Update tenant status
      const { error: tenantError } = await supabase
        .from('tenants')
        .update({
          status: 'Inactive',
          deboarding_date: new Date().toISOString().split('T')[0]
        })
        .eq('id', settlementData.tenant_id);

      if (tenantError) throw tenantError;

      // Update property status
      const { error: propertyError } = await supabase
        .from('properties')
        .update({ status: 'Vacant' })
        .eq('id', settlementData.property_id);

      if (propertyError) throw propertyError;

      // Refetch tenants to update the UI
      await fetchTenants();

    } catch (error: any) {
      throw new Error(error.message);
    }
  };

  useEffect(() => {
    fetchTenants();
  }, [fetchTenants]);

  return {
    tenants,
    loading,
    error,
    tenantsWithDeboarding,
    addTenant,
    updateTenant,
    deleteTenant,
    deboardTenant,
    fetchTenants  // Export this function
  };
};
