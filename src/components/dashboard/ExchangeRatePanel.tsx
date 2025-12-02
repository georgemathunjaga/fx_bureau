import { TrendingUp, TrendingDown, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ExchangeRatePanel() {
  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <div>
          <h3 className="text-sm font-semibold text-foreground">Live Exchange Rate</h3>
          <p className="text-xs text-muted-foreground">CBL Official Rate • Updated 30s ago</p>
        </div>
        <Button variant="ghost" size="icon" className="h-8 w-8">
          <RefreshCw className="h-4 w-4" />
        </Button>
      </div>
      
      <div className="p-5">
        <div className="flex items-baseline gap-3">
          <span className="text-4xl font-bold font-mono text-foreground">192.45</span>
          <span className="text-lg text-muted-foreground">LRD/USD</span>
        </div>
        
        <div className="mt-3 flex items-center gap-2">
          <div className="flex items-center gap-1 rounded-full bg-success/10 px-2 py-1">
            <TrendingUp className="h-3 w-3 text-success" />
            <span className="text-xs font-medium text-success">+0.32%</span>
          </div>
          <span className="text-xs text-muted-foreground">24h change</span>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-4">
          <div className="rounded-lg bg-secondary/50 p-3">
            <p className="text-xs text-muted-foreground mb-1">Buy Rate</p>
            <p className="text-lg font-semibold font-mono text-success">191.80</p>
          </div>
          <div className="rounded-lg bg-secondary/50 p-3">
            <p className="text-xs text-muted-foreground mb-1">Sell Rate</p>
            <p className="text-lg font-semibold font-mono text-destructive">193.10</p>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-border">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Stabilization Rate</span>
            <span className="font-mono font-medium text-accent">190.00</span>
          </div>
          <div className="flex items-center justify-between text-sm mt-2">
            <span className="text-muted-foreground">Daily High</span>
            <span className="font-mono font-medium text-foreground">193.50</span>
          </div>
          <div className="flex items-center justify-between text-sm mt-2">
            <span className="text-muted-foreground">Daily Low</span>
            <span className="font-mono font-medium text-foreground">191.20</span>
          </div>
        </div>
      </div>
    </div>
  );
}
