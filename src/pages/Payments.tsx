import React, { useState, useEffect, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import PaymentList from '../components/payments/PaymentList.tsx';
import PaymentForm from '../components/payments/PaymentForm.tsx';
import SettlementsTab from '../components/payments/Settlements.tsx';
import { usePayments } from '../hooks/usePayments.ts';
import '../styles/Payments.css';
import LoadingSpinner from '../components/shared/LoadingSpinner.tsx';
import ErrorMessage from '../components/shared/ErrorMessage.tsx';

const Payments: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'payments' | 'settlements'>('payments');
  const location = useLocation();
  const navigate = useNavigate();
  const [isFormOpen, setIsFormOpen] = useState(() => {
    // Initialize form state based on navigation state
    return location.state?.openPaymentForm || false;
  });
  const { payments, loading, error, addPayment } = usePayments();

  const handleInitialRouting = useCallback(() => {
    if (location.pathname === '/payments' && location.state?.initialData) {
      setIsFormOpen(true);
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.pathname, location.state, navigate]);

  useEffect(() => {
    handleInitialRouting();
  }, [handleInitialRouting]);

  return (
    <div className="payments-page">
      {/* <div className="payments-header"> */}
        {/* <h1>{activeTab === 'payments' ? 'Payments' : 'Settlements'}</h1> */}
        <div className="header-actions">
          <div className="tabs-container">
            <button 
              className={`tab-button ${activeTab === 'payments' ? 'active' : ''}`}
              onClick={() => setActiveTab('payments')}
            >
              Payments
            </button>
            <button 
              className={`tab-button ${activeTab === 'settlements' ? 'active' : ''}`}
              onClick={() => setActiveTab('settlements')}
            >
              Settlements
            </button>
          </div>
        {/* </div> */}
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : error ? (
        <ErrorMessage message={error} />
      ) : (
        <div className="tab-content">
          {activeTab === 'payments' ? (
            <>
            {activeTab === 'payments' && (
              <div className="payments-header">
              <h2>Payments</h2>
              <button className="btn-primary" onClick={() => setIsFormOpen(true)}>
                + Record Payment
              </button>
            </div>
            )}
              <PaymentList payments={payments} />
              {isFormOpen && (
                <PaymentForm 
                  onClose={() => setIsFormOpen(false)} 
                  onSubmit={addPayment} 
                />
              )}
            </>
          ) : (
            <SettlementsTab />
          )}
        </div>
      )}
    </div>
  );
};

export default Payments;
