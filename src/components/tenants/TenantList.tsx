import React, { useState, useEffect } from 'react';
import { Tenant } from '../../types/tenant';
import { Link, useNavigate } from 'react-router-dom';
import SettlementModal from './SettlementModal.tsx';
import { tenantService } from '../../services/tenantService.ts';
import { supabase } from '../../services/supabase.ts';
import { formatDate } from '../../utils/formatters.ts';

interface TenantListProps {
  tenants: Tenant[];
  onEdit: (tenant: Tenant) => void;
  onDelete: (id: string) => Promise<void>; // We'll keep the prop but won't use it
}

const TenantList: React.FC<TenantListProps> = ({ tenants, onEdit }) => {
  const [selectedTenant, setSelectedTenant] = useState<Tenant | null>(null);
  const [tenantBalances, setTenantBalances] = useState<Record<string, number>>({});
  const navigate = useNavigate();

  useEffect(() => {
    fetchTenantBalances();
  }, [tenants]);

  const fetchTenantBalances = async () => {
    for (const tenant of tenants) {
      // Get bills
      const { data: bills } = await supabase
        .from('bills')
        .select('amount')
        .eq('tenant_id', tenant.id);

      // Get regular payments (excluding settlement payments)
      const { data: payments } = await supabase
        .from('payments')
        .select('total_amount')
        .eq('tenant_id', tenant.id)
        .neq('payment_to', 'Settlement');

      // Get settlements to handle them separately
      const { data: settlements } = await supabase
        .from('tenant_settlements')
        .select('*')
        .eq('tenant_id', tenant.id)
        .order('created_at', { ascending: false });

      const totalBills = (bills || []).reduce((sum, bill) => sum + bill.amount, 0);
      const regularPayments = (payments || []).reduce((sum, payment) => sum + payment.total_amount, 0);
      
      // If there's a settlement, use its outstanding amount directly
      const latestSettlement = settlements?.[0];
      const balance = latestSettlement 
        ? latestSettlement.outstanding_amount 
        : totalBills - regularPayments;

      setTenantBalances(prev => ({
        ...prev,
        [tenant.id]: balance
      }));
    }
  };

  const groupedTenants = {
    active: tenants.filter(t => t.status === 'Active'),
    inactive: tenants.filter(t => t.status === 'Inactive')
  };

  const truncateText = (text: string, maxLength: number = 25) => {
    return text.length > maxLength ? `${text.substring(0, maxLength)}...` : text;
  };

  const renderPropertyInfo = (tenant: Tenant) => {
    if (tenant.status === 'Inactive') {
      return <p>🏠 Previously at: {(tenant as any).property?.name || 'Unknown'}</p>;
    }
    return <p>🏠 {(tenant as any).property?.name}</p>;
  };

  return (
    <div className="tenant-groups">
      <div className="tenant-group">
        <div className="group-header">
          <h2>Active Tenants ({groupedTenants.active.length})</h2>
        </div>
        <div className="tenant-list">
          {groupedTenants.active.map((tenant) => (
            <div key={tenant.id} className="tenant-card">
              <div 
                className="tenant-header"
                onClick={() => navigate(`/tenants/${tenant.id}`)}
                style={{ cursor: 'pointer' }}
              >
                <h3 className="truncate-text" title={tenant.full_name}>
                  {truncateText(tenant.full_name)}
                </h3>
                <span className={`status ${tenant.status.toLowerCase()}`}>
                  {tenant.status}
                </span>
              </div>
              
              <div className="tenant-details">
                <p>📞 {tenant.phone}</p>
                <p>📧 {tenant.email}</p>
                {renderPropertyInfo(tenant)}
                {tenant.status === 'Active' && (
                  <>
                    <p>💰 Monthly Rent: ₹{tenant.monthly_rent}</p>
                    <p>📅 Due Date: {tenant.payment_due_date}</p>
                  </>
                )}
              </div>

              <div className="tenant-dates">
                <span>Start: {formatDate(tenant.start_date)}</span>
                {tenant.end_date && (
                  <span>End: {formatDate(tenant.end_date)}</span>
                )}
              </div>

              <div className="tenant-actions">
                <button onClick={() => onEdit(tenant)} className="btn-secondary">
                  Edit
                </button>
                {console.log((tenantBalances[tenant.id]), tenant.full_name)}
                {tenantBalances[tenant.id] > 0 && (
                  <button 
                    onClick={() => setSelectedTenant(tenant)}
                    className="btn-warning"
                  >
                    {tenant.status === 'Active' ? 'Deboard' : 'Settle'}
                  </button>
                )}
              </div>
            </div>
          ))}
          {groupedTenants.active.length === 0 && (
            <div className="no-tenants">No active tenants found</div>
          )}
        </div>
      </div>

      <div className="tenant-group">
        <div className="group-header">
          <h2>Inactive Tenants ({groupedTenants.inactive.length})</h2>
        </div>
        <div className="tenant-list">
          {groupedTenants.inactive.map((tenant) => (
            <div key={tenant.id} className="tenant-card">
              <div 
                className="tenant-header"
                onClick={() => navigate(`/tenants/${tenant.id}`)}
                style={{ cursor: 'pointer' }}
              >
                <h3 className="truncate-text" title={tenant.full_name}>
                  {truncateText(tenant.full_name)}
                </h3>
                <span className={`status ${tenant.status.toLowerCase()}`}>
                  {tenant.status}
                </span>
              </div>
              
              <div className="tenant-details">
                <p>📞 {tenant.phone}</p>
                <p>📧 {tenant.email}</p>
                {renderPropertyInfo(tenant)}
                {tenant.status === 'Active' && (
                  <>
                    <p>💰 Monthly Rent: ₹{tenant.monthly_rent}</p>
                    <p>📅 Due Date: {tenant.payment_due_date}</p>
                  </>
                )}
              </div>

              <div className="tenant-dates">
                <span>Start: {formatDate(tenant.start_date)}</span>
                {tenant.end_date && (
                  <span>End: {formatDate(tenant.end_date)}</span>
                )}
              </div>

              <div className="tenant-actions">
                <button onClick={() => onEdit(tenant)} className="btn-secondary">
                  Edit
                </button>
                {console.log((tenantBalances[tenant.id]), tenant.full_name)}
                {tenantBalances[tenant.id] > 0 && (
                  <button 
                    onClick={() => setSelectedTenant(tenant)}
                    className="btn-warning"
                  >
                    {tenant.status === 'Active' ? 'Deboard' : 'Settle'}
                  </button>
                )}
              </div>
            </div>
          ))}
          {groupedTenants.inactive.length === 0 && (
            <div className="no-tenants">No inactive tenants found</div>
          )}
        </div>
      </div>

      {selectedTenant && (
        <SettlementModal
          tenant={selectedTenant}
          onClose={() => setSelectedTenant(null)}
          onDeboard={async (settlementData) => {
            try {
              await tenantService.deboardTenant(selectedTenant.id, settlementData);
              // Don't delete the tenant, just update their status
              window.location.reload(); // Refresh to show updated status
            } catch (error: any) {
              console.error('Error in settlement:', error);
              alert(error.message || 'Failed to process settlement');
            }
          }}
        />
      )}
    </div>
  );
};

export default TenantList;
