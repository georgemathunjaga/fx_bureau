import type { FXTransaction } from "@/hooks/useFXTransactions";
import type { CurrencyCode } from "@/hooks/useCurrencyAccounts";

export interface LogicalAccount {
  label: string;
  currency: CurrencyCode;
}

export interface TransactionAccountFlow {
  source: LogicalAccount;
  destination: LogicalAccount;
}

export function getTransactionAccountFlow(
  tx: FXTransaction,
  bureauName?: string
): TransactionAccountFlow {
  const prefix = bureauName ? `${bureauName} ` : "";

  return {
    source: {
      label: `${prefix}${tx.from_currency} trading account`,
      currency: tx.from_currency,
    },
    destination: {
      label: `${prefix}${tx.to_currency} trading account`,
      currency: tx.to_currency,
    },
  };
}
