import React, { useState, useEffect } from 'react';
import { tenantService } from '../services/tenantService.ts';
import { formatCurrency, formatDate } from '../utils/formatters.ts';
import LoadingSpinner from '../components/shared/LoadingSpinner.tsx';
import ErrorMessage from '../components/shared/ErrorMessage.tsx';
import RecordSettlementModal from '../components/settlements/RecordSettlementModal.tsx';
import '../styles/Settlements.css';

const Settlements = () => {
  const [settlements, setSettlements] = useState<any[]>([]);
  const [expandedTenants, setExpandedTenants] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showRecordModal, setShowRecordModal] = useState(false);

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

  const groupSettlementsByTenant = (settlements: any[]) => {
    return settlements.reduce((groups, settlement) => {
      const tenantId = settlement.tenant.id;
      if (!groups[tenantId]) {
        groups[tenantId] = {
          tenant: settlement.tenant,
          settlements: []
        };
      }
      groups[tenantId].settlements.push(settlement);
      return groups;
    }, {});
  };

  const toggleTenant = (tenantId: string) => {
    const newExpanded = new Set(expandedTenants);
    if (newExpanded.has(tenantId)) {
      newExpanded.delete(tenantId);
    } else {
      newExpanded.add(tenantId);
    }
    setExpandedTenants(newExpanded);
  };

  const getTotalOutstanding = (settlements: any[]) => {
    // Sort settlements by date to get the most recent first
    const sortedSettlements = [...settlements].sort(
      (a, b) => new Date(b.settlement_date).getTime() - new Date(a.settlement_date).getTime()
    );

    // Only use the most recent settlement's outstanding amount
    return sortedSettlements[0]?.outstanding_amount || 0;
  };

  const renderOutstandingAmount = (amount: number) => {
    return (
      <span className={`total-outstanding ${amount === 0 ? 'zero-amount' : ''}`}>
        Total Outstanding: {formatCurrency(amount)}
      </span>
    );
  };

  const renderOutstandingCell = (amount: number) => {
    return (
      <td className={`amount-pending ${amount === 0 ? 'zero-amount' : ''}`}>
        {formatCurrency(amount)}
      </td>
    );
  };

  const handleDeleteTenantSettlements = async (tenantId: string, tenantName: string) => {
    if (window.confirm(`Are you sure you want to delete all settlements for ${tenantName}?`)) {
      try {
        await tenantService.deleteTenantSettlements(tenantId);
        setSettlements(settlements.filter(s => s.tenant.id !== tenantId));
      } catch (err) {
        setError('Failed to delete settlements');
        console.error('Error:', err);
      }
    }
  };

  useEffect(() => {
    refreshSettlements();
  }, []);

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;

  const groupedSettlements = groupSettlementsByTenant(settlements);

  return (
    <div className="settlements-page">
      <div className="settlements-header">
        <h2>Settlements</h2>
        <button 
          className="btn-primary" 
          onClick={() => setShowRecordModal(true)}
        >
          + Record Settlement
        </button>
      </div>

      <div className="settlements-list">
        {Object.entries(groupedSettlements).map(([tenantId, data]: [string, any]) => (
          <div key={tenantId} className="tenant-settlements-group">
            <div 
              className="tenant-header"
              onClick={() => toggleTenant(tenantId)}
            >
              <div className="tenant-info">
                <h3>{data.tenant.full_name}</h3>
                <div className="tenant-contact">
                  <span>{data.tenant.phone}</span>
                  <span className="email">{data.tenant.email}</span>
                </div>
              </div>
              <div className="tenant-summary">
                {renderOutstandingAmount(getTotalOutstanding(data.settlements))}
                <span className="settlement-count">
                  {data.settlements.length} settlement{data.settlements.length !== 1 ? 's' : ''}
                </span>
                <button 
                  className="btn-delete"
                  onClick={(e) => {
                    e.stopPropagation(); // Prevent expanding/collapsing when clicking delete
                    handleDeleteTenantSettlements(tenantId, data.tenant.full_name);
                  }}
                >
                  Delete
                </button>
                <i className={`fas fa-chevron-${expandedTenants.has(tenantId) ? 'up' : 'down'}`} />
              </div>
            </div>

            {expandedTenants.has(tenantId) && (
              <div className="settlements-table">
                <table>
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Property</th>
                      <th>Total Amount</th>
                      <th>Paid Amount</th>
                      <th>Outstanding</th>
                      <th>Status</th>
                      <th>Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.settlements.map((settlement: any) => (
                      <tr key={settlement.id}>
                        <td>{formatDate(settlement.settlement_date)}</td>
                        <td>{settlement.property.name}</td>
                        <td>{formatCurrency(settlement.total_amount)}</td>
                        <td className="amount-paid">{formatCurrency(settlement.paid_amount)}</td>
                        {renderOutstandingCell(settlement.outstanding_amount)}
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
              </div>
            )}
          </div>
        ))}

        {settlements.length === 0 && (
          <div className="no-settlements">
            No outstanding settlements found
          </div>
        )}
      </div>

      {showRecordModal && (
        <RecordSettlementModal
          onClose={() => setShowRecordModal(false)}
          onSubmit={async (settlementData) => {
            try {
              await tenantService.deboardTenant(settlementData.tenant_id, settlementData);
              refreshSettlements();
              setShowRecordModal(false);
            } catch (error: any) {
              console.error('Error recording settlement:', error);
              alert(error.message || 'Failed to record settlement');
            }
          }}
        />
      )}
    </div>
  );
};

export default Settlements;
