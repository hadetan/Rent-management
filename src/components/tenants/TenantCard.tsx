import React, { useState, useEffect } from 'react';
import { supabase } from '../../utils/supabaseClient';
import SettlementModal from './SettlementModal';

interface TenantCardProps {
  tenant: any;
  onEdit: (tenant: any) => void;
  onDeboard: (id: string) => void;
  showDeboardButton: boolean;
}

const TenantCard: React.FC<TenantCardProps> = ({ 
  tenant, 
  onEdit, 
  onDeboard,
  showDeboardButton 
}) => {
  const [showSettlementModal, setShowSettlementModal] = useState(false);
  const [unpaidAmount, setUnpaidAmount] = useState(0);
  const [hasUnpaidBills, setHasUnpaidBills] = useState(false);
  const [isLeaseEnding, setIsLeaseEnding] = useState(false);

  useEffect(() => {
    checkUnpaidBills();
    checkLeaseStatus();
  }, [tenant]);

  const checkUnpaidBills = async () => {
    try {
      const { data: bills } = await supabase
        .from('bills')
        .select('amount, paid_amount, status')
        .eq('tenant_id', tenant.id)
        .in('status', ['Unpaid', 'Partial']);

      const hasUnpaid = (bills || []).length > 0;
      const totalUnpaid = (bills || []).reduce((sum, bill) => {
        return sum + (bill.amount - (bill.paid_amount || 0));
      }, 0);

      setHasUnpaidBills(hasUnpaid);
      setUnpaidAmount(totalUnpaid);
    } catch (error) {
      console.error('Error checking unpaid bills:', error);
    }
  };

  const checkLeaseStatus = () => {
    if (!tenant.end_date) return;
    
    const endDate = new Date(tenant.end_date);
    const now = new Date();
    const daysDiff = Math.ceil((endDate.getTime() - now.getTime()) / (1000 * 3600 * 24));
    setIsLeaseEnding(daysDiff <= 30); // Consider lease ending if within 30 days
  };

  return (
    <div className="tenant-card">
      <div className="tenant-info">
        <h3>{tenant.name}</h3>
        <p>Unit: {tenant.unit}</p>
        <p>Lease End Date: {tenant.end_date}</p>
        <p>Unpaid Amount: ${unpaidAmount.toFixed(2)}</p>
      </div>

      <div className="tenant-actions">
        <button className="btn-edit" onClick={() => onEdit(tenant)}>
          Edit
        </button>
        {showDeboardButton && (
          <button 
            className="btn-deboard" 
            onClick={() => setShowSettlementModal(true)}
          >
            Deboard
          </button>
        )}
      </div>

      {showSettlementModal && (
        <SettlementModal
          tenant={tenant}
          onClose={() => setShowSettlementModal(false)}
          onDeboard={onDeboard}
        />
      )}
    </div>
  );
};

export default TenantCard;
