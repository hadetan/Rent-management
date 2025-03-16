import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import PaymentList from '../components/payments/PaymentList.tsx';
import PaymentForm from '../components/payments/PaymentForm.tsx';
import SettlementsTab from '../components/payments/Settlements.tsx';
import { usePayments } from '../hooks/usePayments.ts';
import '../styles/Payments.css';
import LoadingSpinner from '../components/shared/LoadingSpinner.tsx';
import ErrorMessage from '../components/shared/ErrorMessage.tsx';

const Payments: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'payments' | 'settlements'>('payments');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const { payments, loading, error, addPayment, deletePayment } = usePayments();

  return (
    <div className="payments-page">
      <div className="payments-header">
        <h1>{activeTab === 'payments' ? 'Payments' : 'Settlements'}</h1>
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
          {activeTab === 'payments' && (
            <button className="btn-primary" onClick={() => setIsFormOpen(true)}>
              Record Payment
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : error ? (
        <ErrorMessage message={error} />
      ) : (
        <div className="tab-content">
          {activeTab === 'payments' ? (
            <>
              <PaymentList payments={payments} onDelete={deletePayment} />
              {isFormOpen && (
                <PaymentForm onClose={() => setIsFormOpen(false)} onSubmit={addPayment} />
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
