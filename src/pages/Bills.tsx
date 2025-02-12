import React, { useState } from 'react';
import BillList from '../components/bills/BillList.tsx';
import BillForm from '../components/bills/BillForm.tsx';
import { useBills } from '../hooks/useBills.ts';
import LoadingSpinner from '../components/shared/LoadingSpinner.tsx';
import ErrorMessage from '../components/shared/ErrorMessage.tsx';
import '../styles/Bills.css';

const Bills = () => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const { bills, loading, error, generateMonthlyBills, updateBill, deleteBill } = useBills();

  const handleGenerateBills = async () => {
    try {
      await generateMonthlyBills();
    } catch (err) {
      console.error('Error generating bills:', err);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error.message} />;

  return (
    <div className="bills-page">
      <div className="bills-header">
        <h1>Bills</h1>
        <div className="bills-actions">
          <button className="btn-secondary" onClick={handleGenerateBills}>
            Generate Monthly Bills
          </button>
          <button className="btn-primary" onClick={() => setIsFormOpen(true)}>
            Create Bill
          </button>
        </div>
      </div>

      <BillList
        bills={bills}
        onUpdate={updateBill}
        onDelete={deleteBill}
      />

      {isFormOpen && (
        <BillForm
          onClose={() => setIsFormOpen(false)}
        />
      )}
    </div>
  );
};

export default Bills;
