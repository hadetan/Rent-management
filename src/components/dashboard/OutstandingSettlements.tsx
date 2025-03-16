import React, { useState, useEffect } from 'react';
import { tenantService } from '../../services/tenantService.ts';
import { formatCurrency } from '../../utils/formatters.ts';

const OutstandingSettlements: React.FC = () => {
  const [settlements, setSettlements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSettlements();
  }, []);

  const fetchSettlements = async () => {
    try {
      const data = await tenantService.getOutstandingSettlements();
      setSettlements(data);
    } catch (error) {
      console.error('Error fetching settlements:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading...</div>;
  if (settlements.length === 0) return null;

  return (
    <div className="dashboard-card outstanding-settlements">
      <h3>Outstanding Settlements</h3>
      <div className="settlements-table">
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
                <td>{new Date(settlement.settlement_date).toLocaleDateString()}</td>
                <td className="amount-pending">
                  {formatCurrency(settlement.outstanding_amount)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default OutstandingSettlements;
