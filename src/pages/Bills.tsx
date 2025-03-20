import React, { useState } from 'react';
import BillList from '../components/bills/BillList.tsx';
import BillForm from '../components/bills/BillForm.tsx';
import { useBills } from '../hooks/useBills.ts';
import LoadingSpinner from '../components/shared/LoadingSpinner.tsx';
import ErrorMessage from '../components/shared/ErrorMessage.tsx';
import '../styles/Bills.css';

const Bills: React.FC = () => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const { bills, loading, error, updateBill, deleteBill, refresh } = useBills();

  const handleFormClose = async (shouldRefresh: boolean = false) => {
    setIsFormOpen(false);
    if (shouldRefresh) {
      await refresh(); // Only refresh if explicitly requested
    }
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error.message} />;

  return (
    <div className="bills-page">
      <div className="bills-header">
        <h1>Bills</h1>
        <button className="btn-primary" onClick={() => setIsFormOpen(true)}>
          Create Bill
        </button>
      </div>

      <BillList
        bills={bills}
        onUpdate={updateBill}
        onDelete={deleteBill}
      />

      {isFormOpen && (
        <BillForm
          onClose={handleFormClose}
        />
      )}
    </div>
  );
};

export default Bills;
