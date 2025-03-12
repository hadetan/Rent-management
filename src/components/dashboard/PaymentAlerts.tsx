import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert } from '../../types/alert.ts';
import { formatCurrency } from '../../utils/formatters.ts';

interface PaymentAlertsProps {
  alerts: Alert[];
}

const PaymentAlerts: React.FC<PaymentAlertsProps> = ({ alerts }) => {
  const navigate = useNavigate();

  const handleRecordPayment = (tenantId: string) => {
    navigate('/payments', { 
      state: { 
        openPaymentForm: true,
        selectedTenantId: tenantId 
      }
    });
  };

  if (alerts.length === 0) {
    return null;
  }

  return (
    <div className="alerts-section">
      <h2>Payment Alerts</h2>
      <div className="alerts-list">
        {alerts.map((alert) => (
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
            </div>
            <div className="alert-footer">
              <button 
                className="btn-primary"
                onClick={() => handleRecordPayment(alert.tenant_id)}
              >
                Record Payment
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PaymentAlerts;
