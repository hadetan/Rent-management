import { PaymentWithDetails } from '../types/payment.ts';

export const receiptService = {
  printReceipt(payment: PaymentWithDetails) {
    const receiptWindow = window.open('', '_blank');
    if (!receiptWindow) return;

    const content = document.getElementById('receipt-content')?.innerHTML;
    
    receiptWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Rent Receipt - ${payment.tenant.full_name}</title>
          <style>
            ${getReceiptStyles()}
          </style>
        </head>
        <body>
          <div class="receipt-container print-mode">
            ${content}
          </div>
        </body>
      </html>
    `);

    receiptWindow.document.close();
    setTimeout(() => {
      receiptWindow.print();
      receiptWindow.close();
    }, 250);
  }
};

function getReceiptStyles() {
  return `
    .receipt-container {
      padding: 20px;
      max-width: 800px;
      margin: 0 auto;
    }
    .receipt-header {
      text-align: center;
      margin-bottom: 20px;
    }
    .receipt-body {
      margin: 20px 0;
      line-height: 1.6;
    }
    .receipt-footer {
      margin-top: 40px;
    }
    .signature-line {
      border-top: 1px solid #000;
      width: 200px;
      margin-top: 40px;
    }
    .receipt-actions {
      display: none;
    }
    @media print {
      .receipt-container {
        padding: 0;
      }
      .print-mode .receipt-actions {
        display: none !important;
      }
    }
  `;
}
