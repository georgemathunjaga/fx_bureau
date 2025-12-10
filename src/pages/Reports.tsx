import { useEffect, useState } from "react";
import { 
  FileText, 
  Download, 
  Search, 
  Filter, 
  BarChart3, 
  TrendingUp, 
  Shield, 
  MapPin,
  Clock,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Activity,
  Building2,
  Smartphone,
  DollarSign,
  RefreshCw,
  Calendar,
  FileCheck,
  Eye,
  Printer,
  ChevronDown,
  ArrowUpRight,
  ArrowDownRight
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  ComposedChart
} from "recharts";
import { getBureaus, OnboardedBureau } from "@/lib/bureauStore";

// Sample data for charts
const volumeTrendData = [
  { date: "Mon", bureaus: 2400000, mnos: 1200000, banks: 800000 },
  { date: "Tue", bureaus: 2800000, mnos: 1400000, banks: 900000 },
  { date: "Wed", bureaus: 3200000, mnos: 1800000, banks: 1100000 },
  { date: "Thu", bureaus: 2900000, mnos: 1600000, banks: 950000 },
  { date: "Fri", bureaus: 3500000, mnos: 2000000, banks: 1200000 },
  { date: "Sat", bureaus: 2100000, mnos: 1100000, banks: 600000 },
  { date: "Sun", bureaus: 1800000, mnos: 900000, banks: 400000 },
];

const liquidityData = [
  { time: "00:00", lrd: 45000000, usd: 234000 },
  { time: "04:00", lrd: 42000000, usd: 218000 },
  { time: "08:00", lrd: 58000000, usd: 302000 },
  { time: "12:00", lrd: 72000000, usd: 374000 },
  { time: "16:00", lrd: 68000000, usd: 353000 },
  { time: "20:00", lrd: 52000000, usd: 270000 },
];

const forecastData = [
  { date: "Dec 4", actual: 192.45, forecast: 192.80, upper: 194.20, lower: 191.40 },
  { date: "Dec 5", actual: null, forecast: 193.10, upper: 195.00, lower: 191.20 },
  { date: "Dec 6", actual: null, forecast: 193.50, upper: 195.80, lower: 191.20 },
  { date: "Dec 7", actual: null, forecast: 193.20, upper: 195.50, lower: 190.90 },
  { date: "Dec 8", actual: null, forecast: 192.80, upper: 195.00, lower: 190.60 },
  { date: "Dec 9", actual: null, forecast: 192.50, upper: 194.80, lower: 190.20 },
  { date: "Dec 10", actual: null, forecast: 192.30, upper: 194.60, lower: 190.00 },
];

const entityDistribution = [
  { name: "FX Bureaus", value: 68, color: "hsl(var(--chart-1))" },
  { name: "MNOs", value: 22, color: "hsl(var(--chart-2))" },
  { name: "Banks", value: 10, color: "hsl(var(--chart-3))" },
];

const auditTrailData = [
  { id: "AUD-001", timestamp: "2024-12-03 14:32:15", user: "John Doe", action: "Transaction Executed", entity: "Metro FX Bureau", location: "Monrovia", status: "success" },
  { id: "AUD-002", timestamp: "2024-12-03 14:28:42", user: "System", action: "Rate Update", entity: "CBL System", location: "Central", status: "success" },
  { id: "AUD-003", timestamp: "2024-12-03 14:25:18", user: "Jane Smith", action: "Account Frozen", entity: "Quick Cash FX", location: "Buchanan", status: "warning" },
  { id: "AUD-004", timestamp: "2024-12-03 14:20:05", user: "Mike Johnson", action: "Login Attempt", entity: "City Exchange", location: "Unknown", status: "error" },
  { id: "AUD-005", timestamp: "2024-12-03 14:15:33", user: "Sarah Brown", action: "KYC Verification", entity: "Global FX", location: "Monrovia", status: "success" },
  { id: "AUD-006", timestamp: "2024-12-03 14:10:22", user: "System", action: "Compliance Alert", entity: "Fast Money FX", location: "Gbarnga", status: "warning" },
];

