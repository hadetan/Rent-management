import React, { useState } from 'react';
import { PaymentWithDetails } from '../../types/payment';
import Receipt from './Receipt';
import { receiptService } from '../../services/receiptService';

interface PaymentListProps {
  payments: PaymentWithDetails[];
  onDelete: (id: string, billId: string) => Promise<void>;
}

const PaymentList: React.FC<PaymentListProps> = ({ payments, onDelete }) => {
  const [selectedPayment, setSelectedPayment] = useState<PaymentWithDetails | null>(null);

  const handlePrintReceipt = () => {
    if (selectedPayment) {
      receiptService.printReceipt(selectedPayment);
    }
  };

  return (
    <>
      <div className="payment-list">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Tenant</th>
              <th>Property</th>
              <th>Amount</th>
              <th>Mode</th>
              <th>Collected By</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {payments.map((payment) => (
              <tr key={payment.id}>
                <td>{new Date(payment.payment_date).toLocaleDateString()}</td>
                <td>{payment.tenant.full_name}</td>
                <td>{payment.property.name}</td>
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default PaymentList;
