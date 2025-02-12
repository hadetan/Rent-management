import React from 'react';
import { Alert } from '../../types/alert.ts';
import { Link } from 'react-router-dom';
import { formatCurrency } from '../../utils/formatters.ts';

interface PaymentAlertsProps {
  alerts: Alert[];
}

const PaymentAlerts: React.FC<PaymentAlertsProps> = ({ alerts }) => {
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
              <Link to="/payments" className="btn-primary">Record Payment</Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PaymentAlerts;
