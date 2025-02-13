import React, { useState, useEffect } from 'react';
import PaymentList from '../components/payments/PaymentList.tsx';
import PaymentForm from '../components/payments/PaymentForm.tsx';
import { usePayments } from '../hooks/usePayments.ts';
import '../styles/Payments.css';
import LoadingSpinner from '../components/shared/LoadingSpinner.tsx';
import ErrorMessage from '../components/shared/ErrorMessage.tsx';

const Payments: React.FC = () => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const { payments, loading, error, addPayment, deletePayment } = usePayments();

  const handleAddNew = () => {
    setIsFormOpen(true);
  };

  const handleClose = () => {
    setIsFormOpen(false);
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;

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
