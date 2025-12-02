import { MapPin, CheckCircle2, AlertTriangle, Clock, MoreHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface Transaction {
  id: string;
  bureau: string;
  type: "buy" | "sell";
  amount: number;
  rate: number;
  status: "completed" | "pending" | "flagged";
  location: string;
  time: string;
}

const transactions: Transaction[] = [
  { id: "TXN-8847", bureau: "Global FX Bureau", type: "sell", amount: 5000, rate: 192.40, status: "completed", location: "Monrovia", time: "14:32:05" },
  { id: "TXN-8846", bureau: "Atlantic Exchange", type: "buy", amount: 2500, rate: 191.85, status: "completed", location: "Buchanan", time: "14:28:41" },
  { id: "TXN-8845", bureau: "Liberty Currency", type: "sell", amount: 10000, rate: 192.55, status: "flagged", location: "Unknown", time: "14:25:12" },
  { id: "TXN-8844", bureau: "Mamba Point FX", type: "buy", amount: 3200, rate: 191.90, status: "pending", location: "Monrovia", time: "14:22:33" },
  { id: "TXN-8843", bureau: "Downtown Exchange", type: "sell", amount: 7500, rate: 192.45, status: "completed", location: "Gbarnga", time: "14:18:56" },
];

const statusConfig = {
  completed: { icon: CheckCircle2, label: "Completed", className: "text-success bg-success/10" },
  pending: { icon: Clock, label: "Pending", className: "text-accent bg-accent/10" },
  flagged: { icon: AlertTriangle, label: "Flagged", className: "text-destructive bg-destructive/10" },
};

export function TransactionTable() {
  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <div>
          <h3 className="text-sm font-semibold text-foreground">Recent Transactions</h3>
          <p className="text-xs text-muted-foreground">Real-time transaction monitoring</p>
        </div>
        <Button variant="outline" size="sm">View All</Button>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-secondary/30">
              <th className="px-5 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Transaction</th>
              <th className="px-5 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Bureau</th>
              <th className="px-5 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Type</th>
              <th className="px-5 py-3 text-right text-xs font-medium text-muted-foreground uppercase tracking-wider">Amount (USD)</th>
              <th className="px-5 py-3 text-right text-xs font-medium text-muted-foreground uppercase tracking-wider">Rate</th>
              <th className="px-5 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Location</th>
              <th className="px-5 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Status</th>
              <th className="px-5 py-3 text-right text-xs font-medium text-muted-foreground uppercase tracking-wider">Time</th>
              <th className="px-5 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {transactions.map((tx, index) => {
              const status = statusConfig[tx.status];
              const StatusIcon = status.icon;
              
              return (
                <tr 
                  key={tx.id} 
                  className="transition-colors hover:bg-secondary/20"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <td className="px-5 py-4">
                    <span className="font-mono text-sm font-medium text-foreground">{tx.id}</span>
                  </td>
                  <td className="px-5 py-4">
                    <span className="text-sm text-foreground">{tx.bureau}</span>
                  </td>
                  <td className="px-5 py-4">
                    <span className={cn(
                      "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
                      tx.type === "buy" ? "bg-success/10 text-success" : "bg-primary/10 text-primary"
                    )}>
                      {tx.type.toUpperCase()}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <span className="font-mono text-sm text-foreground">{tx.amount.toLocaleString()}</span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <span className="font-mono text-sm text-foreground">{tx.rate.toFixed(2)}</span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-1.5">
                      <MapPin className={cn(
                        "h-3.5 w-3.5",
                        tx.location === "Unknown" ? "text-destructive" : "text-muted-foreground"
                      )} />
                      <span className={cn(
                        "text-sm",
                        tx.location === "Unknown" ? "text-destructive font-medium" : "text-foreground"
                      )}>{tx.location}</span>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <div className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1", status.className)}>
                      <StatusIcon className="h-3.5 w-3.5" />
                      <span className="text-xs font-medium">{status.label}</span>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <span className="font-mono text-sm text-muted-foreground">{tx.time}</span>
                  </td>
                  <td className="px-5 py-4">
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
