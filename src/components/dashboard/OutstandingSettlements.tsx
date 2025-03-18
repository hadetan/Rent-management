import React, { useState, useEffect } from 'react';
import { tenantService } from '../../services/tenantService.ts';
import { formatCurrency, formatDate } from '../../utils/formatters.ts';

const OutstandingSettlements: React.FC = () => {
  const [settlements, setSettlements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSettlements();
  }, []);

  const fetchSettlements = async () => {
    try {
      const data = await tenantService.getOutstandingSettlements();
      // Take only the 5 most recent settlements
      const recentSettlements = data.slice(0, 5);
      setSettlements(recentSettlements);
    } catch (error) {
      console.error('Error fetching settlements:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderOutstandingAmount = (amount: number) => {
    return (
      <td className={`amount-pending ${amount === 0 ? 'zero-amount' : ''}`}>
        {formatCurrency(amount)}
      </td>
    );
  };

  if (loading) return <div>Loading...</div>;
  if (settlements.length === 0) return null;

  return (
    <div className="dashboard-card outstanding-settlements">
      <div className="settlements-table">
      <h3>Recent Outstanding Settlements</h3>
        <table>
          <thead>
            <tr>
              <th>Tenant</th>
              <th>Property</th>
              <th>Contact</th>
              <th>Settlement Date</th>
              <th>Outstanding Amount</th>
            </tr>
          </thead>
          <tbody>
            {settlements.map((settlement) => (
              <tr key={settlement.id}>
                <td>{settlement.tenant.full_name}</td>
                <td>{settlement.property.name}</td>
                <td>
                  {settlement.tenant.phone}<br />
                  {settlement.tenant.email}
                </td>
                <td>{formatDate(settlement.settlement_date)}</td>
                {renderOutstandingAmount(settlement.outstanding_amount)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default OutstandingSettlements;
