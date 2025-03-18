import React, { useState, useEffect } from 'react';
import { supabase } from '../../services/supabase.ts';
import { formatCurrency } from '../../utils/formatters.ts';

interface RecordSettlementModalProps {
  onClose: () => void;
  onSubmit: (settlementData: any) => Promise<void>;
}

const RecordSettlementModal: React.FC<RecordSettlementModalProps> = ({ onClose, onSubmit }) => {
  const [loading, setLoading] = useState(false);
  const [availableTenants, setAvailableTenants] = useState<any[]>([]);
  const [selectedTenantId, setSelectedTenantId] = useState('');
  const [totalRentDue, setTotalRentDue] = useState(0);
  const [totalPaid, setTotalPaid] = useState(0);
  const [additionalPayment, setAdditionalPayment] = useState(0);
  const [notes, setNotes] = useState('');
  const [selectedTenant, setSelectedTenant] = useState<any>(null);
  const [previousSettlements, setPreviousSettlements] = useState<any[]>([]);
  const [isSecurityDepositApplied, setIsSecurityDepositApplied] = useState(false);

  useEffect(() => {
    fetchEligibleTenants();
  }, []);

  useEffect(() => {
    if (selectedTenantId) {
      fetchTenantDetails();
      fetchAmounts();
    }
  }, [selectedTenantId]);

  const fetchEligibleTenants = async () => {
    try {
      // Get all tenants with their bills and payments
      const { data: tenants } = await supabase
        .from('tenants')
        .select(`
          id,
          full_name,
          property_id,
          security_deposit,
          bills!bills_tenant_id_fkey(amount),
          payments!payments_tenant_id_fkey(total_amount)
        `);

      if (!tenants) return;

      // Filter tenants who have pending amounts
      const eligibleTenants = tenants.filter(tenant => {
        const totalBills = tenant.bills.reduce((sum, bill) => sum + bill.amount, 0);
        const totalPayments = tenant.payments.reduce((sum, payment) => sum + payment.total_amount, 0);
        return totalBills > totalPayments;
      });

      setAvailableTenants(eligibleTenants);
    } catch (error) {
      console.error('Error fetching eligible tenants:', error);
    }
  };

  const fetchTenantDetails = async () => {
    const { data } = await supabase
      .from('tenants')
      .select('*, property:properties(*)')
      .eq('id', selectedTenantId)
      .single();

    if (data) {
      setSelectedTenant(data);
    }
  };

  const fetchAmounts = async () => {
    try {
      // Get bills
      const { data: bills } = await supabase
        .from('bills')
        .select('amount')
        .eq('tenant_id', selectedTenantId);

      // Get payments
      const { data: payments } = await supabase
        .from('payments')
        .select('total_amount')
        .eq('tenant_id', selectedTenantId)
        .neq('payment_to', 'Settlement');

      // Get previous settlements
      const { data: settlements } = await supabase
        .from('tenant_settlements')
        .select('*')
        .eq('tenant_id', selectedTenantId)
        .order('created_at', { ascending: false });

      const totalBills = (bills || []).reduce((sum, bill) => sum + bill.amount, 0);
      const totalPayments = (payments || []).reduce((sum, payment) => sum + payment.total_amount, 0);

      const lastSettlement = settlements?.[0];
      if (lastSettlement) {
        setPreviousSettlements(settlements);
        setTotalRentDue(lastSettlement.outstanding_amount);
        setTotalPaid(0);
        setIsSecurityDepositApplied(true);
      } else {
        setTotalRentDue(totalBills);
        setTotalPaid(totalPayments);
        setIsSecurityDepositApplied(false);
      }
    } catch (error) {
      console.error('Error fetching amounts:', error);
    }
  };

  // Calculate derived values
  const currentBalance = totalRentDue - totalPaid;
  const securityDeposit = isSecurityDepositApplied ? 0 : (selectedTenant?.security_deposit || 0);
  const remainingAfterDeposit = Math.max(0, currentBalance - securityDeposit);
  const finalOutstanding = Math.max(0, remainingAfterDeposit - additionalPayment);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTenant) return;

    setLoading(true);
    try {
      // Create payment record if there's additional payment
      if (additionalPayment > 0) {
        const { error: paymentError } = await supabase
          .from('payments')
          .insert([{
            tenant_id: selectedTenant.id,
            property_id: selectedTenant.property_id,
            total_amount: additionalPayment,
            payment_date: new Date().toISOString().split('T')[0],
            payment_mode: 'Cash',
            payment_to: 'Settlement',
            notes: `Settlement payment - ${notes}`
          }]);

        if (paymentError) throw paymentError;
      }

      // Create settlement record
      const settlementData = {
        tenant_id: selectedTenant.id,
        property_id: selectedTenant.property_id,
        total_amount: totalRentDue,
        paid_amount: totalPaid + additionalPayment + securityDeposit,
        outstanding_amount: finalOutstanding,
        security_deposit: securityDeposit,
        additional_payment: additionalPayment,
        settlement_date: new Date().toISOString().split('T')[0],
        settlement_notes: notes,
        status: finalOutstanding > 0 ? 'Pending' : 'Cleared'
      };

      await onSubmit(settlementData);
      onClose();
    } catch (error) {
      console.error('Error in settlement:', error);
      alert('Failed to process settlement');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setTotalRentDue(0);
    setTotalPaid(0);
    setAdditionalPayment(0);
    setNotes('');
    setSelectedTenant(null);
    setPreviousSettlements([]);
    setIsSecurityDepositApplied(false);
  };

  return (
    <div className="modal">
      <div className="settlement-modal">
        <div className="modal-header">
          <h2>Record Settlement</h2>
          <button className="close-button" onClick={onClose}>&times;</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="settlement-details">
            <div className="detail-row">
              <label>Select Tenant:</label>
              <select
                value={selectedTenantId}
                onChange={(e) => {
                  const newTenantId = e.target.value;
                  if (!newTenantId) {
                    resetForm();
                  }
                  setSelectedTenantId(newTenantId);
                }}
                required
              >
                <option value="">Choose a tenant</option>
                {availableTenants.map((tenant) => (
                  <option key={tenant.id} value={tenant.id}>
                    {tenant.full_name}
                  </option>
                ))}
              </select>
            </div>

            {selectedTenant && (
              <>
                {previousSettlements.length > 0 && (
                  <div className="detail-row info">
                    <p className="info-text">
                      💡 Previous settlement: {formatCurrency(previousSettlements[0].outstanding_amount)} outstanding
                      from {new Date(previousSettlements[0].settlement_date).toLocaleDateString()}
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
                    onChange={(e) => setAdditionalPayment(Math.max(0, parseFloat(e.target.value) || 0))}
                    min="0"
                    max={remainingAfterDeposit}
                    step="any"
                  />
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
              </>
            )}
          </div>
          
          <div className="form-actions">
            <button type="submit" className="btn-primary" disabled={loading || !selectedTenant}>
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

export default RecordSettlementModal;
