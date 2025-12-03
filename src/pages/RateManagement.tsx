import { useState, useEffect } from "react";
import {
  TrendingUp,
  TrendingDown,
  Settings,
  Shield,
  AlertTriangle,
  CheckCircle2,
  Clock,
  RefreshCw,
  Lock,
  History,
  BarChart3,
  Activity,
  Globe,
  Building2,
  Users,
  Zap,
  Bell,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  LineChart,
  Line,
  BarChart,
  Bar,
} from "recharts";

interface RateHistory {
  time: string;
  rate: number;
  volume: number;
}

interface InterventionLog {
  id: string;
  type: "stabilization" | "limit_change" | "alert";
  rate?: number;
  rationale: string;
  initiatedBy: string;
  approvedBy?: string;
  timestamp: Date;
  status: "pending" | "approved" | "rejected" | "expired";
  duration?: string;
}

export default function RateManagement() {
  const { toast } = useToast();
  const [currentRate, setCurrentRate] = useState(192.45);
  const [stabilizationRate, setStabilizationRate] = useState(190.0);
  const [isStabilizationActive, setIsStabilizationActive] = useState(false);
  const [buyRate, setBuyRate] = useState(191.0);
  const [sellRate, setSellRate] = useState(193.1);
  const [dailyHigh, setDailyHigh] = useState(193.85);
  const [dailyLow, setDailyLow] = useState(191.20);
  const [rateChange, setRateChange] = useState(-0.33);
  const [rateHistory, setRateHistory] = useState<RateHistory[]>([]);
  const [interventionLogs, setInterventionLogs] = useState<InterventionLog[]>([]);
  const [syncedBureaus, setSyncedBureaus] = useState(42);
  const [totalBureaus, setTotalBureaus] = useState(45);
  const [lastComputation, setLastComputation] = useState(new Date());
  const [aggregatedVolume, setAggregatedVolume] = useState(534000);
  const [transactionCount, setTransactionCount] = useState(1247);
  
  // Fluctuation limits
  const [maxDeviation, setMaxDeviation] = useState(2.5);
  const [alertThreshold, setAlertThreshold] = useState(1.5);
  
  // Stabilization form
  const [newStabRate, setNewStabRate] = useState("");
  const [stabRationale, setStabRationale] = useState("");
  const [stabDuration, setStabDuration] = useState("24h");
  const [showStabDialog, setShowStabDialog] = useState(false);
  const [pendingApproval, setPendingApproval] = useState<InterventionLog | null>(null);

  // Generate initial rate history
  useEffect(() => {
    const now = Date.now();
    const history: RateHistory[] = [];
    let rate = 192.0;
    
    for (let i = 48; i >= 0; i--) {
      const change = (Math.random() - 0.48) * 0.4;
      rate = Math.max(189, Math.min(196, rate + change));
      history.push({
        time: new Date(now - i * 1800000).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
        rate: +rate.toFixed(2),
        volume: Math.floor(Math.random() * 50000) + 10000,
      });
    }
    
    setRateHistory(history);
    setCurrentRate(rate);
    setDailyHigh(Math.max(...history.map(h => h.rate)));
    setDailyLow(Math.min(...history.map(h => h.rate)));

    // Sample intervention logs
    setInterventionLogs([
      {
        id: "INT-001",
        type: "stabilization",
        rate: 190.0,
        rationale: "Market volatility exceeding acceptable limits due to external economic factors",
        initiatedBy: "Dr. J. Dennis",
        approvedBy: "Gov. A. Weeks",
        timestamp: new Date(Date.now() - 86400000),
        status: "approved",
        duration: "24 hours",
      },
      {
        id: "INT-002",
        type: "limit_change",
        rationale: "Adjusted fluctuation limits for holiday trading period",
        initiatedBy: "M. Johnson",
        approvedBy: "Dr. J. Dennis",
        timestamp: new Date(Date.now() - 172800000),
        status: "approved",
      },
      {
        id: "INT-003",
        type: "alert",
        rationale: "Rate approaching upper fluctuation limit - monitoring required",
        initiatedBy: "System",
        timestamp: new Date(Date.now() - 3600000),
        status: "pending",
      },
    ]);
  }, []);

  // Simulate rate updates
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentRate(prev => {
        const change = (Math.random() - 0.5) * 0.15;
        const newRate = isStabilizationActive 
          ? stabilizationRate + (Math.random() - 0.5) * 0.1
          : Math.max(189, Math.min(196, prev + change));
        
        setRateHistory(prevHistory => {
          const newPoint = {
            time: new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
            rate: +newRate.toFixed(2),
            volume: Math.floor(Math.random() * 50000) + 10000,
          };
          return [...prevHistory.slice(-47), newPoint];
        });
        
        setBuyRate(+(newRate - 1.45).toFixed(2));
        setSellRate(+(newRate + 0.65).toFixed(2));
        setRateChange(((newRate - 192.45) / 192.45 * 100));
        setLastComputation(new Date());
        setAggregatedVolume(prev => prev + Math.floor(Math.random() * 5000));
        setTransactionCount(prev => prev + Math.floor(Math.random() * 5));
        
        return +newRate.toFixed(2);
      });
    }, 5000);
    
    return () => clearInterval(interval);
  }, [isStabilizationActive, stabilizationRate]);

  const handleStabilizationSubmit = () => {
    if (!newStabRate || !stabRationale) {
      toast({
        title: "Missing Information",
        description: "Please provide rate and rationale for intervention.",
        variant: "destructive",
      });
      return;
    }

    const newIntervention: InterventionLog = {
      id: `INT-${Date.now()}`,
      type: "stabilization",
      rate: parseFloat(newStabRate),
      rationale: stabRationale,
      initiatedBy: "Admin User",
      timestamp: new Date(),
      status: "pending",
      duration: stabDuration,
    };

    setPendingApproval(newIntervention);
    setShowStabDialog(false);
    
    toast({
      title: "Stabilization Rate Submitted",
      description: "Awaiting second authorization (Maker-Checker approval).",
    });
  };

  const handleApproveIntervention = () => {
    if (!pendingApproval) return;

    const approved = {
      ...pendingApproval,
      status: "approved" as const,
      approvedBy: "CBL Supervisor",
    };

    setInterventionLogs(prev => [approved, ...prev]);
    setStabilizationRate(pendingApproval.rate || 190);
    setIsStabilizationActive(true);
    setPendingApproval(null);
    setNewStabRate("");
    setStabRationale("");

    toast({
      title: "Stabilization Rate Activated",
      description: `New rate of ${pendingApproval.rate} LRD/USD is now active.`,
    });
  };

  const handleRejectIntervention = () => {
    if (!pendingApproval) return;

    const rejected = {
      ...pendingApproval,
      status: "rejected" as const,
      approvedBy: "CBL Supervisor",
    };

    setInterventionLogs(prev => [rejected, ...prev]);
    setPendingApproval(null);
    setNewStabRate("");
    setStabRationale("");

    toast({
      title: "Intervention Rejected",
      description: "The stabilization rate request has been rejected.",
      variant: "destructive",
    });
  };

  const volatilityData = rateHistory.slice(-24).map((h, i) => ({
    ...h,
    forecast: h.rate + (Math.random() - 0.5) * 0.5,
    upperBand: h.rate + maxDeviation,
    lowerBand: h.rate - maxDeviation,
  }));

  return (
    <>
      {/* Page Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <BarChart3 className="h-6 w-6 text-primary" />
            Rate Management & Stabilization
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Automated rate computation, market intervention controls, and analytics
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="outline" className={cn(
            "gap-1",
            isStabilizationActive ? "bg-warning/10 text-warning border-warning/30" : "bg-success/10 text-success border-success/30"
          )}>
            {isStabilizationActive ? (
              <>
                <Lock className="h-3 w-3" />
                Stabilization Active
              </>
            ) : (
              <>
                <Activity className="h-3 w-3" />
                Market Rate Active
              </>
            )}
          </Badge>
        </div>
      </div>

      <Tabs defaultValue="dashboard" className="space-y-6">
        <TabsList className="bg-secondary/50 border border-border">
          <TabsTrigger value="dashboard" className="gap-2">
            <Activity className="h-4 w-4" />
            Live Dashboard
          </TabsTrigger>
          <TabsTrigger value="intervention" className="gap-2">
            <Shield className="h-4 w-4" />
            Intervention Controls
          </TabsTrigger>
          <TabsTrigger value="analytics" className="gap-2">
            <TrendingUp className="h-4 w-4" />
            Analytics & Forecasting
          </TabsTrigger>
          <TabsTrigger value="history" className="gap-2">
            <History className="h-4 w-4" />
            Intervention Log
          </TabsTrigger>
        </TabsList>

        {/* Live Dashboard Tab */}
        <TabsContent value="dashboard" className="space-y-6">
          {/* Rate Cards */}
          <div className="grid gap-4 md:grid-cols-5">
            <Card className="p-4 border-border bg-card col-span-2">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs text-muted-foreground uppercase tracking-wide">CBL Official Rate</p>
                <Badge variant="outline" className={cn(
                  "text-xs",
                  isStabilizationActive ? "bg-warning/10 text-warning" : "bg-primary/10 text-primary"
                )}>
                  {isStabilizationActive ? "Stabilized" : "Automated"}
                </Badge>
              </div>
              <p className="text-4xl font-bold text-foreground font-mono">{currentRate.toFixed(2)}</p>
              <p className={cn(
                "text-sm mt-1 flex items-center gap-1",
                rateChange >= 0 ? "text-success" : "text-destructive"
              )}>
                {rateChange >= 0 ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownRight className="h-4 w-4" />}
                {rateChange >= 0 ? "+" : ""}{rateChange.toFixed(2)}% (24h)
              </p>
            </Card>

            <Card className="p-4 border-border bg-card border-l-4 border-l-success">
              <p className="text-xs text-muted-foreground uppercase tracking-wide">Buy Rate</p>
              <p className="text-2xl font-bold text-success font-mono mt-2">{buyRate.toFixed(2)}</p>
              <p className="text-xs text-muted-foreground">Bureau buys USD</p>
            </Card>

            <Card className="p-4 border-border bg-card border-l-4 border-l-chart-1">
              <p className="text-xs text-muted-foreground uppercase tracking-wide">Sell Rate</p>
              <p className="text-2xl font-bold text-chart-1 font-mono mt-2">{sellRate.toFixed(2)}</p>
              <p className="text-xs text-muted-foreground">Bureau sells USD</p>
            </Card>

            <Card className="p-4 border-border bg-card">
              <p className="text-xs text-muted-foreground uppercase tracking-wide">24h High / Low</p>
              <div className="mt-2 space-y-1">
                <div className="flex justify-between">
                  <span className="text-xs">High</span>
                  <span className="font-mono font-semibold text-success">{dailyHigh.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs">Low</span>
                  <span className="font-mono font-semibold text-destructive">{dailyLow.toFixed(2)}</span>
                </div>
              </div>
            </Card>
          </div>

          {/* Computation Engine & Sync Status */}
          <div className="grid gap-6 lg:grid-cols-3">
            <Card className="p-6 border-border bg-card lg:col-span-2">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-foreground flex items-center gap-2">
                  <Zap className="h-5 w-5 text-primary" />
                  Rate Computation Engine
                </h3>
                <Badge className="bg-success/20 text-success">
                  <span className="h-1.5 w-1.5 rounded-full bg-success animate-pulse mr-1.5" />
                  Running
                </Badge>
              </div>
              
              <div className="grid gap-4 md:grid-cols-3 mb-4">
                <div className="p-3 rounded-lg bg-secondary/30">
                  <p className="text-xs text-muted-foreground">Aggregated Volume</p>
                  <p className="text-xl font-bold font-mono">${(aggregatedVolume / 1000).toFixed(0)}K</p>
                </div>
                <div className="p-3 rounded-lg bg-secondary/30">
                  <p className="text-xs text-muted-foreground">Transaction Count</p>
                  <p className="text-xl font-bold font-mono">{transactionCount.toLocaleString()}</p>
                </div>
                <div className="p-3 rounded-lg bg-secondary/30">
                  <p className="text-xs text-muted-foreground">Last Computation</p>
                  <p className="text-sm font-mono">{lastComputation.toLocaleTimeString()}</p>
                </div>
              </div>

              <div className="h-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={rateHistory.slice(-24)} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="rateGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="time" tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} tickLine={false} axisLine={false} />
                    <YAxis domain={['dataMin - 1', 'dataMax + 1']} tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} tickLine={false} axisLine={false} />
                    <Tooltip
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }}
                      formatter={(value: number) => [`${value.toFixed(2)} LRD`, 'Rate']}
                    />
                    {isStabilizationActive && (
                      <ReferenceLine y={stabilizationRate} stroke="hsl(var(--warning))" strokeDasharray="5 5" label={{ value: 'Stabilization', fill: 'hsl(var(--warning))', fontSize: 10 }} />
                    )}
                    <Area type="monotone" dataKey="rate" stroke="hsl(var(--primary))" strokeWidth={2} fill="url(#rateGradient)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card className="p-6 border-border bg-card">
              <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                <Globe className="h-5 w-5 text-primary" />
                Rate Dissemination
              </h3>
              
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-muted-foreground">FX Bureaus Synced</span>
                    <span className="font-semibold">{syncedBureaus}/{totalBureaus}</span>
                  </div>
                  <Progress value={(syncedBureaus / totalBureaus) * 100} className="h-2" />
                  <p className="text-xs text-muted-foreground mt-1">{((syncedBureaus / totalBureaus) * 100).toFixed(1)}% synchronized</p>
                </div>

                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-muted-foreground">MNOs Synced</span>
                    <span className="font-semibold">3/3</span>
                  </div>
                  <Progress value={100} className="h-2" />
                  <p className="text-xs text-muted-foreground mt-1">100% synchronized</p>
                </div>

                <div className="pt-3 border-t border-border">
                  <p className="text-xs text-muted-foreground mb-2">Sync Status</p>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2">
                        <Building2 className="h-4 w-4 text-muted-foreground" />
                        Liberty Currency
                      </span>
                      <Badge className="bg-success/20 text-success text-xs">Live</Badge>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2">
                        <Building2 className="h-4 w-4 text-muted-foreground" />
                        Global FX
                      </span>
                      <Badge className="bg-success/20 text-success text-xs">Live</Badge>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2">
                        <Building2 className="h-4 w-4 text-muted-foreground" />
                        Atlantic Exchange
                      </span>
                      <Badge className="bg-warning/20 text-warning text-xs">Delayed</Badge>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </TabsContent>

        {/* Intervention Controls Tab */}
        <TabsContent value="intervention" className="space-y-6">
          {/* Pending Approval Alert */}
          {pendingApproval && (
            <Card className="p-4 border-warning bg-warning/5 animate-in fade-in">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <div className="h-10 w-10 rounded-lg bg-warning/20 flex items-center justify-center">
                    <AlertTriangle className="h-5 w-5 text-warning" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground">Pending Maker-Checker Approval</h4>
                    <p className="text-sm text-muted-foreground">
                      Stabilization rate of <span className="font-mono font-semibold">{pendingApproval.rate}</span> LRD/USD awaiting authorization
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">Initiated by: {pendingApproval.initiatedBy}</p>
                    <p className="text-xs text-muted-foreground">Rationale: {pendingApproval.rationale}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={handleRejectIntervention}>
                    Reject
                  </Button>
                  <Button size="sm" onClick={handleApproveIntervention}>
                    <CheckCircle2 className="h-4 w-4 mr-1" />
                    Approve
                  </Button>
                </div>
              </div>
            </Card>
          )}

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Stabilization Rate Input */}
            <Card className="p-6 border-border bg-card">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-foreground flex items-center gap-2">
                  <Lock className="h-5 w-5 text-primary" />
                  Stabilization Rate Control
                </h3>
                <Switch
                  checked={isStabilizationActive}
                  onCheckedChange={setIsStabilizationActive}
                />
              </div>

              <div className="space-y-4">
                <div className="p-4 rounded-lg bg-secondary/30">
                  <p className="text-xs text-muted-foreground mb-1">Current Stabilization Rate</p>
                  <p className="text-3xl font-bold font-mono text-foreground">{stabilizationRate.toFixed(2)}</p>
                  <Badge className={cn(
                    "mt-2",
                    isStabilizationActive ? "bg-warning/20 text-warning" : "bg-muted text-muted-foreground"
                  )}>
                    {isStabilizationActive ? "Active" : "Inactive"}
                  </Badge>
                </div>

                <Dialog open={showStabDialog} onOpenChange={setShowStabDialog}>
                  <DialogTrigger asChild>
                    <Button className="w-full" variant="outline">
                      <Settings className="h-4 w-4 mr-2" />
                      Set New Stabilization Rate
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Set Stabilization Rate</DialogTitle>
                      <DialogDescription>
                        This action requires Maker-Checker authorization. The rate will be pending until approved by a second supervisor.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label>Stabilization Rate (LRD/USD)</Label>
                        <Input
                          type="number"
                          placeholder="190.00"
                          value={newStabRate}
                          onChange={(e) => setNewStabRate(e.target.value)}
                          className="font-mono"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Duration</Label>
                        <Select value={stabDuration} onValueChange={setStabDuration}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="6h">6 Hours</SelectItem>
                            <SelectItem value="12h">12 Hours</SelectItem>
                            <SelectItem value="24h">24 Hours</SelectItem>
                            <SelectItem value="48h">48 Hours</SelectItem>
                            <SelectItem value="indefinite">Until Manually Deactivated</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Rationale for Intervention</Label>
                        <Textarea
                          placeholder="Provide justification for this rate intervention..."
                          value={stabRationale}
                          onChange={(e) => setStabRationale(e.target.value)}
                          rows={3}
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setShowStabDialog(false)}>Cancel</Button>
                      <Button onClick={handleStabilizationSubmit}>
                        <Shield className="h-4 w-4 mr-2" />
                        Submit for Approval
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>

                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <Lock className="h-3 w-3" />
                  Requires two-step authorization (Maker-Checker)
                </p>
              </div>
            </Card>

            {/* Rate Fluctuation Limits */}
            <Card className="p-6 border-border bg-card">
              <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-primary" />
                Rate Fluctuation Limits
              </h3>

              <div className="space-y-6">
                <div>
                  <div className="flex justify-between mb-2">
                    <Label>Maximum Deviation from Official Rate</Label>
                    <span className="font-mono text-sm">{maxDeviation.toFixed(1)}%</span>
                  </div>
                  <Slider
                    value={[maxDeviation]}
                    onValueChange={([v]) => setMaxDeviation(v)}
                    min={0.5}
                    max={5}
                    step={0.1}
                    className="mb-1"
                  />
                  <p className="text-xs text-muted-foreground">
                    Transactions beyond this limit will be flagged
                  </p>
                </div>

                <div>
                  <div className="flex justify-between mb-2">
                    <Label>Alert Threshold</Label>
                    <span className="font-mono text-sm">{alertThreshold.toFixed(1)}%</span>
                  </div>
                  <Slider
                    value={[alertThreshold]}
                    onValueChange={([v]) => setAlertThreshold(v)}
                    min={0.5}
                    max={maxDeviation}
                    step={0.1}
                    className="mb-1"
                  />
                  <p className="text-xs text-muted-foreground">
                    Automated alerts when market approaches this threshold
                  </p>
                </div>

                <div className="p-3 rounded-lg bg-secondary/30">
                  <p className="text-xs text-muted-foreground mb-2">Current Rate Band</p>
                  <div className="flex items-center justify-between font-mono">
                    <span className="text-destructive">{(currentRate * (1 - maxDeviation / 100)).toFixed(2)}</span>
                    <span className="text-muted-foreground">—</span>
                    <span className="font-semibold">{currentRate.toFixed(2)}</span>
                    <span className="text-muted-foreground">—</span>
                    <span className="text-success">{(currentRate * (1 + maxDeviation / 100)).toFixed(2)}</span>
                  </div>
                </div>

                <Button variant="outline" className="w-full">
                  <Bell className="h-4 w-4 mr-2" />
                  Configure Alert Recipients
                </Button>
              </div>
            </Card>
          </div>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="p-6 border-border bg-card">
              <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                Volatility Forecast
              </h3>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={volatilityData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <XAxis dataKey="time" tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} />
                    <YAxis domain={['dataMin - 2', 'dataMax + 2']} tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} />
                    <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} />
                    <Line type="monotone" dataKey="upperBand" stroke="hsl(var(--destructive))" strokeDasharray="3 3" dot={false} />
                    <Line type="monotone" dataKey="lowerBand" stroke="hsl(var(--success))" strokeDasharray="3 3" dot={false} />
                    <Line type="monotone" dataKey="rate" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="forecast" stroke="hsl(var(--warning))" strokeDasharray="5 5" dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <div className="flex gap-4 mt-4 text-xs">
                <span className="flex items-center gap-1"><span className="h-2 w-4 bg-primary rounded" /> Actual Rate</span>
                <span className="flex items-center gap-1"><span className="h-2 w-4 bg-warning rounded" /> Forecast</span>
                <span className="flex items-center gap-1"><span className="h-2 w-4 bg-destructive rounded" /> Upper Limit</span>
                <span className="flex items-center gap-1"><span className="h-2 w-4 bg-success rounded" /> Lower Limit</span>
              </div>
            </Card>

            <Card className="p-6 border-border bg-card">
              <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-primary" />
                Trading Volume Distribution
              </h3>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={rateHistory.slice(-12)} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <XAxis dataKey="time" tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} />
                    <YAxis tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} tickFormatter={(v) => `$${(v/1000).toFixed(0)}K`} />
                    <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} formatter={(v: number) => [`$${(v/1000).toFixed(1)}K`, 'Volume']} />
                    <Bar dataKey="volume" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>
        </TabsContent>

        {/* History Tab */}
        <TabsContent value="history">
          <Card className="border-border bg-card">
            <div className="p-4 border-b border-border">
              <h3 className="font-semibold text-foreground flex items-center gap-2">
                <History className="h-5 w-5 text-primary" />
                Intervention History Log
              </h3>
            </div>
            <ScrollArea className="h-[500px]">
              <div className="divide-y divide-border">
                {interventionLogs.map((log) => (
                  <div key={log.id} className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3">
                        <div className={cn(
                          "h-10 w-10 rounded-lg flex items-center justify-center",
                          log.type === "stabilization" ? "bg-warning/20" :
                          log.type === "limit_change" ? "bg-primary/20" : "bg-destructive/20"
                        )}>
                          {log.type === "stabilization" ? <Lock className="h-5 w-5 text-warning" /> :
                           log.type === "limit_change" ? <Settings className="h-5 w-5 text-primary" /> :
                           <AlertTriangle className="h-5 w-5 text-destructive" />}
                        </div>
                        <div>
                          <p className="font-medium text-foreground capitalize">
                            {log.type.replace("_", " ")}
                            {log.rate && <span className="font-mono ml-2">@ {log.rate} LRD/USD</span>}
                          </p>
                          <p className="text-sm text-muted-foreground">{log.rationale}</p>
                          <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                            <span>Initiated: {log.initiatedBy}</span>
                            {log.approvedBy && <span>Approved: {log.approvedBy}</span>}
                            {log.duration && <span>Duration: {log.duration}</span>}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <Badge className={cn(
                          log.status === "approved" ? "bg-success/20 text-success" :
                          log.status === "rejected" ? "bg-destructive/20 text-destructive" :
                          log.status === "pending" ? "bg-warning/20 text-warning" :
                          "bg-muted text-muted-foreground"
                        )}>
                          {log.status}
                        </Badge>
                        <p className="text-xs text-muted-foreground mt-1">
                          {log.timestamp.toLocaleDateString()} {log.timestamp.toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </Card>
        </TabsContent>
      </Tabs>
    </>
  );
}
