import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { 
  AlertTriangle, 
  Shield, 
  MapPin, 
  DollarSign, 
  Search, 
  Filter,
  Eye,
  Ban,
  FileText,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  TrendingUp,
  Users,
  Building2
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Alert {
  id: string;
  type: "aml" | "compliance" | "geolocation" | "rate" | "volume";
  severity: "critical" | "high" | "medium" | "low";
  title: string;
  description: string;
  bureauId: string;
  bureauName: string;
  timestamp: string;
  status: "pending" | "investigating" | "resolved" | "dismissed";
  transactionId?: string;
  amount?: number;
  location?: string;
  assignedTo?: string;
}

const mockAlerts: Alert[] = [
  {
    id: "ALT-001",
    type: "aml",
    severity: "critical",
    title: "Suspicious Transaction Pattern Detected",
    description: "Multiple high-value transactions in short succession from same source. Total volume exceeds $50,000 in 2 hours.",
    bureauId: "BUR-001",
    bureauName: "Monrovia FX Bureau",
    timestamp: "2024-01-15T14:32:00",
    status: "pending",
    transactionId: "TXN-78923",
    amount: 52340,
  },
  {
    id: "ALT-002",
    type: "geolocation",
    severity: "high",
    title: "Transaction Location Mismatch",
    description: "Transaction executed from location 15km away from registered bureau address. Requires verification.",
    bureauId: "BUR-003",
    bureauName: "Buchanan Exchange",
    timestamp: "2024-01-15T13:45:00",
    status: "investigating",
    transactionId: "TXN-78901",
    location: "6.4281° N, 10.7942° W",
    assignedTo: "John Kollie",
  },
  {
    id: "ALT-003",
    type: "rate",
    severity: "medium",
    title: "Rate Deviation Beyond Threshold",
    description: "Bureau applied exchange rate 8% above the CBL reference rate. Exceeds 5% fluctuation limit.",
    bureauId: "BUR-005",
    bureauName: "Ganta Money Exchange",
    timestamp: "2024-01-15T12:20:00",
    status: "pending",
    transactionId: "TXN-78856",
  },
  {
    id: "ALT-004",
    type: "compliance",
    severity: "high",
    title: "KYC Documentation Expired",
    description: "Bureau operator license expired 15 days ago. Transactions should be suspended pending renewal.",
    bureauId: "BUR-007",
    bureauName: "Kakata FX Services",
    timestamp: "2024-01-15T11:00:00",
    status: "pending",
  },
  {
    id: "ALT-005",
    type: "volume",
    severity: "medium",
    title: "Daily Transaction Limit Exceeded",
    description: "Bureau has exceeded daily transaction limit of $100,000. Current volume: $127,500.",
    bureauId: "BUR-002",
    bureauName: "Central Monrovia Exchange",
    timestamp: "2024-01-15T10:30:00",
    status: "resolved",
    assignedTo: "Sarah Weah",
  },
  {
    id: "ALT-006",
    type: "aml",
    severity: "critical",
    title: "Structuring Activity Detected",
    description: "Multiple transactions just below reporting threshold detected. Classic structuring pattern identified.",
    bureauId: "BUR-004",
    bureauName: "Harper Currency Exchange",
    timestamp: "2024-01-15T09:15:00",
    status: "investigating",
    transactionId: "TXN-78790",
    amount: 9800,
    assignedTo: "Moses Barclay",
  },
  {
    id: "ALT-007",
    type: "geolocation",
    severity: "low",
    title: "Minor Location Variance",
    description: "Transaction location 500m from registered address. Within acceptable range but flagged for monitoring.",
    bureauId: "BUR-006",
    bureauName: "Robertsport FX",
    timestamp: "2024-01-15T08:45:00",
    status: "dismissed",
    location: "6.7533° N, 11.3647° W",
  },
];

const typeConfig = {
  aml: { icon: Shield, label: "AML/CFT", color: "text-red-500" },
  compliance: { icon: FileText, label: "Compliance", color: "text-orange-500" },
  geolocation: { icon: MapPin, label: "Geolocation", color: "text-blue-500" },
  rate: { icon: TrendingUp, label: "Rate Violation", color: "text-purple-500" },
  volume: { icon: DollarSign, label: "Volume", color: "text-yellow-500" },
};

const severityConfig = {
  critical: { color: "bg-red-500/10 text-red-500 border-red-500/20", priority: 1 },
  high: { color: "bg-orange-500/10 text-orange-500 border-orange-500/20", priority: 2 },
  medium: { color: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20", priority: 3 },
  low: { color: "bg-blue-500/10 text-blue-500 border-blue-500/20", priority: 4 },
};

const statusConfig = {
  pending: { icon: Clock, color: "bg-muted text-muted-foreground", label: "Pending" },
  investigating: { icon: Eye, color: "bg-blue-500/10 text-blue-500", label: "Investigating" },
  resolved: { icon: CheckCircle, color: "bg-green-500/10 text-green-500", label: "Resolved" },
  dismissed: { icon: XCircle, color: "bg-muted text-muted-foreground", label: "Dismissed" },
};

export default function Alerts() {
  const { toast } = useToast();
  const [alerts, setAlerts] = useState<Alert[]>(mockAlerts);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<string>("all");
  const [filterSeverity, setFilterSeverity] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);
  const [actionNotes, setActionNotes] = useState("");

  const filteredAlerts = alerts.filter((alert) => {
    const matchesSearch = 
      alert.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      alert.bureauName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      alert.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === "all" || alert.type === filterType;
    const matchesSeverity = filterSeverity === "all" || alert.severity === filterSeverity;
    const matchesStatus = filterStatus === "all" || alert.status === filterStatus;
    return matchesSearch && matchesType && matchesSeverity && matchesStatus;
  });

  const alertStats = {
    total: alerts.length,
    critical: alerts.filter(a => a.severity === "critical").length,
    pending: alerts.filter(a => a.status === "pending").length,
    investigating: alerts.filter(a => a.status === "investigating").length,
  };

  const handleAction = (alertId: string, action: "investigate" | "resolve" | "dismiss" | "freeze") => {
    setAlerts(prev => prev.map(alert => {
      if (alert.id === alertId) {
        let newStatus: Alert["status"] = alert.status;
        if (action === "investigate") newStatus = "investigating";
        if (action === "resolve") newStatus = "resolved";
        if (action === "dismiss") newStatus = "dismissed";
        return { ...alert, status: newStatus };
      }
      return alert;
    }));

    const actionMessages = {
      investigate: "Alert marked for investigation",
      resolve: "Alert resolved successfully",
      dismiss: "Alert dismissed",
      freeze: "Account frozen pending investigation",
    };

    toast({
      title: actionMessages[action],
      description: `Action completed for alert ${alertId}`,
    });
    setSelectedAlert(null);
    setActionNotes("");
  };

  return (
    <>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Alerts & Interventions</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Real-time compliance alerts, AML/CFT monitoring, and intervention tools
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-muted">
                <AlertTriangle className="h-5 w-5 text-foreground" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{alertStats.total}</p>
                <p className="text-sm text-muted-foreground">Total Alerts</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-red-500/10">
                <AlertCircle className="h-5 w-5 text-red-500" />
              </div>
              <div>
                <p className="text-2xl font-bold text-red-500">{alertStats.critical}</p>
                <p className="text-sm text-muted-foreground">Critical</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-yellow-500/10">
                <Clock className="h-5 w-5 text-yellow-500" />
              </div>
              <div>
                <p className="text-2xl font-bold text-yellow-500">{alertStats.pending}</p>
                <p className="text-sm text-muted-foreground">Pending</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-500/10">
                <Eye className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <p className="text-2xl font-bold text-blue-500">{alertStats.investigating}</p>
                <p className="text-sm text-muted-foreground">Investigating</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="mb-6 bg-card border-border">
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search alerts, bureaus, or IDs..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 bg-background border-border"
              />
            </div>
            <div className="flex gap-2">
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="w-[140px] bg-background border-border">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="aml">AML/CFT</SelectItem>
                  <SelectItem value="compliance">Compliance</SelectItem>
                  <SelectItem value="geolocation">Geolocation</SelectItem>
                  <SelectItem value="rate">Rate Violation</SelectItem>
                  <SelectItem value="volume">Volume</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterSeverity} onValueChange={setFilterSeverity}>
                <SelectTrigger className="w-[140px] bg-background border-border">
                  <SelectValue placeholder="Severity" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Severity</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-[140px] bg-background border-border">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="investigating">Investigating</SelectItem>
                  <SelectItem value="resolved">Resolved</SelectItem>
                  <SelectItem value="dismissed">Dismissed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Alerts List */}
      <Tabs defaultValue="all" className="space-y-4">
        <TabsList className="bg-secondary/50 border border-border">
          <TabsTrigger value="all">All Alerts ({alerts.length})</TabsTrigger>
          <TabsTrigger value="critical" className="text-red-500">Critical ({alertStats.critical})</TabsTrigger>
          <TabsTrigger value="pending">Pending ({alertStats.pending})</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-3">
          {filteredAlerts.map((alert) => (
            <AlertCard 
              key={alert.id} 
              alert={alert} 
              onSelect={() => setSelectedAlert(alert)}
              onAction={handleAction}
            />
          ))}
          {filteredAlerts.length === 0 && (
            <Card className="bg-card border-border">
              <CardContent className="p-8 text-center">
                <AlertTriangle className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No alerts match your filters</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="critical" className="space-y-3">
          {filteredAlerts.filter(a => a.severity === "critical").map((alert) => (
            <AlertCard 
              key={alert.id} 
              alert={alert} 
              onSelect={() => setSelectedAlert(alert)}
              onAction={handleAction}
            />
          ))}
        </TabsContent>

        <TabsContent value="pending" className="space-y-3">
          {filteredAlerts.filter(a => a.status === "pending").map((alert) => (
            <AlertCard 
              key={alert.id} 
              alert={alert} 
              onSelect={() => setSelectedAlert(alert)}
              onAction={handleAction}
            />
          ))}
        </TabsContent>
      </Tabs>

      {/* Alert Detail Dialog */}
      <Dialog open={!!selectedAlert} onOpenChange={() => setSelectedAlert(null)}>
        <DialogContent className="max-w-2xl bg-card border-border">
          {selectedAlert && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-3">
                  {(() => {
                    const TypeIcon = typeConfig[selectedAlert.type].icon;
                    return <TypeIcon className={`h-5 w-5 ${typeConfig[selectedAlert.type].color}`} />;
                  })()}
                  <div>
                    <DialogTitle className="text-foreground">{selectedAlert.title}</DialogTitle>
                    <DialogDescription>
                      {selectedAlert.id} • {new Date(selectedAlert.timestamp).toLocaleString()}
                    </DialogDescription>
                  </div>
                </div>
              </DialogHeader>
              
              <div className="space-y-4">
                <div className="flex gap-2">
                  <Badge className={severityConfig[selectedAlert.severity].color}>
                    {selectedAlert.severity.toUpperCase()}
                  </Badge>
                  <Badge className={statusConfig[selectedAlert.status].color}>
                    {statusConfig[selectedAlert.status].label}
                  </Badge>
                  <Badge variant="outline" className="border-border">
                    {typeConfig[selectedAlert.type].label}
                  </Badge>
                </div>

                <Card className="bg-muted/50 border-border">
                  <CardContent className="p-4">
                    <p className="text-sm text-foreground">{selectedAlert.description}</p>
                  </CardContent>
                </Card>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Bureau</p>
                    <div className="flex items-center gap-2">
                      <Building2 className="h-4 w-4 text-muted-foreground" />
                      <p className="text-sm font-medium text-foreground">{selectedAlert.bureauName}</p>
                    </div>
                  </div>
                  {selectedAlert.transactionId && (
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">Transaction ID</p>
                      <p className="text-sm font-mono text-foreground">{selectedAlert.transactionId}</p>
                    </div>
                  )}
                  {selectedAlert.amount && (
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">Amount</p>
                      <p className="text-sm font-medium text-foreground">${selectedAlert.amount.toLocaleString()}</p>
                    </div>
                  )}
                  {selectedAlert.location && (
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">Location</p>
                      <p className="text-sm text-foreground">{selectedAlert.location}</p>
                    </div>
                  )}
                  {selectedAlert.assignedTo && (
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">Assigned To</p>
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4 text-muted-foreground" />
                        <p className="text-sm text-foreground">{selectedAlert.assignedTo}</p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Action Notes</label>
                  <Textarea
                    placeholder="Enter notes for this action..."
                    value={actionNotes}
                    onChange={(e) => setActionNotes(e.target.value)}
                    className="bg-background border-border"
                  />
                </div>
              </div>

              <DialogFooter className="gap-2">
                {selectedAlert.status === "pending" && (
                  <>
                    <Button 
                      variant="outline" 
                      onClick={() => handleAction(selectedAlert.id, "dismiss")}
                      className="border-border"
                    >
                      Dismiss
                    </Button>
                    <Button 
                      variant="outline"
                      onClick={() => handleAction(selectedAlert.id, "investigate")}
                      className="border-blue-500 text-blue-500 hover:bg-blue-500/10"
                    >
                      <Eye className="h-4 w-4 mr-2" />
                      Investigate
                    </Button>
                    {(selectedAlert.severity === "critical" || selectedAlert.type === "aml") && (
                      <Button 
                        variant="destructive"
                        onClick={() => handleAction(selectedAlert.id, "freeze")}
                      >
                        <Ban className="h-4 w-4 mr-2" />
                        Freeze Account
                      </Button>
                    )}
                  </>
                )}
                {selectedAlert.status === "investigating" && (
                  <Button 
                    onClick={() => handleAction(selectedAlert.id, "resolve")}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Mark Resolved
                  </Button>
                )}
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

function AlertCard({ 
  alert, 
  onSelect, 
  onAction 
}: { 
  alert: Alert; 
  onSelect: () => void;
  onAction: (id: string, action: "investigate" | "resolve" | "dismiss" | "freeze") => void;
}) {
  const TypeIcon = typeConfig[alert.type].icon;
  const StatusIcon = statusConfig[alert.status].icon;

  return (
    <Card className="bg-card border-border hover:border-primary/50 transition-colors cursor-pointer" onClick={onSelect}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3 flex-1">
            <div className={`p-2 rounded-lg bg-muted`}>
              <TypeIcon className={`h-5 w-5 ${typeConfig[alert.type].color}`} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="font-medium text-foreground truncate">{alert.title}</h3>
                <Badge className={severityConfig[alert.severity].color} variant="outline">
                  {alert.severity}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground line-clamp-2 mb-2">{alert.description}</p>
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Building2 className="h-3 w-3" />
                  {alert.bureauName}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {new Date(alert.timestamp).toLocaleString()}
                </span>
                <span className="font-mono">{alert.id}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge className={statusConfig[alert.status].color} variant="outline">
              <StatusIcon className="h-3 w-3 mr-1" />
              {statusConfig[alert.status].label}
            </Badge>
            {alert.status === "pending" && (
              <Button 
                size="sm" 
                variant="outline"
                onClick={(e) => {
                  e.stopPropagation();
                  onAction(alert.id, "investigate");
                }}
                className="border-border"
              >
                <Eye className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
