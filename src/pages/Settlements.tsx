import React, { useState, useEffect } from 'react';
import { tenantService } from '../services/tenantService.ts';
import { formatCurrency } from '../utils/formatters.ts';
import LoadingSpinner from '../components/shared/LoadingSpinner.tsx';
import ErrorMessage from '../components/shared/ErrorMessage.tsx';
import '../styles/Settlements.css';

const Settlements = () => {
  const [settlements, setSettlements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshSettlements = async () => {
    setLoading(true);
    try {
      const data = await tenantService.getOutstandingSettlements();
      setSettlements(data);
      setError(null);
    } catch (err) {
      setError('Failed to load settlements');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshSettlements();
  }, []);

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;

  return (
    <div className="settlements-page">
      <div className="settlements-header">
        <h1>Outstanding Settlements</h1>
        <button className="btn-primary" onClick={refreshSettlements}>
          Refresh
        </button>
      </div>
      <div className="settlements-table">
        <table>
          <thead>
            <tr>
              <th>Tenant Name</th>
              <th>Property</th>
              <th>Contact</th>
              <th>Settlement Date</th>
              <th>Total Amount</th>
              <th>Paid Amount</th>
              <th>Outstanding</th>
              <th>Status</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody>
            {settlements.map((settlement) => (
              <tr key={settlement.id}>
                <td>{settlement.tenant.full_name}</td>
                <td>{settlement.property.name}</td>
                <td>
                  <div>{settlement.tenant.phone}</div>
                  <div className="email">{settlement.tenant.email}</div>
                </td>
                <td>{new Date(settlement.settlement_date).toLocaleDateString()}</td>
                <td>{formatCurrency(settlement.total_amount)}</td>
                <td className="amount-paid">{formatCurrency(settlement.paid_amount)}</td>
                <td className="amount-pending">{formatCurrency(settlement.outstanding_amount)}</td>
                <td>
                  <span className={`status-badge ${settlement.status.toLowerCase()}`}>
                    {settlement.status}
                  </span>
                </td>
                <td>{settlement.settlement_notes || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {settlements.length === 0 && (
          <div className="no-settlements">
            No outstanding settlements found
          </div>
        )}
      </div>
    </div>
  );
};

export default Settlements;
