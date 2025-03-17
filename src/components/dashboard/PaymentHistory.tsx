import React from 'react';
import { Payment } from '../../types/dashboard';
import { formatDate } from '../../utils/formatters.ts';

interface PaymentHistoryProps {
  data: Payment[];
}

const PaymentHistory: React.FC<PaymentHistoryProps> = ({ data }) => {
  return (
    <div className="chart-container">
      <h3>Recent Payments</h3>
      <table className="payment-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Amount</th>
            <th>Mode</th>
          </tr>
        </thead>
        <tbody>
          {data.map((payment) => (
            <tr key={payment.id}>
              <td>{formatDate(payment.payment_date)}</td>
              <td>₹{payment.total_amount}</td>
              <td>{payment.payment_mode}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default PaymentHistory;
