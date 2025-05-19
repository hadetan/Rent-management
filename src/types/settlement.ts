export interface Bill {
  id: string;
  amount: number;
  status: 'Unpaid' | 'Paid' | 'Partial' | 'Cancelled'; // Add 'Partial' and 'Unpaid'
  paid_amount?: number;
  month: string;
  pending_amount?: number;
}

export interface ProcessedBill extends Bill {
  paid_amount: number;
  remaining_amount: number;
}

export interface SettlementResult {
  totalBillAmount: number;
  settledAmount: number;
  lossAmount: number;
  processedBills: ProcessedBill[];
}

export interface TenantSettlement {
  id?: string;
  tenant_id: string;
  property_id: string;
  total_amount: number;
  paid_amount: number;
  outstanding_amount: number;
  settlement_date: string;
  settlement_notes?: string;
  status: 'Cleared' | 'Pending';
  created_at?: string;
  updated_at?: string;
}
