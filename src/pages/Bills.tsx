import React, { useState } from 'react';
import BillList from '../components/bills/BillList.tsx';
import BillForm from '../components/bills/BillForm.tsx';
import { useBills } from '../hooks/useBills.ts';
import LoadingSpinner from '../components/shared/LoadingSpinner.tsx';
import ErrorMessage from '../components/shared/ErrorMessage.tsx';
import '../styles/Bills.css';

const Bills: React.FC = () => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const { bills, loading, error, updateBill, refresh } = useBills();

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
      <div className="bills-header bill-filters">
        <h1>Bills</h1>
        <button className="btn-primary" onClick={() => setIsFormOpen(true)}>
          Create Bill
        </button>
      </div>

      <div className="bill-filters">
        <div className="filter-group">
          <label>Filter by Month:</label>
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
          >
            <option value="all">All Months</option>
            <option value="1">January</option>
            <option value="2">February</option>
            <option value="3">March</option>
            <option value="4">April</option>
            <option value="5">May</option>
            <option value="6">June</option>
            <option value="7">July</option>
            <option value="8">August</option>
            <option value="9">September</option>
            <option value="10">October</option>
            <option value="11">November</option>
            <option value="12">December</option>
          </select>
        </div>

        <div className="filter-group">
          <label>Filter by Status:</label>
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="Paid">Paid</option>
            <option value="Unpaid">Unpaid</option>
            <option value="Partial">Partial</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      <BillList
        bills={bills}
        onUpdate={updateBill}
        onRefresh={refresh}
        monthFilter={selectedMonth}
        statusFilter={selectedStatus}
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
