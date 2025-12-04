import { useEffect } from "react";
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  RefreshCw,
  ArrowUpRight,
  ArrowDownRight,
  Wallet,
  BarChart3,
  CheckCircle2,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useCurrencyAccounts, CurrencyCode, LiquidityAlert } from "@/hooks/useCurrencyAccounts";

interface CurrencyStockDashboardProps {
  bureauId: string;
}

const currencyConfig: Record<CurrencyCode, { symbol: string; name: string; color: string }> = {
  USD: { symbol: "$", name: "US Dollar", color: "text-success" },
  EUR: { symbol: "€", name: "Euro", color: "text-primary" },
  GBP: { symbol: "£", name: "British Pound", color: "text-chart-1" },
  LRD: { symbol: "L$", name: "Liberian Dollar", color: "text-warning" },
};

const formatCurrency = (amount: number, currency: CurrencyCode): string => {
  const config = currencyConfig[currency];
  if (currency === "LRD" && amount >= 1000000) {
    return `${config.symbol}${(amount / 1000000).toFixed(2)}M`;
  }
  if (amount >= 1000) {
    return `${config.symbol}${(amount / 1000).toFixed(1)}K`;
  }
  return `${config.symbol}${amount.toFixed(2)}`;
};

export function CurrencyStockDashboard({ bureauId }: CurrencyStockDashboardProps) {
  const {
    accounts,
    dailySummaries,
    alerts,
    loading,
    fetchAccounts,
    initializeAccounts,
    resolveAlert,
    getAccountByCurrency,
    getSummaryByCurrency,
  } = useCurrencyAccounts(bureauId);

  useEffect(() => {
    if (!loading && accounts.length === 0) {
      initializeAccounts();
    }
  }, [loading, accounts.length]);

  const currencies: CurrencyCode[] = ["USD", "EUR", "GBP", "LRD"];

  const unresolvedAlerts = alerts.filter(a => !a.is_resolved);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-9 w-32" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => (
            <Skeleton key={i} className="h-48" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-primary/20 flex items-center justify-center border border-primary/30">
            <Wallet className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">Currency Stock Position</h3>
            <p className="text-xs text-muted-foreground">Real-time multi-currency balance tracking</p>
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={() => fetchAccounts()}>
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Currency Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {currencies.map(currency => {
          const account = getAccountByCurrency(currency);
          const summary = getSummaryByCurrency(currency);
          const config = currencyConfig[currency];
          
          const balance = account?.balance || 0;
          const availableBalance = account?.available_balance || 0;
          const minThreshold = account?.minimum_threshold || 0;
          const utilization = minThreshold > 0 
            ? Math.min(100, Math.max(0, ((minThreshold - balance) / minThreshold + 1) * 50))
            : 0;
          const isLow = minThreshold > 0 && balance < minThreshold;

          const todayPurchases = summary?.total_purchases || 0;
          const todaySales = summary?.total_sales || 0;
          const purchaseCount = summary?.purchase_count || 0;
          const saleCount = summary?.sale_count || 0;

          return (
            <Card 
              key={currency} 
              className={cn(
                "border-border bg-card overflow-hidden transition-all",
                isLow && "border-warning/50"
              )}
            >
              {/* Currency Header */}
              <div className={cn(
                "p-4 border-b border-border",
                isLow ? "bg-warning/10" : "bg-secondary/30"
              )}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <DollarSign className={cn("h-5 w-5", config.color)} />
                    <div>
                      <p className="font-semibold text-foreground">{currency}</p>
                      <p className="text-xs text-muted-foreground">{config.name}</p>
                    </div>
                  </div>
                  {isLow && (
                    <Badge variant="outline" className="bg-warning/20 text-warning border-warning/30">
                      <AlertTriangle className="h-3 w-3 mr-1" />
                      Low
                    </Badge>
                  )}
                </div>
              </div>

              {/* Balance Display */}
              <div className="p-4 space-y-4">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Current Balance</p>
                  <p className={cn("text-2xl font-bold font-mono", config.color)}>
                    {formatCurrency(balance, currency)}
                  </p>
                </div>

                {/* Daily Activity */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="p-2 rounded-md bg-success/10 border border-success/20">
                    <div className="flex items-center gap-1 text-success mb-1">
                      <ArrowDownRight className="h-3 w-3" />
                      <span className="text-xs font-medium">Purchases</span>
                    </div>
                    <p className="text-sm font-mono font-semibold text-foreground">
                      {formatCurrency(todayPurchases, currency)}
                    </p>
                    <p className="text-xs text-muted-foreground">{purchaseCount} txn</p>
                  </div>
                  <div className="p-2 rounded-md bg-chart-1/10 border border-chart-1/20">
                    <div className="flex items-center gap-1 text-chart-1 mb-1">
                      <ArrowUpRight className="h-3 w-3" />
                      <span className="text-xs font-medium">Sales</span>
                    </div>
                    <p className="text-sm font-mono font-semibold text-foreground">
                      {formatCurrency(todaySales, currency)}
                    </p>
                    <p className="text-xs text-muted-foreground">{saleCount} txn</p>
                  </div>
                </div>

                {/* Threshold Indicator */}
                {minThreshold > 0 && (
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Min Threshold</span>
                      <span className="font-mono text-muted-foreground">
                        {formatCurrency(minThreshold, currency)}
                      </span>
                    </div>
                    <Progress 
                      value={Math.min(100, (balance / minThreshold) * 100)} 
                      className={cn("h-1.5", isLow && "[&>div]:bg-warning")}
                    />
                  </div>
                )}
              </div>
            </Card>
          );
        })}
      </div>

      {/* Liquidity Alerts */}
      {unresolvedAlerts.length > 0 && (
        <Card className="border-warning/50 bg-warning/5 overflow-hidden">
          <div className="p-4 border-b border-warning/30 bg-warning/10">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-warning" />
              <h3 className="font-semibold text-foreground">Liquidity Alerts</h3>
              <Badge variant="outline" className="bg-warning/20 text-warning border-warning/30">
                {unresolvedAlerts.length} Active
              </Badge>
            </div>
          </div>
          <div className="p-4 space-y-3">
            {unresolvedAlerts.map((alert: LiquidityAlert) => (
              <div 
                key={alert.id}
                className={cn(
                  "p-3 rounded-lg border flex items-start justify-between gap-3",
                  alert.severity === "error" 
                    ? "bg-destructive/10 border-destructive/30" 
                    : "bg-warning/10 border-warning/30"
                )}
              >
                <div className="flex items-start gap-3">
                  <AlertTriangle className={cn(
                    "h-4 w-4 mt-0.5 shrink-0",
                    alert.severity === "error" ? "text-destructive" : "text-warning"
                  )} />
                  <div>
                    <p className="text-sm font-medium text-foreground">{alert.message}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {alert.currency} • {new Date(alert.created_at).toLocaleString()}
                    </p>
                  </div>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => resolveAlert(alert.id, "System")}
                  className="shrink-0"
                >
                  <CheckCircle2 className="h-4 w-4 mr-1" />
                  Resolve
                </Button>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Summary Stats */}
      <Card className="border-border bg-card p-4">
        <div className="flex items-center gap-3 mb-4">
          <BarChart3 className="h-5 w-5 text-primary" />
          <h3 className="font-semibold text-foreground">Today's Summary</h3>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center p-3 rounded-lg bg-secondary/30">
            <p className="text-2xl font-bold font-mono text-foreground">
              {dailySummaries.reduce((sum, s) => sum + s.purchase_count, 0)}
            </p>
            <p className="text-xs text-muted-foreground">Total Purchases</p>
          </div>
          <div className="text-center p-3 rounded-lg bg-secondary/30">
            <p className="text-2xl font-bold font-mono text-foreground">
              {dailySummaries.reduce((sum, s) => sum + s.sale_count, 0)}
            </p>
            <p className="text-xs text-muted-foreground">Total Sales</p>
          </div>
          <div className="text-center p-3 rounded-lg bg-success/10">
            <p className="text-2xl font-bold font-mono text-success">
              {accounts.filter(a => 
                a.minimum_threshold > 0 && a.balance >= a.minimum_threshold
              ).length}
            </p>
            <p className="text-xs text-muted-foreground">Healthy Balances</p>
          </div>
          <div className="text-center p-3 rounded-lg bg-warning/10">
            <p className="text-2xl font-bold font-mono text-warning">
              {unresolvedAlerts.length}
            </p>
            <p className="text-xs text-muted-foreground">Active Alerts</p>
          </div>
        </div>
      </Card>
    </div>
  );
}
