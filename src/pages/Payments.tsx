import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import PaymentList from '../components/payments/PaymentList.tsx';
import PaymentForm from '../components/payments/PaymentForm.tsx';
import { usePayments } from '../hooks/usePayments.ts';
import '../styles/Payments.css';
import LoadingSpinner from '../components/shared/LoadingSpinner.tsx';
import ErrorMessage from '../components/shared/ErrorMessage.tsx';

const Payments: React.FC = () => {
  const location = useLocation();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedTenantId, setSelectedTenantId] = useState<string | null>(null);
  const { payments, loading, error, addPayment, deletePayment } = usePayments();

  const handleAddNew = () => {
    setIsFormOpen(true);
  };

  const handleClose = () => {
    setIsFormOpen(false);
  };

  useEffect(() => {
    const state = location.state as { openPaymentForm?: boolean; selectedTenantId?: string } | null;
    if (state?.openPaymentForm) {
      setIsFormOpen(true);
      setSelectedTenantId(state.selectedTenantId || null);
      // Clean up the navigation state
      window.history.replaceState({}, document.title);
    }
  }, [location]);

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
          initialTenantId={selectedTenantId}
          onSubmit={addPayment}
          onClose={handleClose}
        />
      )}
    </div>
  );
};

export default Payments;
