import type { FXTransaction } from "@/hooks/useFXTransactions";

export interface TradeInvoice {
  transactionId: string; // fx_transactions.transaction_id
  bureauId: string;
  customerName: string;
  customerPhone: string;
  customerIdNumber: string;
  validated: boolean;
  createdAt: string;
}

const STORAGE_KEY = "cbl_fx_trade_invoices";

function getStoredInvoices(): TradeInvoice[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? (JSON.parse(stored) as TradeInvoice[]) : [];
  } catch {
    return [];
  }
}

function saveStoredInvoices(invoices: TradeInvoice[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(invoices));
  } catch {
    // ignore storage errors in simulation mode
  }
}

export function saveInvoiceForTransaction(
  tx: FXTransaction,
  details: { customerName: string; customerPhone: string; customerIdNumber: string; validated: boolean }
): TradeInvoice {
  const invoices = getStoredInvoices();

  const existingIndex = invoices.findIndex(
    (inv) => inv.transactionId === tx.transaction_id
  );

  const invoice: TradeInvoice = {
    transactionId: tx.transaction_id,
    bureauId: tx.bureau_id,
    customerName: details.customerName,
    customerPhone: details.customerPhone,
    customerIdNumber: details.customerIdNumber,
    validated: details.validated,
    createdAt: new Date().toISOString(),
  };

  if (existingIndex >= 0) {
    invoices[existingIndex] = invoice;
  } else {
    invoices.unshift(invoice);
  }

  // keep only recent 500 invoices
  if (invoices.length > 500) {
    invoices.splice(500);
  }

  saveStoredInvoices(invoices);
  return invoice;
}

export function getInvoiceByTransactionId(
  transactionId: string
): TradeInvoice | undefined {
  return getStoredInvoices().find(
    (inv) => inv.transactionId === transactionId
  );
}

export function getInvoicesForBureau(bureauId: string): TradeInvoice[] {
  return getStoredInvoices().filter((inv) => inv.bureauId === bureauId);
}

export function clearInvoices(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}
