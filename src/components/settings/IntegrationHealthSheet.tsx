import { useState, useEffect } from "react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Card } from "@/components/ui/card";
import {
  Activity,
  Cpu,
  HardDrive,
  Clock,
  TrendingUp,
  TrendingDown,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Zap,
  Database,
  Globe,
  RefreshCw,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
} from "recharts";
import { Button } from "@/components/ui/button";

interface IntegrationHealthData {
  id: string;
  name: string;
  type: string;
  endpoint: string;
  status: "active" | "warning" | "inactive";
  latency: string;
}

interface IntegrationHealthSheetProps {
  integration: IntegrationHealthData | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface MetricData {
  time: string;
  value: number;
}

export function IntegrationHealthSheet({ integration, open, onOpenChange }: IntegrationHealthSheetProps) {
  const [cpuUsage, setCpuUsage] = useState(45);
  const [memoryUsage, setMemoryUsage] = useState(62);
  const [latencyHistory, setLatencyHistory] = useState<MetricData[]>([]);
  const [requestHistory, setRequestHistory] = useState<MetricData[]>([]);
  const [errorRate, setErrorRate] = useState(0.02);
  const [uptime, setUptime] = useState(99.97);
  const [requestsPerMin, setRequestsPerMin] = useState(1247);
  const [avgResponseTime, setAvgResponseTime] = useState(45);

  // Generate mock historical data
  useEffect(() => {
    if (open && integration) {
      const now = Date.now();
      const latency: MetricData[] = [];
      const requests: MetricData[] = [];

      for (let i = 30; i >= 0; i--) {
        latency.push({
          time: new Date(now - i * 60000).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
          value: Math.floor(Math.random() * 100) + 20,
        });
        requests.push({
          time: new Date(now - i * 60000).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
          value: Math.floor(Math.random() * 500) + 800,
        });
      }

      setLatencyHistory(latency);
      setRequestHistory(requests);

      // Set different metrics based on integration status
      if (integration.status === "warning") {
        setCpuUsage(75);
        setMemoryUsage(82);
        setErrorRate(2.5);
        setAvgResponseTime(parseInt(integration.latency) || 350);
      } else if (integration.status === "inactive") {
        setCpuUsage(0);
        setMemoryUsage(0);
        setErrorRate(100);
        setUptime(0);
        setRequestsPerMin(0);
      } else {
        setCpuUsage(Math.floor(Math.random() * 30) + 30);
        setMemoryUsage(Math.floor(Math.random() * 30) + 40);
        setErrorRate(Math.random() * 0.5);
        setAvgResponseTime(parseInt(integration.latency) || 45);
      }
    }
  }, [open, integration]);

  // Simulate live updates
  useEffect(() => {
    if (!open || !integration || integration.status === "inactive") return;

    const interval = setInterval(() => {
      setCpuUsage(prev => Math.min(100, Math.max(10, prev + (Math.random() - 0.5) * 10)));
      setMemoryUsage(prev => Math.min(100, Math.max(20, prev + (Math.random() - 0.5) * 5)));
      setRequestsPerMin(prev => Math.max(0, prev + Math.floor((Math.random() - 0.5) * 100)));

      setLatencyHistory(prev => {
        const newPoint = {
          time: new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
          value: Math.floor(Math.random() * 100) + 20,
        };
        return [...prev.slice(-29), newPoint];
      });
    }, 3000);

    return () => clearInterval(interval);
  }, [open, integration]);

  if (!integration) return null;

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "active":
        return <CheckCircle2 className="h-5 w-5 text-success" />;
      case "warning":
        return <AlertTriangle className="h-5 w-5 text-warning" />;
      default:
        return <XCircle className="h-5 w-5 text-destructive" />;
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-[600px] sm:max-w-[600px] overflow-y-auto">
        <SheetHeader>
          <div className="flex items-center gap-3">
            {getStatusIcon(integration.status)}
            <div>
              <SheetTitle>{integration.name}</SheetTitle>
              <SheetDescription className="font-mono text-xs">
                {integration.endpoint}
              </SheetDescription>
            </div>
          </div>
        </SheetHeader>

        <div className="mt-6 space-y-6">
          {/* Status Overview */}
          <div className="grid grid-cols-3 gap-3">
            <Card className="p-3 border-border">
              <div className="flex items-center gap-2 mb-1">
                <Activity className="h-4 w-4 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">Uptime</span>
              </div>
              <p className="text-lg font-bold text-foreground">{uptime.toFixed(2)}%</p>
            </Card>
            <Card className="p-3 border-border">
              <div className="flex items-center gap-2 mb-1">
                <Zap className="h-4 w-4 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">Req/min</span>
              </div>
              <p className="text-lg font-bold text-foreground">{requestsPerMin.toLocaleString()}</p>
            </Card>
            <Card className="p-3 border-border">
              <div className="flex items-center gap-2 mb-1">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">Avg Response</span>
              </div>
              <p className="text-lg font-bold text-foreground">{avgResponseTime}ms</p>
            </Card>
          </div>

          {/* Resource Utilization */}
          <div className="space-y-4">
            <h4 className="text-sm font-semibold text-foreground">Resource Utilization</h4>
            
            <div className="space-y-3">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <Cpu className="h-4 w-4 text-primary" />
                    <span className="text-sm text-foreground">CPU Usage</span>
                  </div>
                  <span className="text-sm font-mono text-foreground">{cpuUsage.toFixed(1)}%</span>
                </div>
                <Progress 
                  value={cpuUsage} 
                  className={`h-2 ${cpuUsage > 80 ? '[&>div]:bg-destructive' : cpuUsage > 60 ? '[&>div]:bg-warning' : ''}`} 
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <HardDrive className="h-4 w-4 text-chart-2" />
                    <span className="text-sm text-foreground">Memory Usage</span>
                  </div>
                  <span className="text-sm font-mono text-foreground">{memoryUsage.toFixed(1)}%</span>
                </div>
                <Progress 
                  value={memoryUsage} 
                  className={`h-2 ${memoryUsage > 80 ? '[&>div]:bg-destructive' : memoryUsage > 60 ? '[&>div]:bg-warning' : ''}`}
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-warning" />
                    <span className="text-sm text-foreground">Error Rate</span>
                  </div>
                  <span className={`text-sm font-mono ${errorRate > 1 ? 'text-destructive' : 'text-success'}`}>
                    {errorRate.toFixed(2)}%
                  </span>
                </div>
                <Progress 
                  value={Math.min(errorRate * 10, 100)} 
                  className={`h-2 ${errorRate > 1 ? '[&>div]:bg-destructive' : '[&>div]:bg-success'}`}
                />
              </div>
            </div>
          </div>

          {/* Latency Chart */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-foreground">Latency (ms) - Last 30 min</h4>
            <div className="h-[150px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={latencyHistory}>
                  <defs>
                    <linearGradient id="latencyGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis 
                    dataKey="time" 
                    tick={{ fontSize: 9, fill: 'hsl(var(--muted-foreground))' }} 
                    tickLine={false} 
                    axisLine={false}
                    interval="preserveStartEnd"
                  />
                  <YAxis 
                    tick={{ fontSize: 9, fill: 'hsl(var(--muted-foreground))' }} 
                    tickLine={false} 
                    axisLine={false}
                    width={35}
                  />
                  <Tooltip
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))', 
                      border: '1px solid hsl(var(--border))', 
                      borderRadius: '8px',
                      fontSize: '12px'
                    }}
                    formatter={(value: number) => [`${value}ms`, 'Latency']}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="value" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={2} 
                    fill="url(#latencyGradient)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Request Volume Chart */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-foreground">Request Volume - Last 30 min</h4>
            <div className="h-[150px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={requestHistory}>
                  <XAxis 
                    dataKey="time" 
                    tick={{ fontSize: 9, fill: 'hsl(var(--muted-foreground))' }} 
                    tickLine={false} 
                    axisLine={false}
                    interval="preserveStartEnd"
                  />
                  <YAxis 
                    tick={{ fontSize: 9, fill: 'hsl(var(--muted-foreground))' }} 
                    tickLine={false} 
                    axisLine={false}
                    width={40}
                  />
                  <Tooltip
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))', 
                      border: '1px solid hsl(var(--border))', 
                      borderRadius: '8px',
                      fontSize: '12px'
                    }}
                    formatter={(value: number) => [value.toLocaleString(), 'Requests']}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="value" 
                    stroke="hsl(var(--chart-2))" 
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Connection Details */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-foreground">Connection Details</h4>
            <div className="rounded-lg border border-border bg-secondary/30 p-4 space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Type</span>
                <Badge variant="outline">{integration.type}</Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Endpoint</span>
                <span className="text-sm font-mono text-foreground">{integration.endpoint}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Protocol</span>
                <span className="text-sm text-foreground">HTTPS/TLS 1.3</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Auth Method</span>
                <span className="text-sm text-foreground">API Key + HMAC</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Timeout</span>
                <span className="text-sm text-foreground">30s</span>
              </div>
            </div>
          </div>

          <Button variant="outline" className="w-full">
            <RefreshCw className="h-4 w-4 mr-2" />
            Force Reconnect
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}