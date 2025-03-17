import React from 'react';
import { Link } from 'react-router-dom';
import { formatDate } from '../../utils/formatters.ts';

interface LeaseEnding {
  tenant_id: string;
  tenant_name: string;
  property_name: string;
  end_date: string;
  days_remaining: number;
}

interface LeaseEndingAlertsProps {
  leases: LeaseEnding[];
}

const LeaseEndingAlerts: React.FC<LeaseEndingAlertsProps> = ({ leases = [] }) => {
  const sortedLeases = [...leases].sort((a, b) => a.days_remaining - b.days_remaining);

  return (
    <div className="dashboard-card lease-alerts">
      <h3>Upcoming Lease Endings</h3>
      <div className="lease-list">
        {sortedLeases.map((lease) => (
          <div key={lease.tenant_id} className="lease-alert-item">
            <div className="lease-alert-header">
              <span className={`days-remaining ${lease.days_remaining <= 30 ? 'urgent' : ''}`}>
                {lease.days_remaining} days remaining
              </span>
            </div>
            <div className="lease-alert-body">
              <p className="tenant-name">{lease.tenant_name}</p>
              <p className="property-name">{lease.property_name}</p>
              <p className="end-date">Ends: {formatDate(lease.end_date)}</p>
            </div>
            <div className="lease-alert-actions">
              <Link to={`/tenants/${lease.tenant_id}`} className="btn-outline">
                View Details
              </Link>
            </div>
          </div>
        ))}
        {leases.length === 0 && (
          <p className="no-data">No upcoming lease endings</p>
        )}
      </div>
    </div>
  );
};

export default LeaseEndingAlerts;
