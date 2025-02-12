import React, { useState } from 'react';
import PaymentList from '../components/payments/PaymentList.tsx';
import PaymentForm from '../components/payments/PaymentForm.tsx';
import { usePayments } from '../hooks/usePayments.ts';
import '../styles/Payments.css';

const Payments = () => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const { payments, loading, error, addPayment, deletePayment } = usePayments();

  const handleAddNew = () => {
    setIsFormOpen(true);
  };

  const handleClose = () => {
    setIsFormOpen(false);
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error loading payments</div>;

  return (
    <div className="payments-page">
      <div className="payments-header">
        <h1>Payments</h1>
        <button className="btn-primary" onClick={handleAddNew}>
          Record Payment
        </button>
      </div>

      <PaymentList
        payments={payments}
        onDelete={deletePayment}
      />

      {isFormOpen && (
        <PaymentForm
          onSubmit={addPayment}
          onClose={handleClose}
        />
      )}
    </div>
  );
};

export default Payments;
