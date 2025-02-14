import React from 'react';
import { Tenant } from '../../types/tenant';
import { Link } from 'react-router-dom';

interface TenantListProps {
  tenants: Tenant[];
  onEdit: (tenant: Tenant) => void;
  onDelete: (id: string) => Promise<void>;
}

const TenantList: React.FC<TenantListProps> = ({ tenants, onEdit, onDelete }) => {
  return (
    <div className="tenant-list">
      {tenants.map((tenant) => (
        <div key={tenant.id} className="tenant-card">
          <div className="tenant-header">
            <h3>{tenant.full_name}</h3>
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
    </div>
  );
};

export default TenantList;
