import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert } from '../../types/alert.ts';
import { formatCurrency, formatDate } from '../../utils/formatters.ts';

interface AlertsProps {
  paymentAlerts: Alert[];
  leaseAlerts: Array<{
    tenant_id: string;
    tenant_name: string;
    property_name: string;
    end_date: string;
    days_remaining: number;
  }>;
}

const Alerts: React.FC<AlertsProps> = ({ paymentAlerts, leaseAlerts }) => {
  const navigate = useNavigate();

  const handleRecordPayment = (tenantId: string, alert: Alert) => {
    navigate('/payments', { 
      state: { 
        openPaymentForm: true,
        selectedTenantId: tenantId,
        prefilledData: {
          amount: alert.amount || 0,
          dueDate: alert.due_date
        }
      }
    });
  };

  if (paymentAlerts.length === 0 && leaseAlerts.length === 0) {
    return null;
  }

  return (
    <div className="alerts-section">
      <h2>Alerts</h2>
      <div className="alerts-list">
        {/* Payment Alerts */}
        {paymentAlerts.map((alert) => (
          <div 
            key={alert.id} 
            className={`alert-card ${alert.type === 'payment_overdue' ? 'alert-danger' : 'alert-warning'}`}
          >
            <div className="alert-header">
              <span className="alert-type">
                {alert.type === 'payment_overdue' ? '🚨 Overdue' : '⚠️ Due Soon'}
              </span>
              <span className="alert-amount">{formatCurrency(alert.amount || 0)}</span>
            </div>
            <div className="alert-body">
              <p>{alert.tenant_name}</p>
              <p className="alert-property">{alert.property_name}</p>
              <p className="alert-message">{alert.message}</p>
              <p className="alert-date">Due date: {formatDate(alert.due_date)}</p>
            </div>
            <div className="alert-footer">
              <button 
                className="btn-primary"
                onClick={() => handleRecordPayment(alert.tenant_id, alert)}
              >
                Record Payment
              </button>
            </div>
          </div>
        ))}

        {/* Lease Ending Alerts */}
        {leaseAlerts.map((lease) => (
          <div 
            key={lease.tenant_id} 
            className={`alert-card ${lease.days_remaining <= 30 ? 'alert-warning' : 'alert-info'}`}
          >
            <div className="alert-header">
              <span className="alert-type">📅 Lease Ending</span>
              <span className={`days-remaining ${lease.days_remaining <= 30 ? 'urgent' : ''}`}>
                {lease.days_remaining} days remaining
              </span>
            </div>
            <div className="alert-body">
              <p>{lease.tenant_name}</p>
              <p className="alert-property">{lease.property_name}</p>
              <p className="alert-date">End date: {formatDate(lease.end_date)}</p>
            </div>
            <div className="alert-footer">
              <button 
                className="btn-outline"
                onClick={() => navigate(`/tenants/${lease.tenant_id}`)}
              >
                View Details
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Alerts;
