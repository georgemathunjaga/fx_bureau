import { useState } from "react";
import { 
  Shield, 
  MapPin, 
  AlertTriangle, 
  Ban, 
  Eye, 
  Camera,
  Wifi,
  CheckCircle2,
  XCircle,
  Clock,
  ChevronRight,
  FileText
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

export interface ComplianceAlert {
  id: string;
  type: "aml" | "location" | "rate" | "freeze";
  category: "AML Risk" | "Geolocation Discrepancy" | "Rate Deviation" | "Account Review";
  title: string;
  description: string;
  bureauId: string;
  bureauName: string;
  transactionId?: string;
  time: string;
  severity: "high" | "medium" | "low";
  status: "open" | "investigating" | "resolved";
  locationData?: {
    recorded: string;
    detected: string;
    coordinates?: { lat: number; lng: number };
  };
}

const mockAlerts: ComplianceAlert[] = [
  { 
    id: "ALT-001", 
    type: "location", 
    category: "Geolocation Discrepancy",
    title: "Unregistered Location Detected", 
    description: "Transaction TXN-8845 originated outside registered bureau coordinates. The detected location is 15km from the registered address.",
    bureauId: "BUR-003",
    bureauName: "Liberty Currency",
    transactionId: "TXN-8845",
    time: "2 min ago",
    severity: "high",
    status: "open",
    locationData: {
      recorded: "Broad Street, Monrovia",
      detected: "Unknown Location",
      coordinates: { lat: 6.3156, lng: -10.8074 }
    }
  },
  { 
    id: "ALT-002", 
    type: "aml", 
    category: "AML Risk",
    title: "Suspicious Pattern Identified", 
    description: "Multiple rapid transactions detected at Atlantic Exchange. 8 transactions totaling $45,000 within 30 minutes.",
    bureauId: "BUR-002",
    bureauName: "Atlantic Exchange",
    time: "15 min ago",
    severity: "high",
    status: "investigating"
  },
  { 
    id: "ALT-003", 
    type: "rate", 
    category: "Rate Deviation",
    title: "Rate Deviation Alert", 
    description: "Liberty Currency exceeding allowed rate variance by 2.3%. Current rate: 196.90 vs CBL rate: 192.45",
    bureauId: "BUR-003",
    bureauName: "Liberty Currency",
    time: "32 min ago",
    severity: "medium",
    status: "open"
  },
  { 
    id: "ALT-004", 
    type: "freeze", 
    category: "Account Review",
    title: "Account Under Review", 
    description: "Pending KYC verification for Downtown Exchange operator. ID verification failed on second attempt.",
    bureauId: "BUR-004",
    bureauName: "Downtown Exchange",
    time: "1 hour ago",
    severity: "low",
    status: "investigating"
  },
];

const typeConfig = {
  aml: { icon: Shield, className: "text-destructive bg-destructive/10 border-destructive/20" },
  location: { icon: MapPin, className: "text-warning bg-warning/10 border-warning/20" },
  rate: { icon: AlertTriangle, className: "text-accent bg-accent/10 border-accent/20" },
  freeze: { icon: Ban, className: "text-muted-foreground bg-muted border-border" },
};

const severityConfig = {
  high: { label: "High", className: "bg-destructive/20 text-destructive border-destructive/30" },
  medium: { label: "Medium", className: "bg-warning/20 text-warning border-warning/30" },
  low: { label: "Low", className: "bg-muted text-muted-foreground border-border" },
};

const statusConfig = {
  open: { label: "Open", className: "bg-destructive/20 text-destructive" },
  investigating: { label: "Investigating", className: "bg-warning/20 text-warning" },
  resolved: { label: "Resolved", className: "bg-success/20 text-success" },
};

export function ComplianceInterventionPanel() {
  const [alerts, setAlerts] = useState<ComplianceAlert[]>(mockAlerts);
  const [selectedAlert, setSelectedAlert] = useState<ComplianceAlert | null>(null);
  const [interventionDialogOpen, setInterventionDialogOpen] = useState(false);
  const [interventionAction, setInterventionAction] = useState<string>("");
  const [interventionNotes, setInterventionNotes] = useState("");
  const { toast } = useToast();

  const handleFreezeAccount = (alert: ComplianceAlert) => {
    toast({
      title: "Account Frozen",
      description: `${alert.bureauName} account has been temporarily frozen pending investigation.`,
    });
    setAlerts(prev => prev.map(a => 
      a.id === alert.id ? { ...a, status: "investigating" as const } : a
    ));
    setInterventionDialogOpen(false);
  };

  const handleInitiateExamination = (alert: ComplianceAlert) => {
    toast({
      title: "On-Site Examination Initiated",
      description: `Examination request sent for ${alert.bureauName} based on geo-tagged data.`,
    });
    setAlerts(prev => prev.map(a => 
      a.id === alert.id ? { ...a, status: "investigating" as const } : a
    ));
    setInterventionDialogOpen(false);
  };

  const handleResolveAlert = (alert: ComplianceAlert) => {
    setAlerts(prev => prev.map(a => 
      a.id === alert.id ? { ...a, status: "resolved" as const } : a
    ));
    toast({
      title: "Alert Resolved",
      description: `Compliance alert ${alert.id} has been marked as resolved.`,
    });
    setInterventionDialogOpen(false);
  };

  const openInterventionDialog = (alert: ComplianceAlert) => {
    setSelectedAlert(alert);
    setInterventionDialogOpen(true);
  };

  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      <div className="flex items-center justify-between border-b border-border px-5 py-4 bg-destructive/5">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-destructive/20 flex items-center justify-center border border-destructive/30">
            <Shield className="h-5 w-5 text-destructive" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-foreground">CBL Compliance Intervention</h3>
            <p className="text-xs text-muted-foreground">Real-time regulatory oversight & intervention</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="bg-destructive/20 text-destructive border-destructive/30">
            {alerts.filter(a => a.status === "open").length} Open
          </Badge>
          <Badge variant="outline" className="bg-warning/20 text-warning border-warning/30">
            {alerts.filter(a => a.status === "investigating").length} Investigating
          </Badge>
        </div>
      </div>

      {/* Alert Triage List */}
      <div className="divide-y divide-border max-h-[500px] overflow-y-auto">
        {alerts.map((alert) => {
          const config = typeConfig[alert.type];
          const TypeIcon = config.icon;
          const severity = severityConfig[alert.severity];
          const status = statusConfig[alert.status];
          
          return (
            <div 
              key={alert.id}
              className={cn(
                "p-4 transition-colors hover:bg-secondary/20 cursor-pointer",
                alert.status === "open" && alert.severity === "high" && "bg-destructive/5"
              )}
              onClick={() => openInterventionDialog(alert)}
            >
              <div className="flex items-start gap-4">
                <div className={cn("flex h-10 w-10 items-center justify-center rounded-lg border shrink-0", config.className)}>
                  <TypeIcon className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant="outline" className={cn("text-xs", severity.className)}>
                      {severity.label}
                    </Badge>
                    <Badge variant="outline" className="text-xs bg-secondary">
                      {alert.category}
                    </Badge>
                    <Badge variant="outline" className={cn("text-xs", status.className)}>
                      {status.label}
                    </Badge>
                  </div>
                  <h4 className="text-sm font-medium text-foreground">{alert.title}</h4>
                  <p className="text-xs text-muted-foreground mt-1">{alert.description}</p>
                  <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                    <span className="font-medium text-foreground">{alert.bureauName}</span>
                    {alert.transactionId && (
                      <span className="font-mono">{alert.transactionId}</span>
                    )}
                    <span>{alert.time}</span>
                  </div>
                </div>
                <ChevronRight className="h-5 w-5 text-muted-foreground shrink-0" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Intervention Dialog */}
      <Dialog open={interventionDialogOpen} onOpenChange={setInterventionDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-destructive" />
              Compliance Intervention - {selectedAlert?.id}
            </DialogTitle>
            <DialogDescription>
              Review alert details and take appropriate regulatory action
            </DialogDescription>
          </DialogHeader>

          {selectedAlert && (
            <div className="space-y-4">
              {/* Alert Details */}
              <div className="rounded-lg border border-border bg-secondary/30 p-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Bureau</p>
                    <p className="font-medium text-foreground">{selectedAlert.bureauName}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Category</p>
                    <p className="font-medium text-foreground">{selectedAlert.category}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Severity</p>
                    <Badge variant="outline" className={severityConfig[selectedAlert.severity].className}>
                      {severityConfig[selectedAlert.severity].label}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Transaction ID</p>
                    <p className="font-mono font-medium text-foreground">
                      {selectedAlert.transactionId || "N/A"}
                    </p>
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-border">
                  <p className="text-muted-foreground text-sm mb-1">Description</p>
                  <p className="text-sm text-foreground">{selectedAlert.description}</p>
                </div>
              </div>

              {/* Location Discrepancy Details */}
              {selectedAlert.type === "location" && selectedAlert.locationData && (
                <div className="rounded-lg border border-warning/30 bg-warning/5 p-4">
                  <h4 className="text-sm font-semibold text-warning flex items-center gap-2 mb-3">
                    <MapPin className="h-4 w-4" />
                    Geolocation Discrepancy Protocol
                  </h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Registered Location</p>
                      <p className="font-medium text-foreground">{selectedAlert.locationData.recorded}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Detected Location</p>
                      <p className="font-medium text-destructive">{selectedAlert.locationData.detected}</p>
                    </div>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <Button variant="outline" size="sm" className="text-xs">
                      <Camera className="h-3 w-3 mr-1" />
                      Request Photo Evidence
                    </Button>
                    <Button variant="outline" size="sm" className="text-xs">
                      <Wifi className="h-3 w-3 mr-1" />
                      Verify IP/MAC Address
                    </Button>
                  </div>
                </div>
              )}

              {/* Intervention Actions */}
              <div className="space-y-3">
                <p className="text-sm font-medium text-foreground">Intervention Action</p>
                <Select value={interventionAction} onValueChange={setInterventionAction}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select intervention action" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="freeze">Freeze Account Temporarily</SelectItem>
                    <SelectItem value="examine">Initiate On-Site Examination</SelectItem>
                    <SelectItem value="warning">Issue Formal Warning</SelectItem>
                    <SelectItem value="escalate">Escalate to Senior Supervisor</SelectItem>
                    <SelectItem value="resolve">Mark as Resolved</SelectItem>
                  </SelectContent>
                </Select>

                <Textarea 
                  placeholder="Add intervention notes..."
                  value={interventionNotes}
                  onChange={(e) => setInterventionNotes(e.target.value)}
                  className="min-h-[80px]"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex justify-between gap-3 pt-4 border-t border-border">
                <Button variant="outline" onClick={() => setInterventionDialogOpen(false)}>
                  Cancel
                </Button>
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    className="text-warning border-warning/30 hover:bg-warning/10"
                    onClick={() => handleInitiateExamination(selectedAlert)}
                  >
                    <Eye className="h-4 w-4 mr-2" />
                    Initiate Examination
                  </Button>
                  <Button 
                    variant="destructive"
                    onClick={() => handleFreezeAccount(selectedAlert)}
                  >
                    <Ban className="h-4 w-4 mr-2" />
                    Freeze Account
                  </Button>
                  {selectedAlert.status !== "resolved" && (
                    <Button 
                      variant="default"
                      className="bg-success hover:bg-success/90"
                      onClick={() => handleResolveAlert(selectedAlert)}
                    >
                      <CheckCircle2 className="h-4 w-4 mr-2" />
                      Resolve
                    </Button>
                  )}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
