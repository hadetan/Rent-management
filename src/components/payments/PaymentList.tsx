import React, { useState } from 'react';
import { PaymentWithDetails } from '../../types/payment.ts';
import Receipt from './Receipt.tsx';
import { receiptService } from '../../services/receiptService.ts';
import { formatDate } from '../../utils/formatters.ts';

interface PaymentListProps {
  payments: PaymentWithDetails[];
  onDelete: (id: string, billId: string) => Promise<void>;
}

const sortPayments = (payments: PaymentWithDetails[]) => {
  return [...payments].sort((a, b) => {
    // Convert strings to Date objects for proper comparison
    const dateA = new Date(a.payment_date + (a.created_at ? `T${a.created_at.split('T')[1]}` : ''));
    const dateB = new Date(b.payment_date + (b.created_at ? `T${b.created_at.split('T')[1]}` : ''));
    return dateB.getTime() - dateA.getTime(); // Most recent first
  });
};

const truncateText = (text: string, maxLength: number = 25) => {
  return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
};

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
              <th>Collected&nbsp;By</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {sortPayments(payments).map((payment) => (
              <tr key={payment.id}>
                <td className="date-cell">{formatDate(payment.payment_date)}</td>
                <td 
                  className="name-cell" 
                  title={payment.tenant.full_name}
                  aria-label={payment.tenant.full_name}
                >
                  {truncateText(payment.tenant.full_name)}
                </td>
                <td 
                  className="name-cell"
                  title={payment.property.name}
                  aria-label={payment.property.name}
                >
                  {truncateText(payment.property.name)}
                </td>
                <td>₹{payment.total_amount}</td>
                <td>{payment.payment_mode}</td>
                <td>{payment.payment_to}</td>
                <td>
                  <div className="payment-actions">
                    <button
                      onClick={() => setSelectedPayment(payment)}
                      className="btn-view"
                    >
                      View Receipt
                    </button>
                    <button
                      className="btn-delete"
                      onClick={() => {
                        if (window.confirm('Are you sure you want to delete this payment?')) {
                          onDelete(payment.id, payment.bill_id);
                        }
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selectedPayment && (
        <Receipt
          payment={selectedPayment}
          onClose={() => setSelectedPayment(null)}
          onPrint={handlePrintReceipt}
        />
      )}
    </>
  );
};

export default PaymentList;
