import React, { useState, useEffect } from 'react';
import { Tenant } from '../../types/tenant.ts';
import { formatCurrency } from '../../utils/formatters.ts';
import { supabase } from '../../services/supabase.ts';

interface SettlementModalProps {
  tenant: Tenant;
  onClose: () => void;
  onDeboard: (settlementData: any) => Promise<void>;
}

const SettlementModal: React.FC<SettlementModalProps> = ({ tenant, onClose, onDeboard }) => {
  const [loading, setLoading] = useState(false);
  const [totalRent, setTotalRent] = useState(0);
  const [paidAmount, setPaidAmount] = useState(0);
  const [dueAmount, setDueAmount] = useState(0);
  const [settlementAmount, setSettlementAmount] = useState(0);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    fetchAmounts();
  }, [tenant.id]);

  const fetchAmounts = async () => {
    // Get all bills for this tenant
    const { data: bills } = await supabase
      .from('bills')
      .select('amount, status')
      .eq('tenant_id', tenant.id);

    // Get all payments made by this tenant
    const { data: payments } = await supabase
      .from('payments')
      .select('total_amount')
      .eq('tenant_id', tenant.id);

    const total = (bills || []).reduce((sum, bill) => sum + bill.amount, 0);
    const paid = (payments || []).reduce((sum, payment) => sum + payment.total_amount, 0);
    const due = total - paid;

    setTotalRent(total);
    setPaidAmount(paid);
    setDueAmount(due);
    setSettlementAmount(Math.max(0, due - tenant.security_deposit));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (!dueAmount && !settlementAmount) {
        throw new Error('Invalid settlement amount');
      }

      const settlementData = {
        tenant_id: tenant.id,
        property_id: tenant.property_id,
        total_amount: dueAmount,
        paid_amount: dueAmount - settlementAmount,
        outstanding_amount: settlementAmount,
        security_deposit: tenant.security_deposit,
        settlement_date: new Date().toISOString().split('T')[0],
        settlement_notes: notes,
        status: settlementAmount > 0 ? 'Pending' : 'Cleared'
      };

      await onDeboard(settlementData);
      onClose();
    } catch (error: any) {
      console.error('Error deboarding tenant:', error);
      alert(error.message || 'Failed to process settlement');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal">
      <div className="settlement-modal">
        <div className="modal-header">
          <h2>Payment Settlement</h2>
          <button className="close-button" onClick={onClose}>&times;</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="settlement-details">
            <div className="detail-row">
              <label>Total Rent Amount:</label>
              <span>{formatCurrency(totalRent)}</span>
            </div>
            <div className="detail-row">
              <label>Amount Paid:</label>
              <span className="amount-paid">{formatCurrency(paidAmount)}</span>
            </div>
            <div className="detail-row">
              <label>Due Amount:</label>
              <span className="amount-due">{formatCurrency(dueAmount)}</span>
            </div>
            <div className="detail-row">
              <label>Security Deposit:</label>
              <span>{formatCurrency(tenant.security_deposit)}</span>
            </div>
            <div className="detail-row highlight">
              <label>Settlement Amount:</label>
              <input
                type="number"
                value={settlementAmount}
                onChange={(e) => setSettlementAmount(Math.max(0, parseFloat(e.target.value) || 0))}
                min="0"
              />
            </div>
            <div className="detail-row">
              <label>Notes:</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                placeholder="Add any settlement notes..."
              />
            </div>
            {settlementAmount > 0 && (
              <div className="detail-row warning">
                <p className="warning-text">
                  ⚠️ This tenant will have an outstanding balance of {formatCurrency(settlementAmount)}.
                  The record will be maintained in the system.
                </p>
              </div>
            )}
          </div>

          <div className="form-actions">
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Processing...' : 'Confirm Settlement'}
            </button>
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SettlementModal;
