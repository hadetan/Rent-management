import React, { useState, useCallback } from 'react';
import { Bill } from '../../types/bill.ts';
import { formatCurrency, formatDate, formatMonthYear } from '../../utils/formatters.ts';
import PaymentForm from '../payments/PaymentForm.tsx';
import { useNavigate } from 'react-router-dom';

interface BillListProps {
  bills: Bill[];
  onUpdate: (id: string, status: Bill['status']) => Promise<void>;
  monthFilter: string;
  statusFilter: string;
}

const BillList: React.FC<BillListProps> = ({ bills, onUpdate, monthFilter, statusFilter }) => {
  const navigate = useNavigate();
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
    const billDate = new Date(bill.month);
    const billMonth = (billDate.getMonth() + 1).toString();
    
    const matchesMonth = monthFilter === 'all' || billMonth === monthFilter;
    const matchesStatus = statusFilter === 'all' || bill.status === statusFilter;
    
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

  const handleBillClick = (billId: string) => {
    navigate(`/bills/${billId}`);
  };

  const months = [...new Set(bills.map(bill => bill.month))];

  return (
    <div className="bills-container">
      <div className="table-responsive">
        <table className="bill-table">
          <thead>
            <tr>
              <th className="date-column">Month</th>
              <th className="name-column">Tenant</th>
              <th className="name-column">Property</th>
              <th>Amount</th>
              <th className="date-column">Due Date</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredBills.map((bill) => (
              <tr key={bill.id} onClick={() => handleBillClick(bill.id)} className="bill-row">
                <td className="date-column">{formatMonthYear(bill.month)}</td>
                <td className="name-column">{bill.tenant?.full_name}</td>
                <td className="name-column">{bill.property?.name}</td>
                <td>{formatCurrency(bill.amount)}</td>
                <td className="date-column">{formatDate(bill.due_date)}</td>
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
