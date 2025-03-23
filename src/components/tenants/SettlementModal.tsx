import React, { useState, useEffect, useCallback } from 'react';
import { Tenant } from '../../types/tenant.ts';
import { formatCurrency, formatDate } from '../../utils/formatters.ts';
import { supabase } from '../../services/supabase.ts';

interface SettlementModalProps {
  tenant: Tenant;
  onClose: () => void;
  onDeboard: (settlementData: any) => Promise<void>;
}

const SettlementModal: React.FC<SettlementModalProps> = ({ tenant, onClose, onDeboard }) => {
  const [loading, setLoading] = useState(false);
  const [totalRentDue, setTotalRentDue] = useState(0);
  const [totalPaid, setTotalPaid] = useState(0);
  const [additionalPayment, setAdditionalPayment] = useState(0);
  const [notes, setNotes] = useState('');
  const [previousSettlements, setPreviousSettlements] = useState<any[]>([]);
  const [isSecurityDepositApplied, setIsSecurityDepositApplied] = useState(false);

  const fetchAmounts = useCallback(async () => {
    try {
      // Get all bills for this tenant
      const { data: bills } = await supabase
        .from('bills')
        .select('amount')
        .eq('tenant_id', tenant.id);

      // Get all payments made by this tenant
      const { data: payments } = await supabase
        .from('payments')
        .select('total_amount')
        .eq('tenant_id', tenant.id);

      // Get previous settlements
      const { data: settlements } = await supabase
        .from('tenant_settlements')
        .select('*')
        .eq('tenant_id', tenant.id)
        .order('created_at', { ascending: false });

      const totalBills = (bills || []).reduce((sum, bill) => sum + bill.amount, 0);
      const totalPayments = (payments || []).reduce((sum, payment) => sum + payment.total_amount, 0);

      // Include previous settlements in the calculation
      const lastSettlement = settlements?.[0];
      if (lastSettlement) {
        setPreviousSettlements(settlements);
        setTotalRentDue(lastSettlement.outstanding_amount);
        setTotalPaid(0); // Reset paid amount since we're working with the outstanding balance
        // If there's a previous settlement, security deposit has already been applied
        setIsSecurityDepositApplied(true);
      } else {
        setTotalRentDue(totalBills);
        setTotalPaid(totalPayments);
        setIsSecurityDepositApplied(false);
      }

    } catch (error) {
      console.error('Error fetching amounts:', error);
      alert('Error loading payment details');
    }
  }, [tenant.id]);

  useEffect(() => {
    fetchAmounts();
  }, [fetchAmounts]);

  // Calculate derived values
  const currentBalance = totalRentDue - totalPaid;
  const securityDeposit = isSecurityDepositApplied ? 0 : tenant.security_deposit;
  const remainingAfterDeposit = Math.max(0, currentBalance - securityDeposit);
  const finalOutstanding = Math.max(0, remainingAfterDeposit - additionalPayment);

  const handleAdditionalPaymentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = Math.max(0, parseFloat(e.target.value) || 0);
    // Limit the input to not exceed the remaining amount after deposit
    const maxAllowedPayment = remainingAfterDeposit;
    const validatedValue = Math.min(inputValue, maxAllowedPayment);
    setAdditionalPayment(validatedValue);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Create a payment record if additional payment is made
      if (additionalPayment > 0) {
        const { error: paymentError } = await supabase
          .from('payments')
          .insert([{
            tenant_id: tenant.id,
            property_id: tenant.property_id,
            total_amount: additionalPayment,
            payment_date: new Date().toISOString().split('T')[0],
            payment_mode: 'Cash',
            payment_to: 'Settlement',
            notes: `Settlement payment - ${notes}`,
            bill_id: null // Since this is a settlement payment
          }]);

        if (paymentError) throw paymentError;
      }

      // Create settlement record
      const settlementData = {
        tenant_id: tenant.id,
        property_id: tenant.property_id,
        total_amount: totalRentDue,
        paid_amount: totalPaid + additionalPayment + securityDeposit,
        outstanding_amount: finalOutstanding,
        security_deposit: securityDeposit,
        additional_payment: additionalPayment,
        settlement_date: new Date().toISOString().split('T')[0],
        settlement_notes: notes,
        status: finalOutstanding > 0 ? 'Pending' : 'Cleared'
      };

      await onDeboard(settlementData);
      onClose();
    } catch (error: any) {
      console.error('Error in settlement:', error);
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
            {previousSettlements.length > 0 && (
              <div className="detail-row info">
                <p className="info-text">
                  💡 Previous settlement: {formatCurrency(previousSettlements[0].outstanding_amount)} outstanding
                  from {formatDate(previousSettlements[0].settlement_date)}
                </p>
              </div>
            )}
            <div className="detail-row">
              <label>Total Rent Due:</label>
              <span>{formatCurrency(totalRentDue)}</span>
            </div>
            <div className="detail-row">
              <label>Total Amount Paid:</label>
              <span className="amount-paid">{formatCurrency(totalPaid)}</span>
            </div>
            <div className="detail-row">
              <label>Current Balance:</label>
              <span className="amount-due">{formatCurrency(currentBalance)}</span>
            </div>
            <div className="detail-row">
              <label>Security Deposit {isSecurityDepositApplied && '(Already Applied)'}</label>
              <span>{formatCurrency(securityDeposit)}</span>
            </div>
            <div className="detail-row">
              <label>Remaining After Deposit:</label>
              <span className="amount-due">{formatCurrency(remainingAfterDeposit)}</span>
            </div>
            <div className="detail-row highlight">
              <label>Additional Payment:</label>
              <input
                type="number"
                value={additionalPayment}
                onChange={handleAdditionalPaymentChange}
                min="0"
                max={remainingAfterDeposit} // Add max attribute
                step="any" // Allow decimal values
              />
              {/* <span className="form-hint">
                Maximum allowed: {formatCurrency(remainingAfterDeposit)}
              </span> */}
            </div>
            <div className="detail-row final-settlement">
              <label>Final Outstanding Amount:</label>
              <span className="amount-outstanding">{formatCurrency(finalOutstanding)}</span>
            </div>
            <div className="detail-row">
              <label>Notes:</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                placeholder="Add settlement notes..."
              />
            </div>
            {finalOutstanding > 0 && (
              <div className="detail-row warning">
                <p className="warning-text">
                  ⚠️ Outstanding amount of {formatCurrency(finalOutstanding)} will remain after applying security deposit and additional payment.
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
