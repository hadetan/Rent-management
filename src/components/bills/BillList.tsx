import React, { useState } from 'react';
import { Bill } from '../../types/bill.ts';
import { formatCurrency } from '../../utils/formatters.ts';

interface BillListProps {
  bills: Bill[];
  onUpdate: (id: string, status: Bill['status']) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

const BillList: React.FC<BillListProps> = ({ bills, onUpdate, onDelete }) => {
  const [filterMonth, setFilterMonth] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<string>('');

  const filteredBills = bills.filter(bill => {
    const matchesMonth = !filterMonth || bill.month.includes(filterMonth);
    const matchesStatus = !filterStatus || bill.status === filterStatus;
    return matchesMonth && matchesStatus;
  });

  const getStatusClass = (status: Bill['status']) => {
    switch (status) {
      case 'Completed':
        return 'status-completed';
      case 'Due':
        return 'status-due';
      case 'Cancelled':
        return 'status-cancelled';
      default:
        return '';
    }
  };

  const handleStatusChange = async (billId: string, newStatus: Bill['status']) => {
    if (window.confirm(`Are you sure you want to mark this bill as ${newStatus}?`)) {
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
                <td>{bill.month}</td>
                <td>{bill.tenant.full_name}</td>
                <td>{bill.property.name}</td>
                <td>{formatCurrency(bill.amount)}</td>
                <td>{new Date(bill.due_date).toLocaleDateString()}</td>
                <td>
                  <span className={`status-badge ${getStatusClass(bill.status)}`}>
                    {bill.status}
                  </span>
                </td>
                <td>
                  <div className="bill-actions">
                    {bill.status === 'Due' && (
                      <button
                        className="btn-success"
                        onClick={() => handleStatusChange(bill.id, 'Completed')}
                      >
                        Mark Paid
                      </button>
                    )}
                    {bill.status === 'Due' && (
                      <button
                        className="btn-warning"
                        onClick={() => handleStatusChange(bill.id, 'Cancelled')}
                      >
                        Cancel
                      </button>
                    )}
                    <button
                      className="btn-delete"
                      onClick={() => {
                        if (window.confirm('Are you sure you want to delete this bill?')) {
                          onDelete(bill.id);
                        }
                      }}
                    >
                      Delete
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
  );
};

export default BillList;
