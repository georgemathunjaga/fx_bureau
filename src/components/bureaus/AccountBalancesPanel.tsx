import { Wallet, TrendingUp, TrendingDown, History, RefreshCw } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { useCurrencyAccounts, CurrencyCode } from "@/hooks/useCurrencyAccounts";
import { useFXTransactions, FXTransaction } from "@/hooks/useFXTransactions";
import { cn } from "@/lib/utils";
import { getTransactionAccountFlow } from "@/lib/transactionFlow";

interface AccountBalancesPanelProps {
  bureauId: string;
}

const currencyConfig: Record<CurrencyCode, { symbol: string; name: string; color: string }> = {
  USD: { symbol: "$", name: "US Dollar", color: "text-success" },
  EUR: { symbol: "€", name: "Euro", color: "text-chart-1" },
  GBP: { symbol: "£", name: "British Pound", color: "text-chart-2" },
  LRD: { symbol: "L$", name: "Liberian Dollar", color: "text-primary" },
};

const formatCurrency = (amount: number, currency: CurrencyCode) => {
  const { symbol } = currencyConfig[currency];
  if (amount >= 1000000) {
    return `${symbol}${(amount / 1000000).toFixed(2)}M`;
  } else if (amount >= 1000) {
    return `${symbol}${(amount / 1000).toFixed(1)}K`;
  }
  return `${symbol}${amount.toFixed(2)}`;
};

const formatDateTime = (dateString: string) => {
  const date = new Date(dateString);
  return {
    date: date.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    time: date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
  };
};

export function AccountBalancesPanel({ bureauId }: AccountBalancesPanelProps) {
  const { accounts, dailySummaries, loading: accountsLoading, fetchAccounts } = useCurrencyAccounts(bureauId);
  const { transactions, loading: txLoading, fetchTransactions } = useFXTransactions(bureauId);

  const handleRefresh = () => {
    fetchAccounts();
    fetchTransactions();
  };

  if (accountsLoading || txLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Current Balances */}
      <Card className="border-border bg-card">
        <div className="p-4 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Wallet className="h-5 w-5 text-primary" />
            <h3 className="font-semibold text-foreground">Current Account Balances</h3>
          </div>
          <Button variant="ghost" size="sm" onClick={handleRefresh}>
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>
        
        <div className="p-4 grid grid-cols-2 md:grid-cols-4 gap-3">
          {accounts.length > 0 ? (
            accounts.map((account) => {
              const config = currencyConfig[account.currency];
              const summary = dailySummaries.find(s => s.currency === account.currency);
              const netChange = (summary?.total_purchases || 0) - (summary?.total_sales || 0);
              
              return (
                <div
                  key={account.id}
                  className="p-3 rounded-lg bg-muted/50 border border-border"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className={cn("text-sm font-medium", config.color)}>
                      {account.currency}
                    </span>
                    {netChange !== 0 && (
                      <Badge 
                        variant="outline" 
                        className={cn(
                          "text-xs",
                          netChange > 0 ? "text-success border-success/30" : "text-destructive border-destructive/30"
                        )}
                      >
                        {netChange > 0 ? (
                          <TrendingUp className="h-3 w-3 mr-1" />
                        ) : (
                          <TrendingDown className="h-3 w-3 mr-1" />
                        )}
                        {netChange > 0 ? "+" : ""}{formatCurrency(netChange, account.currency)}
                      </Badge>
                    )}
                  </div>
                  <p className="text-xl font-bold text-foreground">
                    {formatCurrency(account.balance, account.currency)}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Available: {formatCurrency(account.available_balance, account.currency)}
                  </p>
                </div>
              );
            })
          ) : (
            <div className="col-span-4 text-center py-6 text-muted-foreground">
              No account balances found. Execute transactions to initialize accounts.
            </div>
          )}
        </div>
      </Card>

      {/* Transaction History */}
      <Card className="border-border bg-card">
        <div className="p-4 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <History className="h-5 w-5 text-primary" />
            <h3 className="font-semibold text-foreground">Transaction History</h3>
          </div>
          <Badge variant="outline">{transactions.length} transactions</Badge>
        </div>
        
        <ScrollArea className="h-[300px]">
          {transactions.length > 0 ? (
            <div className="divide-y divide-border">
              {transactions.map((tx) => (
                <TransactionRow key={tx.id} transaction={tx} />
              ))}
            </div>
          ) : (
            <div className="p-8 text-center text-muted-foreground">
              No transaction history found.
            </div>
          )}
        </ScrollArea>
      </Card>
    </div>
  );
}

function TransactionRow({ transaction }: { transaction: FXTransaction }) {
  const { date, time } = formatDateTime(transaction.created_at);
  const fromConfig = currencyConfig[transaction.from_currency];
  const toConfig = currencyConfig[transaction.to_currency];
  const flow = getTransactionAccountFlow(transaction);

  const statusStyles: Record<string, string> = {
    completed: "bg-success/10 text-success border-success/30",
    pending: "bg-warning/10 text-warning border-warning/30",
    failed: "bg-destructive/10 text-destructive border-destructive/30",
    flagged: "bg-chart-1/10 text-chart-1 border-chart-1/30",
  };

  return (
    <div className="p-3 flex items-center justify-between hover:bg-muted/30 transition-colors">
      <div className="flex items-center gap-3">
        <div className={cn(
          "h-9 w-9 rounded-full flex items-center justify-center",
          transaction.transaction_type === "buy" ? "bg-success/20" : "bg-chart-1/20"
        )}>
          {transaction.transaction_type === "buy" ? (
            <TrendingUp className="h-4 w-4 text-success" />
          ) : (
            <TrendingDown className="h-4 w-4 text-chart-1" />
          )}
        </div>
        <div>
          <div className="flex items-center gap-2">
            <p className="font-medium text-foreground text-sm capitalize">
              {transaction.transaction_type} {transaction.to_currency}
            </p>
            <Badge variant="outline" className={cn("text-xs", statusStyles[transaction.status])}>
              {transaction.status}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground">
            {fromConfig.symbol}{transaction.from_amount.toLocaleString()} → {toConfig.symbol}{transaction.to_amount.toLocaleString()} @ {transaction.exchange_rate.toFixed(2)}
          </p>
          <p className="text-xs text-muted-foreground">
            {flow.source.label} → {flow.destination.label}
          </p>
        </div>
      </div>
      
      <div className="text-right">
        <p className="text-xs font-medium text-foreground">{date}</p>
        <p className="text-xs text-muted-foreground">{time}</p>
      </div>
    </div>
  );
}
