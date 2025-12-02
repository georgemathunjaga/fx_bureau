import { AlertTriangle, Shield, MapPin, Ban, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface Alert {
  id: string;
  type: "aml" | "location" | "rate" | "freeze";
  title: string;
  description: string;
  time: string;
  severity: "high" | "medium" | "low";
}

const alerts: Alert[] = [
  { 
    id: "ALT-001", 
    type: "location", 
    title: "Unregistered Location Detected", 
    description: "Transaction TXN-8845 originated outside registered bureau coordinates",
    time: "2 min ago",
    severity: "high"
  },
  { 
    id: "ALT-002", 
    type: "aml", 
    title: "Suspicious Pattern Identified", 
    description: "Multiple rapid transactions detected at Atlantic Exchange",
    time: "15 min ago",
    severity: "high"
  },
  { 
    id: "ALT-003", 
    type: "rate", 
    title: "Rate Deviation Alert", 
    description: "Liberty Currency exceeding allowed rate variance by 2.3%",
    time: "32 min ago",
    severity: "medium"
  },
  { 
    id: "ALT-004", 
    type: "freeze", 
    title: "Account Under Review", 
    description: "Pending KYC verification for Downtown Exchange operator",
    time: "1 hour ago",
    severity: "low"
  },
];

const typeConfig = {
  aml: { icon: Shield, className: "text-destructive bg-destructive/10" },
  location: { icon: MapPin, className: "text-warning bg-warning/10" },
  rate: { icon: AlertTriangle, className: "text-accent bg-accent/10" },
  freeze: { icon: Ban, className: "text-muted-foreground bg-muted" },
};

const severityStyles = {
  high: "border-l-destructive",
  medium: "border-l-warning",
  low: "border-l-muted-foreground",
};

export function ComplianceAlerts() {
  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <div>
          <h3 className="text-sm font-semibold text-foreground">Compliance Alerts</h3>
          <p className="text-xs text-muted-foreground">AML/CFT monitoring & rule violations</p>
        </div>
        <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-destructive px-2 text-xs font-bold text-destructive-foreground">
          {alerts.filter(a => a.severity === "high").length}
        </span>
      </div>
      
      <div className="divide-y divide-border">
        {alerts.map((alert) => {
          const config = typeConfig[alert.type];
          const TypeIcon = config.icon;
          
          return (
            <div 
              key={alert.id}
              className={cn(
                "flex items-start gap-4 p-4 border-l-2 transition-colors hover:bg-secondary/20 cursor-pointer",
                severityStyles[alert.severity]
              )}
            >
              <div className={cn("flex h-9 w-9 items-center justify-center rounded-lg shrink-0", config.className)}>
                <TypeIcon className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-sm font-medium text-foreground truncate">{alert.title}</h4>
                  <span className="text-xs text-muted-foreground shrink-0">{alert.time}</span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{alert.description}</p>
              </div>
              <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0 mt-1" />
            </div>
          );
        })}
      </div>
      
      <div className="border-t border-border p-4">
        <Button variant="outline" size="sm" className="w-full">
          View All Alerts
        </Button>
      </div>
    </div>
  );
}
