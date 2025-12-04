import { useState, useEffect, useRef } from "react";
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
  Banknote,
  BarChart3,
  Wallet,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { OnboardedBureau } from "@/lib/bureauStore";
import { cn } from "@/lib/utils";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import { AccountBalancesPanel } from "./AccountBalancesPanel";

interface PricePoint {
  time: string;
  price: number;
  volume: number;
}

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
  const [priceHistory, setPriceHistory] = useState<PricePoint[]>([]);
  const [highPrice, setHighPrice] = useState(192.45);
  const [lowPrice, setLowPrice] = useState(192.45);
  const openPrice = useRef(192.45);

  // Generate initial price history
  useEffect(() => {
    const now = Date.now();
    const initialHistory: PricePoint[] = [];
    let price = 192.45;
    
    for (let i = 30; i >= 0; i--) {
      const change = (Math.random() - 0.5) * 0.3;
      price = Math.max(190, Math.min(195, price + change));
      initialHistory.push({
        time: new Date(now - i * 2000).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
        price: +price.toFixed(2),
        volume: Math.floor(Math.random() * 5000) + 1000,
      });
    }
    
    setPriceHistory(initialHistory);
    setCurrentRate(price);
    openPrice.current = initialHistory[0].price;
    setHighPrice(Math.max(...initialHistory.map(p => p.price)));
    setLowPrice(Math.min(...initialHistory.map(p => p.price)));
  }, [bureau]);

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
        const volatility = 0.15;
        const trend = Math.random() > 0.5 ? 0.02 : -0.02;
        const change = (Math.random() - 0.5) * volatility + trend;
        const newRate = Math.max(190, Math.min(195, prev + change));
        const percentChange = ((newRate - openPrice.current) / openPrice.current) * 100;
        setRateChange(percentChange);
        
        // Update price history
        setPriceHistory(prevHistory => {
          const newPoint: PricePoint = {
            time: new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
            price: +newRate.toFixed(2),
            volume: newTx.amount,
          };
          const updated = [...prevHistory, newPoint].slice(-40);
          setHighPrice(Math.max(...updated.map(p => p.price)));
          setLowPrice(Math.min(...updated.map(p => p.price)));
          return updated;
        });
        
        return +newRate.toFixed(2);
      });
    }, 2000);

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
            {bureau.entityDetails.businessName}
          </h2>
          <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
            <MapPin className="h-3 w-3" />
            {bureau.entityDetails.businessAddress}, {bureau.entityDetails.county}
          </p>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="h-5 w-5" />
        </Button>
      </div>

      <Tabs defaultValue="trading" className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-4">
          <TabsTrigger value="trading" className="flex items-center gap-2">
            <Activity className="h-4 w-4" />
            Live Trading
          </TabsTrigger>
          <TabsTrigger value="accounts" className="flex items-center gap-2">
            <Wallet className="h-4 w-4" />
            Account & History
          </TabsTrigger>
        </TabsList>

        <TabsContent value="accounts" className="space-y-4">
          <AccountBalancesPanel bureauId={bureau.id} />
        </TabsContent>

        <TabsContent value="trading" className="space-y-6">
          {/* Live Controls */}
          <div className="flex justify-end">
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
          </div>

      {/* Live Rate & Stats */}
      <div className="grid gap-4 md:grid-cols-5">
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

        {/* High/Low */}
        <Card className="p-4 border-border bg-card">
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground uppercase tracking-wide">24h High/Low</p>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </div>
          <div className="mt-2 space-y-1">
            <div className="flex justify-between">
              <span className="text-xs text-muted-foreground">High</span>
              <span className="text-sm font-semibold text-success">{highPrice.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-xs text-muted-foreground">Low</span>
              <span className="text-sm font-semibold text-destructive">{lowPrice.toFixed(2)}</span>
            </div>
          </div>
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

      {/* Live Trading Chart */}
      <Card className="border-border bg-card overflow-hidden">
        <div className="p-4 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            <h3 className="font-semibold text-foreground">LRD/USD Exchange Rate</h3>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 text-xs">
              <span className="h-2 w-2 rounded-full bg-success" />
              <span className="text-muted-foreground">Open: {openPrice.current.toFixed(2)}</span>
            </div>
            <div className="flex items-center gap-1 text-xs">
              <span className={cn("h-2 w-2 rounded-full", rateChange >= 0 ? "bg-success" : "bg-destructive")} />
              <span className="text-muted-foreground">Current: {currentRate.toFixed(2)}</span>
            </div>
            {isLive && (
              <Badge variant="outline" className="bg-success/10 text-success border-success/30">
                <span className="h-1.5 w-1.5 rounded-full bg-success animate-pulse mr-1.5" />
                Live
              </Badge>
            )}
          </div>
        </div>
        
        <div className="p-4 h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={priceHistory} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="priceGradientUp" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--success))" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(var(--success))" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="priceGradientDown" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--destructive))" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(var(--destructive))" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis 
                dataKey="time" 
                tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
                axisLine={{ stroke: 'hsl(var(--border))' }}
                tickLine={false}
                interval="preserveStartEnd"
              />
              <YAxis 
                domain={['dataMin - 0.5', 'dataMax + 0.5']}
                tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
                axisLine={{ stroke: 'hsl(var(--border))' }}
                tickLine={false}
                tickFormatter={(value) => value.toFixed(2)}
                width={50}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                }}
                labelStyle={{ color: 'hsl(var(--foreground))', fontWeight: 600 }}
                itemStyle={{ color: 'hsl(var(--muted-foreground))' }}
                formatter={(value: number) => [`${value.toFixed(2)} LRD`, 'Rate']}
              />
              <ReferenceLine 
                y={openPrice.current} 
                stroke="hsl(var(--muted-foreground))" 
                strokeDasharray="3 3" 
                strokeOpacity={0.5}
              />
              <Area
                type="monotone"
                dataKey="price"
                stroke={rateChange >= 0 ? "hsl(var(--success))" : "hsl(var(--destructive))"}
                strokeWidth={2}
                fill={rateChange >= 0 ? "url(#priceGradientUp)" : "url(#priceGradientDown)"}
                animationDuration={300}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>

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
        
        <ScrollArea className="h-[300px]">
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

        </TabsContent>
      </Tabs>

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
