import { useState, useEffect } from "react";
import {
  ArrowDownUp,
  RefreshCw,
  CheckCircle2,
  Clock,
  AlertTriangle,
  XCircle,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Building2,
  FileText,
  Send,
  Download,
  Filter,
  Search
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";

interface SettlementRecord {
  id: string;
  bureauId: string;
  bureauName: string;
  currency: "USD" | "EUR" | "GBP" | "LRD";
  netAmount: number;
  direction: "credit" | "debit";
  status: "pending" | "processing" | "completed" | "failed";
  npsReference: string;
  initiatedAt: string;
  completedAt: string | null;
}

interface ReconciliationSummary {
  currency: "USD" | "EUR" | "GBP" | "LRD";
  ledgerBalance: number;
  npsConfirmed: number;
  variance: number;
  status: "matched" | "variance" | "pending";
}

const mockSettlements: SettlementRecord[] = [
  { id: "SET-001", bureauId: "BUR-001", bureauName: "MoneyGram Exchange", currency: "LRD", netAmount: 2450000, direction: "credit", status: "completed", npsReference: "NPS-2024-001234", initiatedAt: "2024-12-04 09:15:00", completedAt: "2024-12-04 09:17:32" },
  { id: "SET-002", bureauId: "BUR-002", bureauName: "Global FX Bureau", currency: "LRD", netAmount: 1875000, direction: "debit", status: "completed", npsReference: "NPS-2024-001235", initiatedAt: "2024-12-04 09:20:00", completedAt: "2024-12-04 09:22:15" },
  { id: "SET-003", bureauId: "BUR-003", bureauName: "Unity Exchange", currency: "LRD", netAmount: 3200000, direction: "credit", status: "processing", npsReference: "NPS-2024-001236", initiatedAt: "2024-12-04 10:30:00", completedAt: null },
  { id: "SET-004", bureauId: "BUR-004", bureauName: "Prestige Currency", currency: "LRD", netAmount: 950000, direction: "debit", status: "pending", npsReference: "-", initiatedAt: "2024-12-04 11:00:00", completedAt: null },
  { id: "SET-005", bureauId: "BUR-005", bureauName: "Elite Exchange", currency: "LRD", netAmount: 1250000, direction: "credit", status: "failed", npsReference: "NPS-2024-001237", initiatedAt: "2024-12-04 08:45:00", completedAt: null },
];

const mockReconciliation: ReconciliationSummary[] = [
  { currency: "USD", ledgerBalance: 485000, npsConfirmed: 485000, variance: 0, status: "matched" },
  { currency: "EUR", ledgerBalance: 125000, npsConfirmed: 124850, variance: 150, status: "variance" },
  { currency: "GBP", ledgerBalance: 87500, npsConfirmed: 87500, variance: 0, status: "matched" },
  { currency: "LRD", ledgerBalance: 45750000, npsConfirmed: 45750000, variance: 0, status: "matched" },
];

const currencySymbols: Record<string, string> = {
  USD: "$",
  EUR: "€",
  GBP: "£",
  LRD: "L$"
};

export default function Settlement() {
  const [settlements, setSettlements] = useState<SettlementRecord[]>(mockSettlements);
  const [reconciliation, setReconciliation] = useState<ReconciliationSummary[]>(mockReconciliation);
  const [isProcessing, setIsProcessing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [lastSync, setLastSync] = useState(new Date());

  const totalPending = settlements.filter(s => s.status === "pending").reduce((sum, s) => sum + s.netAmount, 0);
  const totalProcessing = settlements.filter(s => s.status === "processing").length;
  const totalCompleted = settlements.filter(s => s.status === "completed").length;
  const totalFailed = settlements.filter(s => s.status === "failed").length;

  const handleBatchSettlement = async () => {
    setIsProcessing(true);
    toast.info("Initiating end-of-day batch settlement...");
    
    // Simulate batch settlement process
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    setSettlements(prev => prev.map(s => 
      s.status === "pending" 
        ? { ...s, status: "processing" as const, npsReference: `NPS-2024-${Math.floor(Math.random() * 100000).toString().padStart(6, '0')}` }
        : s
    ));
    
    toast.success("Batch settlement initiated successfully");
    setIsProcessing(false);
  };

  const handleRefresh = () => {
    setLastSync(new Date());
    toast.success("Settlement data refreshed");
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed": return <CheckCircle2 className="h-4 w-4 text-success" />;
      case "processing": return <Clock className="h-4 w-4 text-warning animate-pulse" />;
      case "pending": return <Clock className="h-4 w-4 text-muted-foreground" />;
      case "failed": return <XCircle className="h-4 w-4 text-destructive" />;
      default: return null;
    }
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      completed: "bg-success/10 text-success border-success/20",
      processing: "bg-warning/10 text-warning border-warning/20",
      pending: "bg-muted text-muted-foreground border-border",
      failed: "bg-destructive/10 text-destructive border-destructive/20",
      matched: "bg-success/10 text-success border-success/20",
      variance: "bg-warning/10 text-warning border-warning/20",
    };
    return styles[status as keyof typeof styles] || "bg-muted text-muted-foreground border-border";
  };

  const formatCurrency = (amount: number, currency: string) => {
    const symbol = currencySymbols[currency] || currency;
    if (amount >= 1000000) {
      return `${symbol}${(amount / 1000000).toFixed(2)}M`;
    } else if (amount >= 1000) {
      return `${symbol}${(amount / 1000).toFixed(1)}K`;
    }
    return `${symbol}${amount.toFixed(2)}`;
  };

  const filteredSettlements = settlements.filter(s => {
    const matchesSearch = s.bureauName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         s.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         s.npsReference.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || s.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Settlement Management</h1>
          <p className="text-sm text-muted-foreground">
            National Payment System integration and end-of-day reconciliation
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-muted-foreground">
            Last sync: {lastSync.toLocaleTimeString()}
          </span>
          <Button variant="outline" size="sm" onClick={handleRefresh}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button onClick={handleBatchSettlement} disabled={isProcessing}>
            <Send className="h-4 w-4 mr-2" />
            {isProcessing ? "Processing..." : "Trigger Batch Settlement"}
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-4 gap-4">
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-warning/10 flex items-center justify-center">
              <Clock className="h-5 w-5 text-warning" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Pending Settlement</p>
              <p className="text-xl font-bold text-foreground">{formatCurrency(totalPending, "LRD")}</p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <ArrowDownUp className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Processing</p>
              <p className="text-xl font-bold text-foreground">{totalProcessing}</p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-success/10 flex items-center justify-center">
              <CheckCircle2 className="h-5 w-5 text-success" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Completed Today</p>
              <p className="text-xl font-bold text-foreground">{totalCompleted}</p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-destructive/10 flex items-center justify-center">
              <AlertTriangle className="h-5 w-5 text-destructive" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Failed</p>
              <p className="text-xl font-bold text-foreground">{totalFailed}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="settlements" className="space-y-6">
        <TabsList className="bg-secondary/50 border border-border p-1">
          <TabsTrigger value="settlements" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            <ArrowDownUp className="h-4 w-4 mr-2" />
            Settlement Queue
          </TabsTrigger>
          <TabsTrigger value="reconciliation" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            <FileText className="h-4 w-4 mr-2" />
            Reconciliation
          </TabsTrigger>
          <TabsTrigger value="nps" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            <Building2 className="h-4 w-4 mr-2" />
            NPS Status
          </TabsTrigger>
        </TabsList>

        {/* Settlement Queue Tab */}
        <TabsContent value="settlements" className="space-y-4">
          {/* Filters */}
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by bureau, ID, or NPS reference..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 bg-secondary border-border"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40 bg-secondary border-border">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="processing">Processing</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
          </div>

          {/* Settlements Table */}
          <div className="rounded-xl border border-border bg-card">
            <Table>
              <TableHeader>
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="text-muted-foreground">Settlement ID</TableHead>
                  <TableHead className="text-muted-foreground">Bureau</TableHead>
                  <TableHead className="text-muted-foreground">Direction</TableHead>
                  <TableHead className="text-muted-foreground">Amount</TableHead>
                  <TableHead className="text-muted-foreground">NPS Reference</TableHead>
                  <TableHead className="text-muted-foreground">Initiated</TableHead>
                  <TableHead className="text-muted-foreground">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSettlements.map((settlement) => (
                  <TableRow key={settlement.id} className="border-border">
                    <TableCell className="font-mono text-xs text-foreground">{settlement.id}</TableCell>
                    <TableCell className="font-medium text-foreground">{settlement.bureauName}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {settlement.direction === "credit" ? (
                          <TrendingUp className="h-4 w-4 text-success" />
                        ) : (
                          <TrendingDown className="h-4 w-4 text-destructive" />
                        )}
                        <span className={settlement.direction === "credit" ? "text-success" : "text-destructive"}>
                          {settlement.direction === "credit" ? "Credit" : "Debit"}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-foreground">
                      {formatCurrency(settlement.netAmount, settlement.currency)}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">{settlement.npsReference}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{settlement.initiatedAt}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {getStatusIcon(settlement.status)}
                        <Badge variant="outline" className={getStatusBadge(settlement.status)}>
                          {settlement.status}
                        </Badge>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        {/* Reconciliation Tab */}
        <TabsContent value="reconciliation" className="space-y-6">
          <div className="rounded-xl border border-border bg-card p-4">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-semibold text-foreground">Daily Reconciliation Report</h3>
                <p className="text-xs text-muted-foreground">Comparing internal ledger vs NPS confirmations</p>
              </div>
              <Badge variant="outline" className="bg-success/10 text-success border-success/20">
                Report Date: {new Date().toLocaleDateString()}
              </Badge>
            </div>

            <div className="grid grid-cols-4 gap-4">
              {reconciliation.map((rec) => (
                <div key={rec.currency} className="rounded-lg border border-border bg-secondary/30 p-4">
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-bold text-lg text-foreground">{rec.currency}</span>
                    <Badge variant="outline" className={getStatusBadge(rec.status)}>
                      {rec.status}
                    </Badge>
                  </div>
                  
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Ledger Balance:</span>
                      <span className="font-mono text-foreground">{formatCurrency(rec.ledgerBalance, rec.currency)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">NPS Confirmed:</span>
                      <span className="font-mono text-foreground">{formatCurrency(rec.npsConfirmed, rec.currency)}</span>
                    </div>
                    <div className="flex justify-between border-t border-border pt-2">
                      <span className="text-muted-foreground">Variance:</span>
                      <span className={`font-mono ${rec.variance !== 0 ? "text-warning" : "text-success"}`}>
                        {rec.variance !== 0 ? formatCurrency(rec.variance, rec.currency) : "None"}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Reconciliation Actions */}
          <div className="flex gap-4">
            <Button variant="outline" className="flex-1">
              <FileText className="h-4 w-4 mr-2" />
              Generate EOD Report
            </Button>
            <Button variant="outline" className="flex-1">
              <Download className="h-4 w-4 mr-2" />
              Export to CSV
            </Button>
          </div>
        </TabsContent>

        {/* NPS Status Tab */}
        <TabsContent value="nps" className="space-y-6">
          <div className="grid grid-cols-2 gap-6">
            {/* NPS Connection Status */}
            <div className="rounded-xl border border-border bg-card p-5">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-10 w-10 rounded-lg bg-success/10 flex items-center justify-center">
                  <Building2 className="h-5 w-5 text-success" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">National Payment System</h3>
                  <p className="text-xs text-muted-foreground">nps.cbl.gov.lr</p>
                </div>
                <Badge className="ml-auto bg-success/10 text-success border-success/20">
                  <CheckCircle2 className="h-3 w-3 mr-1" />
                  Connected
                </Badge>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">API Latency</span>
                  <span className="font-mono text-success">45ms</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Uptime (24h)</span>
                  <span className="font-mono text-foreground">99.97%</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Last Health Check</span>
                  <span className="text-muted-foreground">2 min ago</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Transactions Today</span>
                  <span className="font-mono text-foreground">1,247</span>
                </div>
              </div>
            </div>

            {/* Settlement Window */}
            <div className="rounded-xl border border-border bg-card p-5">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Clock className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">Settlement Window</h3>
                  <p className="text-xs text-muted-foreground">End-of-day processing schedule</p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-muted-foreground">Business Day Progress</span>
                    <span className="font-mono text-foreground">67%</span>
                  </div>
                  <Progress value={67} className="h-2" />
                </div>

                <div className="grid grid-cols-2 gap-4 pt-2">
                  <div className="p-3 rounded-lg bg-secondary/50">
                    <p className="text-xs text-muted-foreground">Settlement Cutoff</p>
                    <p className="font-semibold text-foreground">18:00 GMT</p>
                  </div>
                  <div className="p-3 rounded-lg bg-secondary/50">
                    <p className="text-xs text-muted-foreground">Next Batch</p>
                    <p className="font-semibold text-foreground">4h 32m</p>
                  </div>
                </div>

                <Button className="w-full" variant="outline">
                  View Settlement Schedule
                </Button>
              </div>
            </div>
          </div>

          {/* API Activity Log */}
          <div className="rounded-xl border border-border bg-card">
            <div className="p-4 border-b border-border">
              <h3 className="font-semibold text-foreground">Recent NPS API Activity</h3>
            </div>
            <div className="p-4 space-y-2">
              {[
                { time: "14:32:15", action: "Settlement confirmation received", ref: "NPS-2024-001236", status: "success" },
                { time: "14:30:00", action: "Batch settlement initiated", ref: "BATCH-2024-1204-001", status: "success" },
                { time: "14:28:45", action: "Balance inquiry", ref: "INQ-2024-005892", status: "success" },
                { time: "14:25:12", action: "Settlement failed - insufficient funds", ref: "NPS-2024-001237", status: "error" },
                { time: "14:20:00", action: "Health check", ref: "-", status: "success" },
              ].map((log, idx) => (
                <div key={idx} className="flex items-center gap-4 p-2 rounded-lg hover:bg-secondary/50">
                  <span className="font-mono text-xs text-muted-foreground w-20">{log.time}</span>
                  <span className="flex-1 text-sm text-foreground">{log.action}</span>
                  <span className="font-mono text-xs text-muted-foreground">{log.ref}</span>
                  {log.status === "success" ? (
                    <CheckCircle2 className="h-4 w-4 text-success" />
                  ) : (
                    <XCircle className="h-4 w-4 text-destructive" />
                  )}
                </div>
              ))}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
