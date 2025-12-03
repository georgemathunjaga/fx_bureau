import { useState, useEffect } from "react";
import {
  ArrowUpRight,
  ArrowDownRight,
  TrendingUp,
  TrendingDown,
  MapPin,
  Clock,
  DollarSign,
  Activity,
  RefreshCw,
  X,
  CheckCircle2,
  AlertTriangle,
  Banknote,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { OnboardedBureau } from "@/lib/bureauStore";
import { cn } from "@/lib/utils";

interface Transaction {
  id: string;
  type: "buy" | "sell";
  amount: number;
  rate: number;
  currency: "USD" | "EUR" | "GBP";
  status: "completed" | "pending" | "processing";
  location: string;
  timestamp: Date;
  customer: string;
}

interface BureauTradingViewProps {
  bureau: OnboardedBureau;
  onClose: () => void;
}

const generateTransaction = (bureauName: string): Transaction => {
  const types: ("buy" | "sell")[] = ["buy", "sell"];
  const currencies: ("USD" | "EUR" | "GBP")[] = ["USD", "EUR", "GBP"];
  const statuses: ("completed" | "pending" | "processing")[] = ["completed", "completed", "completed", "pending", "processing"];
  const customers = ["John Doe", "Jane Smith", "Michael Johnson", "Sarah Williams", "David Brown", "Emily Davis"];
  
  return {
    id: `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    type: types[Math.floor(Math.random() * types.length)],
    amount: Math.floor(Math.random() * 4500) + 500,
    rate: 192.45 + (Math.random() * 2 - 1),
    currency: currencies[Math.floor(Math.random() * currencies.length)],
    status: statuses[Math.floor(Math.random() * statuses.length)],
    location: bureauName,
    timestamp: new Date(),
    customer: customers[Math.floor(Math.random() * customers.length)],
  };
};

export function BureauTradingView({ bureau, onClose }: BureauTradingViewProps) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [currentRate, setCurrentRate] = useState(192.45);
  const [rateChange, setRateChange] = useState(-0.33);
  const [dailyVolume, setDailyVolume] = useState(0);
  const [buyCount, setBuyCount] = useState(0);
  const [sellCount, setSellCount] = useState(0);
  const [isLive, setIsLive] = useState(true);

  // Generate initial transactions
  useEffect(() => {
    const initial: Transaction[] = [];
    for (let i = 0; i < 5; i++) {
      initial.push({
        ...generateTransaction(bureau.entityDetails.businessName),
        timestamp: new Date(Date.now() - Math.random() * 3600000),
      });
    }
    setTransactions(initial.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime()));
    
    const buys = initial.filter(t => t.type === "buy").length;
    setBuyCount(buys);
    setSellCount(initial.length - buys);
    setDailyVolume(initial.reduce((sum, t) => sum + t.amount, 0));
  }, [bureau]);

  // Simulate live trading
  useEffect(() => {
    if (!isLive) return;

    const interval = setInterval(() => {
      const newTx = generateTransaction(bureau.entityDetails.businessName);
      setTransactions(prev => [newTx, ...prev].slice(0, 20));
      
      if (newTx.type === "buy") {
        setBuyCount(prev => prev + 1);
      } else {
        setSellCount(prev => prev + 1);
      }
      
      setDailyVolume(prev => prev + newTx.amount);
      
      // Simulate rate fluctuation
      setCurrentRate(prev => {
        const change = (Math.random() * 0.1 - 0.05);
        setRateChange(change);
        return +(prev + change).toFixed(2);
      });
    }, 3000);

    return () => clearInterval(interval);
  }, [isLive, bureau]);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount);
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
            <Activity className="h-5 w-5 text-primary" />
            {bureau.entityDetails.businessName} - Live Trading
          </h2>
          <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
            <MapPin className="h-3 w-3" />
            {bureau.entityDetails.businessAddress}, {bureau.entityDetails.county}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsLive(!isLive)}
            className={cn(isLive && "border-success text-success")}
          >
            {isLive ? (
              <>
                <span className="h-2 w-2 rounded-full bg-success animate-pulse mr-2" />
                Live
              </>
            ) : (
              <>
                <RefreshCw className="h-4 w-4 mr-2" />
                Paused
              </>
            )}
          </Button>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-5 w-5" />
          </Button>
        </div>
      </div>

      {/* Live Rate & Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        {/* Current Rate */}
        <Card className="p-4 border-border bg-card">
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground uppercase tracking-wide">LRD/USD Rate</p>
            {rateChange >= 0 ? (
              <TrendingUp className="h-4 w-4 text-success" />
            ) : (
              <TrendingDown className="h-4 w-4 text-destructive" />
            )}
          </div>
          <p className="text-3xl font-bold text-foreground mt-2">{currentRate.toFixed(2)}</p>
          <p className={cn(
            "text-sm mt-1",
            rateChange >= 0 ? "text-success" : "text-destructive"
          )}>
            {rateChange >= 0 ? "+" : ""}{rateChange.toFixed(2)}%
          </p>
        </Card>

        {/* Daily Volume */}
        <Card className="p-4 border-border bg-card">
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground uppercase tracking-wide">Daily Volume</p>
            <DollarSign className="h-4 w-4 text-primary" />
          </div>
          <p className="text-3xl font-bold text-foreground mt-2">{formatCurrency(dailyVolume)}</p>
          <p className="text-sm text-muted-foreground mt-1">
            {buyCount + sellCount} transactions
          </p>
        </Card>

        {/* Buy Orders */}
        <Card className="p-4 border-border bg-card border-l-4 border-l-success">
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground uppercase tracking-wide">Buy Orders</p>
            <ArrowUpRight className="h-4 w-4 text-success" />
          </div>
          <p className="text-3xl font-bold text-success mt-2">{buyCount}</p>
          <Progress value={(buyCount / (buyCount + sellCount || 1)) * 100} className="mt-2 h-1.5 bg-muted [&>div]:bg-success" />
        </Card>

        {/* Sell Orders */}
        <Card className="p-4 border-border bg-card border-l-4 border-l-chart-1">
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground uppercase tracking-wide">Sell Orders</p>
            <ArrowDownRight className="h-4 w-4 text-chart-1" />
          </div>
          <p className="text-3xl font-bold text-chart-1 mt-2">{sellCount}</p>
          <Progress value={(sellCount / (buyCount + sellCount || 1)) * 100} className="mt-2 h-1.5 bg-muted [&>div]:bg-chart-1" />
        </Card>
      </div>

      {/* Live Transaction Feed */}
      <Card className="border-border bg-card overflow-hidden">
        <div className="p-4 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Banknote className="h-5 w-5 text-primary" />
            <h3 className="font-semibold text-foreground">Live Transaction Feed</h3>
          </div>
          {isLive && (
            <Badge variant="outline" className="bg-success/10 text-success border-success/30">
              <span className="h-1.5 w-1.5 rounded-full bg-success animate-pulse mr-1.5" />
              Streaming
            </Badge>
          )}
        </div>
        
        <ScrollArea className="h-[400px]">
          <div className="divide-y divide-border">
            {transactions.map((tx, index) => (
              <div
                key={tx.id}
                className={cn(
                  "p-4 flex items-center justify-between transition-all duration-500",
                  index === 0 && isLive && "bg-primary/5 animate-in fade-in slide-in-from-top-2"
                )}
              >
                <div className="flex items-center gap-4">
                  <div className={cn(
                    "h-10 w-10 rounded-full flex items-center justify-center",
                    tx.type === "buy" ? "bg-success/20" : "bg-chart-1/20"
                  )}>
                    {tx.type === "buy" ? (
                      <ArrowUpRight className="h-5 w-5 text-success" />
                    ) : (
                      <ArrowDownRight className="h-5 w-5 text-chart-1" />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-foreground capitalize">{tx.type} {tx.currency}</p>
                      <Badge variant="outline" className="text-xs">
                        {tx.currency}/LRD
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {tx.customer} • Rate: {tx.rate.toFixed(2)}
                    </p>
                  </div>
                </div>
                
                <div className="text-right flex items-center gap-6">
                  <div>
                    <p className={cn(
                      "font-semibold",
                      tx.type === "buy" ? "text-success" : "text-chart-1"
                    )}>
                      {tx.type === "buy" ? "+" : "-"}{formatCurrency(tx.amount)}
                    </p>
                    <p className="text-xs text-muted-foreground flex items-center justify-end gap-1">
                      <Clock className="h-3 w-3" />
                      {formatTime(tx.timestamp)}
                    </p>
                  </div>
                  <div className="w-24">
                    {tx.status === "completed" ? (
                      <Badge className="bg-success/20 text-success border-success/30 w-full justify-center">
                        <CheckCircle2 className="h-3 w-3 mr-1" />
                        Completed
                      </Badge>
                    ) : tx.status === "pending" ? (
                      <Badge className="bg-warning/20 text-warning border-warning/30 w-full justify-center">
                        <Clock className="h-3 w-3 mr-1" />
                        Pending
                      </Badge>
                    ) : (
                      <Badge className="bg-primary/20 text-primary border-primary/30 w-full justify-center">
                        <RefreshCw className="h-3 w-3 mr-1 animate-spin" />
                        Processing
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </Card>

      {/* Bureau Status Footer */}
      <div className="flex items-center justify-between p-4 bg-secondary/30 rounded-lg border border-border">
        <div className="flex items-center gap-4">
          <Badge variant="outline" className="bg-success/20 text-success border-success/30">
            <CheckCircle2 className="h-3 w-3 mr-1" />
            {bureau.status.charAt(0).toUpperCase() + bureau.status.slice(1)}
          </Badge>
          <Badge variant="outline" className="bg-primary/10 text-primary border-primary/30">
            Category {bureau.licenseCategory}
          </Badge>
          <span className="text-sm text-muted-foreground">
            License: {bureau.entityDetails.licenseNumber}
          </span>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <MapPin className="h-4 w-4" />
          GPS Location Verified
          <CheckCircle2 className="h-4 w-4 text-success" />
        </div>
      </div>
    </div>
  );
}
