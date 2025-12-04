import { useState, useEffect } from "react";
import {
  Server,
  Database,
  Wifi,
  Shield,
  Clock,
  Activity,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  HardDrive,
  Cpu,
  Globe,
  RefreshCw,
  Zap,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

interface SystemNode {
  id: string;
  name: string;
  status: "active" | "standby" | "error";
  region: string;
  cpu: number;
  memory: number;
  latency: number;
}

interface ServiceStatus {
  name: string;
  status: "operational" | "degraded" | "down";
  uptime: number;
  lastIncident?: string;
}

export function SystemHealthMonitor() {
  const [nodes, setNodes] = useState<SystemNode[]>([]);
  const [services, setServices] = useState<ServiceStatus[]>([]);
  const [overallUptime, setOverallUptime] = useState(99.97);
  const [lastSync, setLastSync] = useState(new Date());

  useEffect(() => {
    // Initialize system nodes
    setNodes([
      { id: "primary-1", name: "Primary Node", status: "active", region: "Liberia DC", cpu: 45, memory: 62, latency: 12 },
      { id: "secondary-1", name: "Secondary Node", status: "standby", region: "Liberia DC", cpu: 15, memory: 28, latency: 14 },
      { id: "dr-1", name: "DR Node", status: "standby", region: "ECOWAS (Ghana)", cpu: 8, memory: 20, latency: 45 },
    ]);

    // Initialize services
    setServices([
      { name: "Trading Hub API", status: "operational", uptime: 99.99 },
      { name: "Rate Computation Engine", status: "operational", uptime: 99.98 },
      { name: "Compliance Engine", status: "operational", uptime: 99.95 },
      { name: "Database Primary", status: "operational", uptime: 99.99 },
      { name: "Database Replica", status: "operational", uptime: 99.97 },
      { name: "Authentication Service", status: "operational", uptime: 99.99 },
      { name: "Real-time Sync", status: "operational", uptime: 99.92 },
      { name: "Alert System", status: "operational", uptime: 99.94 },
    ]);

    // Simulate updates
    const interval = setInterval(() => {
      setNodes(prev => prev.map(node => ({
        ...node,
        cpu: Math.max(5, Math.min(95, node.cpu + (Math.random() - 0.5) * 10)),
        memory: Math.max(10, Math.min(90, node.memory + (Math.random() - 0.5) * 5)),
        latency: Math.max(5, Math.min(100, node.latency + (Math.random() - 0.5) * 3)),
      })));
      setLastSync(new Date());
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "active":
      case "operational":
        return <CheckCircle2 className="h-4 w-4 text-success" />;
      case "standby":
      case "degraded":
        return <AlertTriangle className="h-4 w-4 text-warning" />;
      default:
        return <XCircle className="h-4 w-4 text-destructive" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
      case "operational":
        return "bg-success/20 text-success";
      case "standby":
        return "bg-primary/20 text-primary";
      case "degraded":
        return "bg-warning/20 text-warning";
      default:
        return "bg-destructive/20 text-destructive";
    }
  };

  return (
    <div className="space-y-6">
      {/* Overall Status Banner */}
      <Card className="p-4 border-success/30 bg-success/5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-success/20 flex items-center justify-center">
              <Shield className="h-5 w-5 text-success" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground">All Systems Operational</h3>
              <p className="text-sm text-muted-foreground">
                {overallUptime}% uptime over the last 30 days
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              Last sync: {lastSync.toLocaleTimeString()}
            </span>
            <Badge variant="outline" className="bg-success/10 text-success">
              <span className="h-1.5 w-1.5 rounded-full bg-success animate-pulse mr-1.5" />
              Live
            </Badge>
          </div>
        </div>
      </Card>

      {/* Infrastructure Nodes */}
      <div>
        <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
          <Server className="h-5 w-5 text-primary" />
          Infrastructure Nodes
        </h3>
        <div className="grid gap-4 md:grid-cols-3">
          {nodes.map((node) => (
            <Card key={node.id} className="p-4 border-border bg-card">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Server className={cn(
                    "h-5 w-5",
                    node.status === "active" ? "text-success" : "text-muted-foreground"
                  )} />
                  <div>
                    <p className="font-medium text-sm">{node.name}</p>
                    <p className="text-xs text-muted-foreground">{node.region}</p>
                  </div>
                </div>
                <Badge className={getStatusColor(node.status)}>
                  {node.status === "active" && <span className="h-1.5 w-1.5 rounded-full bg-success animate-pulse mr-1" />}
                  {node.status}
                </Badge>
              </div>

              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="flex items-center gap-1">
                      <Cpu className="h-3 w-3" /> CPU
                    </span>
                    <span className="font-mono">{node.cpu.toFixed(0)}%</span>
                  </div>
                  <Progress value={node.cpu} className="h-1.5" />
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="flex items-center gap-1">
                      <HardDrive className="h-3 w-3" /> Memory
                    </span>
                    <span className="font-mono">{node.memory.toFixed(0)}%</span>
                  </div>
                  <Progress value={node.memory} className="h-1.5" />
                </div>
                <div className="flex justify-between text-xs pt-2 border-t border-border">
                  <span className="flex items-center gap-1">
                    <Wifi className="h-3 w-3" /> Latency
                  </span>
                  <span className={cn(
                    "font-mono",
                    node.latency < 30 ? "text-success" : node.latency < 60 ? "text-warning" : "text-destructive"
                  )}>
                    {node.latency.toFixed(0)}ms
                  </span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Services Status */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6 border-border bg-card">
          <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
            <Activity className="h-5 w-5 text-primary" />
            Service Status
          </h3>
          <div className="space-y-2">
            {services.map((service) => (
              <div key={service.name} className="flex items-center justify-between p-2 rounded-lg hover:bg-secondary/30">
                <div className="flex items-center gap-2">
                  {getStatusIcon(service.status)}
                  <span className="text-sm">{service.name}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-muted-foreground font-mono">
                    {service.uptime}%
                  </span>
                  <Badge variant="outline" className={cn(
                    "text-xs capitalize",
                    service.status === "operational" ? "text-success border-success/30" :
                    service.status === "degraded" ? "text-warning border-warning/30" : "text-destructive border-destructive/30"
                  )}>
                    {service.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6 border-border bg-card">
          <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
            <Globe className="h-5 w-5 text-primary" />
            Disaster Recovery Status
          </h3>
          <div className="space-y-4">
            <div className="p-4 rounded-lg bg-secondary/30">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Primary Site</span>
                <Badge className="bg-success/20 text-success">Active</Badge>
              </div>
              <p className="text-xs text-muted-foreground">Liberia Data Center • Full operational capacity</p>
            </div>

            <div className="p-4 rounded-lg bg-secondary/30">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">DR Site (ECOWAS)</span>
                <Badge className="bg-primary/20 text-primary">Standby</Badge>
              </div>
              <p className="text-xs text-muted-foreground">Ghana Data Center • Ready for failover</p>
              <div className="mt-2 flex items-center gap-2 text-xs">
                <RefreshCw className="h-3 w-3 text-success" />
                <span className="text-success">Sync: Real-time replication active</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-lg bg-secondary/30 text-center">
                <p className="text-2xl font-bold font-mono text-primary">&lt; 30s</p>
                <p className="text-xs text-muted-foreground">RTO (Recovery Time)</p>
              </div>
              <div className="p-3 rounded-lg bg-secondary/30 text-center">
                <p className="text-2xl font-bold font-mono text-primary">&lt; 1s</p>
                <p className="text-xs text-muted-foreground">RPO (Data Loss)</p>
              </div>
            </div>

            <div className="text-xs text-muted-foreground space-y-1">
              <p className="flex items-center gap-1">
                <CheckCircle2 className="h-3 w-3 text-success" />
                Last failover test: 2 days ago (successful)
              </p>
              <p className="flex items-center gap-1">
                <Zap className="h-3 w-3 text-primary" />
                Auto-failover: Enabled
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Capacity Planning */}
      <Card className="p-6 border-border bg-card">
        <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
          <HardDrive className="h-5 w-5 text-primary" />
          Capacity & Scalability
        </h3>
        <div className="grid gap-4 md:grid-cols-4">
          {[
            { label: "Transactions/sec", current: 850, max: 50000, unit: "" },
            { label: "Concurrent Users", current: 2400, max: 500000, unit: "" },
            { label: "Data Storage", current: 45, max: 100, unit: "GB" },
            { label: "API Requests/min", current: 12500, max: 5000000, unit: "" },
          ].map((metric) => {
            const formatNumber = (num: number) => {
              if (num >= 1000000) return `${num / 1000000}M`;
              if (num >= 1000) return `${num / 1000}K`;
              return num.toString();
            };
            return (
              <div key={metric.label} className="p-4 rounded-lg bg-secondary/30">
                <p className="text-xs text-muted-foreground mb-2">{metric.label}</p>
                <div className="flex items-end gap-1 mb-2">
                  <span className="text-2xl font-bold font-mono">
                    {metric.current >= 1000 ? `${(metric.current / 1000).toFixed(1)}K` : metric.current}
                  </span>
                  <span className="text-xs text-muted-foreground mb-1">
                    / {formatNumber(metric.max)}{metric.unit ? ` ${metric.unit}` : ''}
                  </span>
                </div>
                <Progress value={(metric.current / metric.max) * 100} className="h-1.5" />
                <p className="text-xs text-muted-foreground mt-1">
                  {((metric.current / metric.max) * 100).toFixed(1)}% utilized
                </p>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