const complianceAlerts = [
  { id: "ALT-001", type: "Geolocation Mismatch", entity: "Quick Cash FX", severity: "high", time: "5 min ago", status: "pending" },
  { id: "ALT-002", type: "Rate Deviation", entity: "Metro Exchange", severity: "medium", time: "12 min ago", status: "investigating" },
  { id: "ALT-003", type: "Volume Spike", entity: "City FX Bureau", severity: "low", time: "25 min ago", status: "resolved" },
  { id: "ALT-004", type: "AML Flag", entity: "Global Money", severity: "high", time: "32 min ago", status: "pending" },
  { id: "ALT-005", type: "License Expiry", entity: "Fast Exchange", severity: "medium", time: "1 hr ago", status: "investigating" },
];

const mnoComplianceData = [
  { name: "MTN Mobile Money", transactions: 12450, volume: "$2.4M", compliance: 98.5, alerts: 2, status: "compliant" },
  { name: "Orange Money", transactions: 8920, volume: "$1.8M", compliance: 96.2, alerts: 5, status: "review" },
  { name: "Lonestar Cell MTN", transactions: 6780, volume: "$1.2M", compliance: 99.1, alerts: 0, status: "compliant" },
];

export default function Reports() {
  const [searchTerm, setSearchTerm] = useState("");
  const [timeRange, setTimeRange] = useState("7d");
  const [receiptId, setReceiptId] = useState("");
  const [bureaus, setBureaus] = useState<OnboardedBureau[]>([]);

  useEffect(() => {
    setBureaus(getBureaus());
  }, []);

  const activeBureausCount = bureaus.filter((b) => b.status === "active").length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Reports & Analytics</h1>
          <p className="text-sm text-muted-foreground">Unified reporting and real-time regulatory oversight</p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-32 bg-secondary border-border">
              <Calendar className="h-4 w-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="24h">Last 24h</SelectItem>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="90d">Last 90 days</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" className="border-border">
            <Download className="h-4 w-4 mr-2" />
            Export All
          </Button>
        </div>
      </div>

      {/* Main Tabs */}
      <Tabs defaultValue="dashboard" className="space-y-6">
        <TabsList className="bg-secondary/50 border border-border p-1">
          <TabsTrigger value="dashboard" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            <BarChart3 className="h-4 w-4 mr-2" />
            Regulatory Dashboard
          </TabsTrigger>
          <TabsTrigger value="analytics" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            <TrendingUp className="h-4 w-4 mr-2" />
            Analytics & Forecasting
          </TabsTrigger>
          <TabsTrigger value="audit" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            <Shield className="h-4 w-4 mr-2" />
            Audit Trail
          </TabsTrigger>
          <TabsTrigger value="mno" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            <Smartphone className="h-4 w-4 mr-2" />
            MNO Reports
          </TabsTrigger>
        </TabsList>

        {/* Regulatory Dashboard Tab */}
        <TabsContent value="dashboard" className="space-y-6">
          {/* KPI Summary */}
          <div className="grid grid-cols-4 gap-4">
            <div className="rounded-xl border border-border bg-card p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Transactions</p>
                  <p className="text-2xl font-bold font-mono text-foreground">48,392</p>
                  <div className="flex items-center gap-1 mt-1">
                    <ArrowUpRight className="h-3 w-3 text-success" />
                    <span className="text-xs text-success">+12.4%</span>
                  </div>
                </div>
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Activity className="h-5 w-5 text-primary" />
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-card p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Daily Volume (USD)</p>
                  <p className="text-2xl font-bold font-mono text-foreground">$4.2M</p>
                  <div className="flex items-center gap-1 mt-1">
                    <ArrowUpRight className="h-3 w-3 text-success" />
                    <span className="text-xs text-success">+8.7%</span>
                  </div>
                </div>
                <div className="h-10 w-10 rounded-lg bg-success/10 flex items-center justify-center">
                  <DollarSign className="h-5 w-5 text-success" />
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-card p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Active Bureaus</p>
                  <p className="text-2xl font-bold font-mono text-foreground">{activeBureausCount.toString()}</p>
                  <div className="flex items-center gap-1 mt-1">
                    <span className="text-xs text-muted-foreground">of 142 licensed</span>
                  </div>
                </div>
                <div className="h-10 w-10 rounded-lg bg-chart-3/10 flex items-center justify-center">
                  <Building2 className="h-5 w-5 text-chart-3" />
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-card p-5 cursor-pointer hover:border-destructive/50 transition-colors">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Compliance Alerts</p>
                  <p className="text-2xl font-bold font-mono text-destructive">7</p>
                  <div className="flex items-center gap-1 mt-1">
                    <span className="text-xs text-destructive">3 critical</span>
                  </div>
                </div>
                <div className="h-10 w-10 rounded-lg bg-destructive/10 flex items-center justify-center animate-pulse">
                  <AlertTriangle className="h-5 w-5 text-destructive" />
                </div>
              </div>
            </div>
          </div>

          {/* Transaction Flow Map & Intervention Log */}
          <div className="grid grid-cols-3 gap-6">
            {/* Transaction Flow Map */}
            <div className="col-span-2 rounded-xl border border-border bg-card p-5">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-foreground">Transaction Flow Map</h3>
                  <p className="text-xs text-muted-foreground">Real-time geolocated activities</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="bg-success/10 text-success border-success/20">
                    <span className="h-2 w-2 rounded-full bg-success mr-1.5 animate-pulse" />
                    Live
                  </Badge>
                  <Select defaultValue="all">
                    <SelectTrigger className="w-32 h-8 text-xs bg-secondary border-border">
                      <Filter className="h-3 w-3 mr-1" />
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Entities</SelectItem>
                      <SelectItem value="flagged">Flagged Only</SelectItem>
                      <SelectItem value="bureaus">FX Bureaus</SelectItem>
                      <SelectItem value="mnos">MNOs</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="relative h-[300px] rounded-lg bg-secondary/30 border border-border overflow-hidden">
                {/* Simplified map visualization */}
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent" />
                <svg viewBox="0 0 400 200" className="w-full h-full">
                  {/* Liberia outline simplified */}
                  <path 
                    d="M100,80 L150,60 L200,70 L250,80 L280,100 L290,130 L270,150 L220,160 L170,155 L130,140 L100,120 Z" 
                    fill="hsl(var(--secondary))" 
                    stroke="hsl(var(--border))" 
                    strokeWidth="1"
                  />
                  {/* Monrovia - High activity */}
                  <circle cx="140" cy="130" r="20" fill="hsl(var(--primary))" fillOpacity="0.3" className="animate-pulse" />
                  <circle cx="140" cy="130" r="8" fill="hsl(var(--primary))" />
                  <text x="140" y="155" textAnchor="middle" className="text-[8px] fill-muted-foreground">Monrovia (847)</text>
                  
                  {/* Buchanan */}
                  <circle cx="200" cy="140" r="12" fill="hsl(var(--success))" fillOpacity="0.3" />
                  <circle cx="200" cy="140" r="5" fill="hsl(var(--success))" />
                  <text x="200" y="160" textAnchor="middle" className="text-[8px] fill-muted-foreground">Buchanan (234)</text>
                  
                  {/* Gbarnga */}
                  <circle cx="180" cy="95" r="10" fill="hsl(var(--chart-3))" fillOpacity="0.3" />
                  <circle cx="180" cy="95" r="4" fill="hsl(var(--chart-3))" />
                  <text x="180" y="85" textAnchor="middle" className="text-[8px] fill-muted-foreground">Gbarnga (156)</text>
                  
                  {/* Flagged location */}
                  <circle cx="250" cy="110" r="8" fill="hsl(var(--destructive))" fillOpacity="0.3" className="animate-pulse" />
                  <circle cx="250" cy="110" r="4" fill="hsl(var(--destructive))" />
                  <text x="250" y="100" textAnchor="middle" className="text-[8px] fill-destructive">⚠ Unknown</text>
                </svg>
                {/* Legend */}
                <div className="absolute bottom-3 left-3 flex items-center gap-4 text-xs">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-primary" />
                    <span className="text-muted-foreground">High Volume</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-success" />
                    <span className="text-muted-foreground">Normal</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-destructive" />
                    <span className="text-muted-foreground">Flagged</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Real-Time Intervention Log */}
            <div className="rounded-xl border border-border bg-card p-5">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-foreground">Intervention Log</h3>
                  <p className="text-xs text-muted-foreground">Active compliance alerts</p>
                </div>
                <Button variant="ghost" size="sm" className="h-7 px-2">
                  <RefreshCw className="h-3 w-3" />
                </Button>
              </div>
              <div className="space-y-3 max-h-[280px] overflow-y-auto">
                {complianceAlerts.map((alert) => (
                  <div key={alert.id} className="p-3 rounded-lg bg-secondary/50 border border-border hover:border-primary/30 transition-colors cursor-pointer">
                    <div className="flex items-start justify-between mb-2">
                      <Badge 
                        variant="outline" 
                        className={
                          alert.severity === "high" 
                            ? "bg-destructive/10 text-destructive border-destructive/20" 
                            : alert.severity === "medium"
                            ? "bg-warning/10 text-warning border-warning/20"
                            : "bg-muted text-muted-foreground border-border"
                        }
                      >
                        {alert.severity}
                      </Badge>
                      <span className="text-xs text-muted-foreground">{alert.time}</span>
                    </div>
                    <p className="text-sm font-medium text-foreground">{alert.type}</p>
                    <p className="text-xs text-muted-foreground">{alert.entity}</p>
                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-border">
                      <Badge 
                        variant="outline" 
                        className={
                          alert.status === "pending" 
                            ? "bg-destructive/10 text-destructive border-destructive/20"
                            : alert.status === "investigating"
                            ? "bg-warning/10 text-warning border-warning/20"
                            : "bg-success/10 text-success border-success/20"
                        }
                      >
                        {alert.status}
                      </Badge>
                      <Button variant="ghost" size="sm" className="h-6 px-2 text-xs">
                        Take Action
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </TabsContent>

        {/* Analytics & Forecasting Tab */}
        <TabsContent value="analytics" className="space-y-6">
          {/* Volume & Liquidity Charts */}
          <div className="grid grid-cols-2 gap-6">
            {/* Transaction Volume Trends */}
            <div className="rounded-xl border border-border bg-card p-5">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-foreground">Transaction Volume by Entity</h3>
                  <p className="text-xs text-muted-foreground">Unified reporting across all participants</p>
                </div>
                <Button variant="outline" size="sm" className="h-8 border-border">
                  <Download className="h-3 w-3 mr-1" />
                  Export
                </Button>
              </div>
              <div className="h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={volumeTrendData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={11} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} tickFormatter={(v) => `$${(v/1000000).toFixed(1)}M`} />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: "hsl(var(--card))", 
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px"
                      }}
                      formatter={(value: number) => [`$${(value/1000000).toFixed(2)}M`, ""]}
                    />
                    <Legend />
                    <Bar dataKey="bureaus" name="FX Bureaus" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="mnos" name="MNOs" fill="hsl(var(--chart-2))" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="banks" name="Banks" fill="hsl(var(--chart-3))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Market Liquidity */}
            <div className="rounded-xl border border-border bg-card p-5">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-foreground">Market Liquidity</h3>
                  <p className="text-xs text-muted-foreground">LRD vs USD flow throughout the day</p>
                </div>
                <Select defaultValue="today">
                  <SelectTrigger className="w-28 h-8 text-xs bg-secondary border-border">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="today">Today</SelectItem>
                    <SelectItem value="yesterday">Yesterday</SelectItem>
                    <SelectItem value="week">This Week</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={liquidityData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="time" stroke="hsl(var(--muted-foreground))" fontSize={11} />
                    <YAxis yAxisId="left" stroke="hsl(var(--chart-1))" fontSize={11} tickFormatter={(v) => `${(v/1000000).toFixed(0)}M`} />
                    <YAxis yAxisId="right" orientation="right" stroke="hsl(var(--chart-3))" fontSize={11} tickFormatter={(v) => `$${(v/1000).toFixed(0)}K`} />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: "hsl(var(--card))", 
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px"
                      }}
                    />
                    <Legend />
                    <Area yAxisId="left" type="monotone" dataKey="lrd" name="LRD Flow" fill="hsl(var(--chart-1))" fillOpacity={0.2} stroke="hsl(var(--chart-1))" />
                    <Line yAxisId="right" type="monotone" dataKey="usd" name="USD Flow" stroke="hsl(var(--chart-3))" strokeWidth={2} dot={{ fill: "hsl(var(--chart-3))" }} />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Volatility Forecasting */}
          <div className="grid grid-cols-3 gap-6">
            <div className="col-span-2 rounded-xl border border-border bg-card p-5">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-foreground">Exchange Rate Volatility Forecast</h3>
                  <p className="text-xs text-muted-foreground">7-day prediction with confidence intervals</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="bg-chart-4/10 text-chart-4 border-chart-4/20">
                    AI Powered
                  </Badge>
                  <Button variant="outline" size="sm" className="h-8 border-border">
                    <RefreshCw className="h-3 w-3 mr-1" />
                    Recalculate
                  </Button>
                </div>
              </div>
              <div className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={forecastData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={11} />
                    <YAxis domain={[189, 196]} stroke="hsl(var(--muted-foreground))" fontSize={11} />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: "hsl(var(--card))", 
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px"
                      }}
                    />
                    <Area type="monotone" dataKey="upper" stackId="1" stroke="none" fill="hsl(var(--chart-4))" fillOpacity={0.1} name="Upper Bound" />
                    <Area type="monotone" dataKey="lower" stackId="2" stroke="none" fill="hsl(var(--background))" name="Lower Bound" />
                    <Line type="monotone" dataKey="forecast" stroke="hsl(var(--chart-4))" strokeWidth={2} strokeDasharray="5 5" name="Forecast" />
                    <Line type="monotone" dataKey="actual" stroke="hsl(var(--primary))" strokeWidth={2} name="Actual" dot={{ fill: "hsl(var(--primary))" }} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Entity Distribution */}
            <div className="rounded-xl border border-border bg-card p-5">
              <div className="mb-4">
                <h3 className="font-semibold text-foreground">Volume Distribution</h3>
                <p className="text-xs text-muted-foreground">By entity type</p>
              </div>
              <div className="h-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={entityDistribution}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      dataKey="value"
                      label={({ name, value }) => `${value}%`}
                      labelLine={false}
                    >
                      {entityDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2 mt-4">
                {entityDistribution.map((item) => (
                  <div key={item.name} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <span className="h-3 w-3 rounded-full" style={{ backgroundColor: item.color }} />
                      <span className="text-muted-foreground">{item.name}</span>
                    </div>
                    <span className="font-mono font-medium text-foreground">{item.value}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Report Generation */}
          <div className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-semibold text-foreground">Unified Data Export</h3>
                <p className="text-xs text-muted-foreground">Generate reports for policy-making and statistical analysis</p>
              </div>
            </div>
            <div className="grid grid-cols-4 gap-4">
              <div className="p-4 rounded-lg bg-secondary/50 border border-border hover:border-primary/30 transition-colors cursor-pointer">
                <FileText className="h-8 w-8 text-primary mb-3" />
                <h4 className="font-medium text-foreground">Monthly Statement</h4>
                <p className="text-xs text-muted-foreground mt-1">Total purchases and sales of foreign currencies</p>
                <Button variant="outline" size="sm" className="mt-3 w-full border-border">
                  <Download className="h-3 w-3 mr-1" />
                  Generate
                </Button>
              </div>
              <div className="p-4 rounded-lg bg-secondary/50 border border-border hover:border-primary/30 transition-colors cursor-pointer">
                <DollarSign className="h-8 w-8 text-success mb-3" />
                <h4 className="font-medium text-foreground">Stock Position</h4>
                <p className="text-xs text-muted-foreground mt-1">Foreign currency stock position report</p>
                <Button variant="outline" size="sm" className="mt-3 w-full border-border">
                  <Download className="h-3 w-3 mr-1" />
                  Generate
                </Button>
              </div>
              <div className="p-4 rounded-lg bg-secondary/50 border border-border hover:border-primary/30 transition-colors cursor-pointer">
                <BarChart3 className="h-8 w-8 text-chart-3 mb-3" />
                <h4 className="font-medium text-foreground">Unified Report</h4>
                <p className="text-xs text-muted-foreground mt-1">Combined data from all bureaus and MNOs</p>
                <Button variant="outline" size="sm" className="mt-3 w-full border-border">
                  <Download className="h-3 w-3 mr-1" />
                  Generate
                </Button>
              </div>
              <div className="p-4 rounded-lg bg-secondary/50 border border-border hover:border-primary/30 transition-colors cursor-pointer">
                <Shield className="h-8 w-8 text-chart-4 mb-3" />
                <h4 className="font-medium text-foreground">Compliance Report</h4>
                <p className="text-xs text-muted-foreground mt-1">AML/CFT compliance summary</p>
                <Button variant="outline" size="sm" className="mt-3 w-full border-border">
                  <Download className="h-3 w-3 mr-1" />
                  Generate
                </Button>
              </div>
            </div>
          </div>
        </TabsContent>

        {/* Audit Trail Tab */}
        <TabsContent value="audit" className="space-y-6">
          {/* Search & Filter */}
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Search audit trail by ID, user, or action..." 
                className="pl-10 bg-secondary border-border"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Select defaultValue="all">
              <SelectTrigger className="w-40 bg-secondary border-border">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Filter by action" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Actions</SelectItem>
                <SelectItem value="transaction">Transactions</SelectItem>
                <SelectItem value="login">Logins</SelectItem>
                <SelectItem value="config">Config Changes</SelectItem>
                <SelectItem value="compliance">Compliance</SelectItem>
              </SelectContent>
            </Select>
            <Select defaultValue="all-locations">
              <SelectTrigger className="w-40 bg-secondary border-border">
                <MapPin className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Filter by location" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all-locations">All Locations</SelectItem>
                <SelectItem value="monrovia">Monrovia</SelectItem>
                <SelectItem value="buchanan">Buchanan</SelectItem>
                <SelectItem value="gbarnga">Gbarnga</SelectItem>
                <SelectItem value="unknown">Unknown (Flagged)</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" className="border-border">
              <Download className="h-4 w-4 mr-2" />
              Export Log
            </Button>
          </div>

          {/* Audit Trail Table */}
          <div className="rounded-xl border border-border bg-card">
            <div className="p-4 border-b border-border">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-foreground">Immutable Audit Trail</h3>
                  <p className="text-xs text-muted-foreground">Comprehensive activity log with tamper-proof records</p>
                </div>
                <Badge variant="outline" className="bg-success/10 text-success border-success/20">
                  <CheckCircle2 className="h-3 w-3 mr-1" />
                  Integrity Verified
                </Badge>
              </div>
            </div>
            <Table>
              <TableHeader>
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="text-muted-foreground">ID</TableHead>
                  <TableHead className="text-muted-foreground">Timestamp</TableHead>
                  <TableHead className="text-muted-foreground">User</TableHead>
                  <TableHead className="text-muted-foreground">Action</TableHead>
                  <TableHead className="text-muted-foreground">Entity</TableHead>
                  <TableHead className="text-muted-foreground">Location</TableHead>
                  <TableHead className="text-muted-foreground">Status</TableHead>
                  <TableHead className="text-muted-foreground"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {auditTrailData.map((entry) => (
                  <TableRow key={entry.id} className="border-border">
                    <TableCell className="font-mono text-xs text-foreground">{entry.id}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      <div className="flex items-center gap-1.5">
                        <Clock className="h-3 w-3" />
                        {entry.timestamp}
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-foreground">{entry.user}</TableCell>
                    <TableCell className="text-sm text-foreground">{entry.action}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{entry.entity}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        <MapPin className={`h-3 w-3 ${entry.location === "Unknown" ? "text-destructive" : "text-muted-foreground"}`} />
                        <span className={entry.location === "Unknown" ? "text-destructive" : "text-muted-foreground"}>{entry.location}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      {entry.status === "success" && (
                        <Badge variant="outline" className="bg-success/10 text-success border-success/20">
                          <CheckCircle2 className="h-3 w-3 mr-1" />
                          Success
                        </Badge>
                      )}
                      {entry.status === "warning" && (
                        <Badge variant="outline" className="bg-warning/10 text-warning border-warning/20">
                          <AlertTriangle className="h-3 w-3 mr-1" />
                          Warning
                        </Badge>
                      )}
                      {entry.status === "error" && (
                        <Badge variant="outline" className="bg-destructive/10 text-destructive border-destructive/20">
                          <XCircle className="h-3 w-3 mr-1" />
                          Error
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <Button variant="ghost" size="sm" className="h-7 px-2">
                        <Eye className="h-3 w-3" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Digital Receipt Validation */}
          <div className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-center gap-4 mb-4">
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <FileCheck className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground">Digital Receipt Validation</h3>
                <p className="text-xs text-muted-foreground">Verify receipt authenticity against immutable transaction log</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="relative flex-1 max-w-md">
                <Input 
                  placeholder="Enter receipt ID (e.g., RCP-2024-001234)" 
                  className="bg-secondary border-border font-mono"
                  value={receiptId}
                  onChange={(e) => setReceiptId(e.target.value)}
                />
              </div>
              <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                <Search className="h-4 w-4 mr-2" />
                Validate Receipt
              </Button>
              <Button variant="outline" className="border-border">
                <Printer className="h-4 w-4 mr-2" />
                Print Report
              </Button>
            </div>
          </div>
        </TabsContent>

        {/* MNO Reports Tab */}
        <TabsContent value="mno" className="space-y-6">
          <div className="rounded-xl border border-border bg-card">
            <div className="p-4 border-b border-border">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-foreground">MNO Compliance Report</h3>
                  <p className="text-xs text-muted-foreground">Mobile Network Operator transaction and compliance tracking</p>
                </div>
                <Button variant="outline" size="sm" className="border-border">
                  <Download className="h-4 w-4 mr-2" />
                  Export MNO Report
                </Button>
              </div>
            </div>
            <Table>
              <TableHeader>
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="text-muted-foreground">MNO Name</TableHead>
                  <TableHead className="text-muted-foreground">Transactions</TableHead>
                  <TableHead className="text-muted-foreground">Volume</TableHead>
                  <TableHead className="text-muted-foreground">Compliance Score</TableHead>
                  <TableHead className="text-muted-foreground">Alerts</TableHead>
                  <TableHead className="text-muted-foreground">Status</TableHead>
                  <TableHead className="text-muted-foreground"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mnoComplianceData.map((mno) => (
                  <TableRow key={mno.name} className="border-border">
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                          <Smartphone className="h-4 w-4 text-primary" />
                        </div>
                        <span className="font-medium text-foreground">{mno.name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-foreground">{mno.transactions.toLocaleString()}</TableCell>
                    <TableCell className="font-mono text-foreground">{mno.volume}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="w-20 h-2 bg-secondary rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full ${mno.compliance >= 98 ? "bg-success" : mno.compliance >= 95 ? "bg-warning" : "bg-destructive"}`}
                            style={{ width: `${mno.compliance}%` }}
                          />
                        </div>
                        <span className="font-mono text-sm text-foreground">{mno.compliance}%</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      {mno.alerts > 0 ? (
                        <Badge variant="outline" className="bg-warning/10 text-warning border-warning/20">
                          {mno.alerts} alerts
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="bg-success/10 text-success border-success/20">
                          No alerts
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge 
                        variant="outline" 
                        className={
                          mno.status === "compliant" 
                            ? "bg-success/10 text-success border-success/20" 
                            : "bg-warning/10 text-warning border-warning/20"
                        }
                      >
                        {mno.status === "compliant" ? "Compliant" : "Under Review"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Button variant="ghost" size="sm" className="h-7 px-2">
                        <Eye className="h-3 w-3 mr-1" />
                        Details
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* MNO Rate Tracking */}
          <div className="grid grid-cols-3 gap-6">
            {mnoComplianceData.map((mno) => (
              <div key={mno.name} className="rounded-xl border border-border bg-card p-5">
                <div className="flex items-center gap-3 mb-4">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Smartphone className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-medium text-foreground">{mno.name}</h4>
                    <p className="text-xs text-muted-foreground">Rate Compliance</p>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Reported Rate</span>
                    <span className="font-mono font-medium text-foreground">192.45 LRD</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">CBL Official</span>
                    <span className="font-mono font-medium text-foreground">192.45 LRD</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Deviation</span>
                    <Badge variant="outline" className="bg-success/10 text-success border-success/20">
                      0.00%
                    </Badge>
                  </div>
                  <div className="pt-3 border-t border-border">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">Last sync</span>
                      <span className="text-foreground">2 min ago</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
