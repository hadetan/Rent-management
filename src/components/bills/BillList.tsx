import React, { useState, useCallback } from 'react';
import { Bill } from '../../types/bill.ts';
import { formatCurrency, formatDate } from '../../utils/formatters.ts';
import PaymentForm from '../payments/PaymentForm.tsx';

interface BillListProps {
  bills: Bill[];
  onUpdate: (id: string, status: Bill['status']) => Promise<void>;
}

const BillList: React.FC<BillListProps> = ({ bills, onUpdate }) => {
  const [filterMonth, setFilterMonth] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<string>('');
  const [isRefetching, setIsRefetching] = useState(false);
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [selectedBillData, setSelectedBillData] = useState<Bill | null>(null);

  // Sort bills before filtering
  const sortedBills = [...bills].sort((a, b) => {
    // First compare by due date
    const dateComparison = new Date(b.due_date).getTime() - new Date(a.due_date).getTime();
    if (dateComparison !== 0) return dateComparison;
    
    // If due dates are same, compare by creation time
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });

  const filteredBills = sortedBills.filter(bill => {
    const matchesMonth = !filterMonth || bill.month.includes(filterMonth);
    const matchesStatus = !filterStatus || bill.status === filterStatus;
    return matchesMonth && matchesStatus;
  });

  const getStatusClass = (status: Bill['status']) => {
    switch (status) {
      case 'Paid':
        return 'status-paid';
      case 'Unpaid':
        return 'status-unpaid';
      case 'Partial':
        return 'status-partial';
      case 'Cancelled':
        return 'status-cancelled';
      default:
        return '';
    }
  };

  const handleStatusChange = async (billId: string, newStatus: Bill['status']) => {
    if (window.confirm(`Are you sure you want to cancel this bill?`)) {
      try {
        await onUpdate(billId, newStatus);
      } catch (error) {
        console.error('Error updating bill status:', error);
        alert('Failed to update bill status');
      }
    }
  };

  const months = [...new Set(bills.map(bill => bill.month))];

  return (
    <div className="bills-container">
      {/* Add loading indicator */}
      {isRefetching && (
        <div className="refetch-indicator">
          Updating...
        </div>
      )}

      <div className="bill-list">
        <div className="bill-filters">
          <div className="filter-group">
            <label>Month:</label>
            <select
              value={filterMonth}
              onChange={(e) => setFilterMonth(e.target.value)}
            >
              <option value="">All Months</option>
              {months.map(month => (
                <option key={month} value={month}>{month}</option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label>Status:</label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="">All Status</option>
              <option value="Due">Due</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        <div className="table-responsive">
          <table className="bill-table">
            <thead>
              <tr>
                <th>Month</th>
                <th>Tenant</th>
                <th>Property</th>
                <th>Amount</th>
                <th>Due Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredBills.map((bill) => (
                <tr key={bill.id}>
                  <td>{formatDate(bill.month)}</td>
                  <td>{bill.tenant?.full_name}</td>
                  <td>{bill.property?.name}</td>
                  <td>
                    {formatCurrency(bill.amount)}
                    {bill.status === 'Partial' && (
                      <div className="paid-amount">
                        Paid: {formatCurrency(bill.paid_amount)}
                        <br />
                        Remaining: {formatCurrency(bill.amount - bill.paid_amount)}
                      </div>
                    )}
                  </td>
                  <td>{formatDate(bill.due_date)}</td>
                  <td>
                    <span className={`status-badge ${getStatusClass(bill.status)}`}>
                      {bill.status}
                    </span>
                  </td>
                  <td>
                    <div className="bill-actions">
                      <button
                        className="btn-warning"
                        onClick={() => handleStatusChange(bill.id, 'Cancelled')}
                        disabled={['Paid', 'Cancelled'].includes(bill.status)}
                      >
                        Cancel
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredBills.length === 0 && (
            <div className="no-bills">
              <p>No bills found matching the selected filters.</p>
            </div>
          )}
        </div>
      </div>

      {showPaymentForm && (
        <PaymentForm
          initialData={selectedBillData}
          onClose={() => setShowPaymentForm(false)}
          onRefetch={handleRefetch}
        />
      )}
    </div>
  );
};

export default BillList;
