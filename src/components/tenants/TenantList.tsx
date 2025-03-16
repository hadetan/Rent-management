import React, { useState } from 'react';
import { Tenant } from '../../types/tenant';
import { Link } from 'react-router-dom';
import SettlementModal from './SettlementModal.tsx';
import { tenantService } from '../../services/tenantService.ts';

interface TenantListProps {
  tenants: Tenant[];
  onEdit: (tenant: Tenant) => void;
  onDelete: (id: string) => Promise<void>;
}

const TenantList: React.FC<TenantListProps> = ({ tenants, onEdit, onDelete }) => {
  const [selectedTenant, setSelectedTenant] = useState<Tenant | null>(null);

  const truncateText = (text: string, maxLength: number = 25) => {
    return text.length > maxLength ? `${text.substring(0, maxLength)}...` : text;
  };

  return (
    <div className="tenant-list">
      {tenants.map((tenant) => (
        <div key={tenant.id} className="tenant-card">
          <div className="tenant-header">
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
            <p>🏠 {(tenant as any).property?.name}</p>
            <p>💰 Monthly Rent: ₹{tenant.monthly_rent}</p>
            <p>📅 Due Date: {tenant.payment_due_date}</p>
          </div>

          <div className="tenant-dates">
            <span>Start: {new Date(tenant.start_date).toLocaleDateString()}</span>
            {tenant.end_date && (
              <span>End: {new Date(tenant.end_date).toLocaleDateString()}</span>
            )}
          </div>

          <div className="tenant-actions">
            <Link to={`/tenants/${tenant.id}`} className="btn-primary">
              View Details
            </Link>
            <button onClick={() => onEdit(tenant)} className="btn-secondary">
              Edit
            </button>
            <button 
              onClick={() => setSelectedTenant(tenant)}
              className="btn-warning"
            >
              Deboard
            </button>
            <button 
              onClick={() => {
                if (window.confirm('Are you sure you want to delete this tenant?')) {
                  onDelete(tenant.id);
                }
              }} 
              className="btn-delete"
            >
              Delete
            </button>
          </div>
        </div>
      ))}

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
