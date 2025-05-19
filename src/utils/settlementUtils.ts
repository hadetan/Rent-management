import { Bill, ProcessedBill, SettlementResult } from '../types/settlement';

export const filterActiveBills = (bills: Bill[]): Bill[] => {
  return bills.filter(bill => bill.status === 'Unpaid');
};

export const processBillSettlement = (
  bills: Bill[],
  settlementAmount: number
): SettlementResult => {
  // Filter out cancelled bills
  const activeBills = filterActiveBills(bills);
  
  let remainingSettlement = settlementAmount;
  const totalBillAmount = activeBills.reduce((sum, bill) => sum + bill.amount, 0);
  
  const processedBills: ProcessedBill[] = activeBills.map(bill => {
    const amountToApply = Math.min(remainingSettlement, bill.amount);
    remainingSettlement = Math.max(0, remainingSettlement - bill.amount);
    
    return {
      ...bill,
      paid_amount: amountToApply,
      remaining_amount: bill.amount - amountToApply
    };
  });

  const lossAmount = processedBills.reduce(
    (sum, bill) => sum + bill.remaining_amount,
    0
  );

  return {
    totalBillAmount,
    settledAmount: settlementAmount,
    lossAmount,
    processedBills
  };
};
