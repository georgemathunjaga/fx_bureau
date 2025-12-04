import { useState, useEffect } from "react";
import {
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Activity,
  Gauge,
  ThermometerSun,
  BarChart3,
  ArrowUp,
  ArrowDown,
  Minus,
  MapPin,
  Clock,
  Zap,
  Shield,
  Target,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
  AreaChart,
  Bar,
  BarChart,
  Cell,
  RadialBarChart,
  RadialBar,
} from "recharts";

interface ForecastData {
  time: string;
  actual: number;
  predicted: number;
  upperBound: number;
  lowerBound: number;
  confidence: number;
}

interface RiskRegion {
  region: string;
  bureaus: number;
  riskScore: number;
  volume: number;
  anomalies: number;
}

interface MarketIndicator {
  name: string;
  value: number;
  trend: "up" | "down" | "stable";
  status: "normal" | "warning" | "critical";
}

export function MarketForecastingDashboard() {
  const [volatilityIndex, setVolatilityIndex] = useState(42);
  const [marketStressIndex, setMarketStressIndex] = useState(35);
  const [forecastData, setForecastData] = useState<ForecastData[]>([]);
  const [riskRegions, setRiskRegions] = useState<RiskRegion[]>([]);
  const [trendPrediction, setTrendPrediction] = useState<"bullish" | "bearish" | "neutral">("neutral");
  const [confidenceScore, setConfidenceScore] = useState(78);

  // Generate forecast data
  useEffect(() => {
    const now = Date.now();
    const data: ForecastData[] = [];
    let rate = 192.0;

    // Historical data (past 24 hours)
    for (let i = 24; i >= 0; i--) {
      const change = (Math.random() - 0.48) * 0.4;
      rate = Math.max(189, Math.min(196, rate + change));
      data.push({
        time: new Date(now - i * 3600000).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
        actual: +rate.toFixed(2),
        predicted: +rate.toFixed(2),
        upperBound: +(rate + 1.5).toFixed(2),
        lowerBound: +(rate - 1.5).toFixed(2),
        confidence: 95,
      });
    }

    // Forecast data (next 24 hours)
    for (let i = 1; i <= 24; i++) {
      const trend = (Math.random() - 0.5) * 0.3;
      rate = Math.max(189, Math.min(196, rate + trend));
      const uncertainty = i * 0.1;
      data.push({
        time: new Date(now + i * 3600000).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
        actual: 0,
        predicted: +rate.toFixed(2),
        upperBound: +(rate + 1.5 + uncertainty).toFixed(2),
        lowerBound: +(rate - 1.5 - uncertainty).toFixed(2),
        confidence: Math.max(60, 95 - i * 1.2),
      });
    }

    setForecastData(data);

    // Determine trend prediction
    const lastActual = data.filter(d => d.actual > 0).slice(-1)[0]?.actual || 192;
    const lastPredicted = data.filter(d => d.actual === 0).slice(-1)[0]?.predicted || 192;
    if (lastPredicted > lastActual + 0.5) setTrendPrediction("bullish");
    else if (lastPredicted < lastActual - 0.5) setTrendPrediction("bearish");
    else setTrendPrediction("neutral");

    // Risk regions data
    setRiskRegions([
      { region: "Monrovia Central", bureaus: 18, riskScore: 25, volume: 320000, anomalies: 2 },
      { region: "Sinkor", bureaus: 12, riskScore: 45, volume: 180000, anomalies: 5 },
      { region: "Paynesville", bureaus: 8, riskScore: 62, volume: 95000, anomalies: 8 },
      { region: "Bushrod Island", bureaus: 5, riskScore: 38, volume: 45000, anomalies: 3 },
      { region: "Congo Town", bureaus: 4, riskScore: 18, volume: 28000, anomalies: 0 },
      { region: "Other Counties", bureaus: 3, riskScore: 72, volume: 15000, anomalies: 4 },
    ]);

    // Simulate updates
    const interval = setInterval(() => {
      setVolatilityIndex(prev => Math.max(0, Math.min(100, prev + (Math.random() - 0.5) * 5)));
      setMarketStressIndex(prev => Math.max(0, Math.min(100, prev + (Math.random() - 0.5) * 3)));
      setConfidenceScore(prev => Math.max(50, Math.min(95, prev + (Math.random() - 0.5) * 2)));
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const marketIndicators: MarketIndicator[] = [
    { name: "Rate Deviation", value: 0.8, trend: "stable", status: "normal" },
    { name: "Volume Anomaly", value: 15, trend: "up", status: "warning" },
    { name: "Spread Variance", value: 2.1, trend: "down", status: "normal" },
    { name: "Transaction Density", value: 89, trend: "up", status: "normal" },
    { name: "Bureau Compliance", value: 94, trend: "stable", status: "normal" },
    { name: "Geolocation Flags", value: 3, trend: "down", status: volatilityIndex > 60 ? "warning" : "normal" },
  ];

  const getVolatilityColor = (value: number) => {
    if (value < 30) return "text-success";
    if (value < 60) return "text-warning";
    return "text-destructive";
  };

  const getVolatilityLabel = (value: number) => {
    if (value < 30) return "Low";
    if (value < 60) return "Moderate";
    return "High";
  };

  const getRiskColor = (score: number) => {
    if (score < 30) return "hsl(var(--success))";
    if (score < 60) return "hsl(var(--warning))";
    return "hsl(var(--destructive))";
  };

  const gaugeData = [{ value: volatilityIndex, fill: volatilityIndex < 30 ? "hsl(var(--success))" : volatilityIndex < 60 ? "hsl(var(--warning))" : "hsl(var(--destructive))" }];
  const stressGaugeData = [{ value: marketStressIndex, fill: marketStressIndex < 30 ? "hsl(var(--success))" : marketStressIndex < 60 ? "hsl(var(--warning))" : "hsl(var(--destructive))" }];

  return (
    <div className="space-y-6">
      {/* Key Indicators Row */}
      <div className="grid gap-4 md:grid-cols-4">
        {/* Volatility Index Gauge */}
        <Card className="p-5 border-border bg-card">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs text-muted-foreground uppercase tracking-wide">Volatility Index</p>
            <Badge variant="outline" className={cn(
              "text-xs",
              volatilityIndex < 30 ? "bg-success/10 text-success" : 
              volatilityIndex < 60 ? "bg-warning/10 text-warning" : "bg-destructive/10 text-destructive"
            )}>
              {getVolatilityLabel(volatilityIndex)}
            </Badge>
          </div>
          <div className="relative h-44 flex flex-col items-center">
            <div className="h-24 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadialBarChart 
                  cx="50%" 
                  cy="100%" 
                  innerRadius="60%" 
                  outerRadius="95%" 
                  startAngle={180} 
                  endAngle={0} 
                  barSize={10}
                  data={gaugeData}
                >
                  <RadialBar background dataKey="value" cornerRadius={5} />
                </RadialBarChart>
              </ResponsiveContainer>
            </div>
            <div className="text-center mt-2">
              <span className={cn("text-2xl font-bold font-mono", getVolatilityColor(volatilityIndex))}>
                {volatilityIndex.toFixed(0)}
              </span>
              <span className="text-muted-foreground text-xs">/100</span>
            </div>
          </div>
        </Card>

        {/* Market Stress Index */}
        <Card className="p-5 border-border bg-card">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs text-muted-foreground uppercase tracking-wide">Market Stress Index</p>
            <ThermometerSun className={cn(
              "h-4 w-4",
              marketStressIndex < 30 ? "text-success" : 
              marketStressIndex < 60 ? "text-warning" : "text-destructive"
            )} />
          </div>
          <div className="relative h-44 flex flex-col items-center">
            <div className="h-24 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadialBarChart 
                  cx="50%" 
                  cy="100%" 
                  innerRadius="60%" 
                  outerRadius="95%" 
                  startAngle={180} 
                  endAngle={0} 
                  barSize={10}
                  data={stressGaugeData}
                >
                  <RadialBar background dataKey="value" cornerRadius={5} />
                </RadialBarChart>
              </ResponsiveContainer>
            </div>
            <div className="text-center mt-2">
              <span className={cn("text-2xl font-bold font-mono", getVolatilityColor(marketStressIndex))}>
                {marketStressIndex.toFixed(0)}
              </span>
              <span className="text-muted-foreground text-xs">/100</span>
            </div>
          </div>
        </Card>

        {/* Trend Prediction */}
        <Card className="p-4 border-border bg-card">
          <p className="text-xs text-muted-foreground uppercase tracking-wide mb-2">24h Trend Prediction</p>
          <div className="flex items-center gap-3 mt-4">
            <div className={cn(
              "h-12 w-12 rounded-full flex items-center justify-center",
              trendPrediction === "bullish" ? "bg-success/20" : 
              trendPrediction === "bearish" ? "bg-destructive/20" : "bg-muted"
            )}>
              {trendPrediction === "bullish" ? (
                <TrendingUp className="h-6 w-6 text-success" />
              ) : trendPrediction === "bearish" ? (
                <TrendingDown className="h-6 w-6 text-destructive" />
              ) : (
                <Minus className="h-6 w-6 text-muted-foreground" />
              )}
            </div>
            <div>
              <p className={cn(
                "text-xl font-bold capitalize",
                trendPrediction === "bullish" ? "text-success" : 
                trendPrediction === "bearish" ? "text-destructive" : "text-muted-foreground"
              )}>
                {trendPrediction}
              </p>
              <p className="text-xs text-muted-foreground">
                {trendPrediction === "bullish" ? "LRD expected to weaken" : 
                 trendPrediction === "bearish" ? "LRD expected to strengthen" : "Stable outlook"}
              </p>
            </div>
          </div>
        </Card>

        {/* Confidence Score */}
        <Card className="p-4 border-border bg-card">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs text-muted-foreground uppercase tracking-wide">Forecast Confidence</p>
            <Target className="h-4 w-4 text-primary" />
          </div>
          <div className="mt-4">
            <div className="flex items-end gap-2">
              <span className="text-3xl font-bold font-mono text-primary">{confidenceScore.toFixed(0)}%</span>
            </div>
            <Progress value={confidenceScore} className="h-2 mt-2" />
            <p className="text-xs text-muted-foreground mt-2">
              Based on {forecastData.filter(d => d.actual > 0).length} historical data points
            </p>
          </div>
        </Card>
      </div>

      {/* Main Forecasting Charts */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Forecast Chart with Confidence Bands */}
        <Card className="p-6 border-border bg-card lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-foreground flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              Rate Forecast (24h Prediction)
            </h3>
            <Badge variant="outline" className="text-xs">
              <Clock className="h-3 w-3 mr-1" />
              Updated: {new Date().toLocaleTimeString()}
            </Badge>
          </div>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={forecastData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="confidenceBand" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis 
                  dataKey="time" 
                  tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} 
                  tickLine={false} 
                  axisLine={false}
                  interval={5}
                />
                <YAxis 
                  domain={['dataMin - 2', 'dataMax + 2']} 
                  tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} 
                  tickLine={false} 
                  axisLine={false}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--card))', 
                    border: '1px solid hsl(var(--border))', 
                    borderRadius: '8px' 
                  }} 
                  formatter={(value: number, name: string) => [
                    value > 0 ? `${value.toFixed(2)} LRD` : 'N/A', 
                    name === 'actual' ? 'Actual' : name === 'predicted' ? 'Predicted' : name
                  ]}
                />
                <ReferenceLine x={forecastData[24]?.time} stroke="hsl(var(--muted-foreground))" strokeDasharray="3 3" label={{ value: 'Now', fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} />
                <Area 
                  type="monotone" 
                  dataKey="upperBound" 
                  stroke="none" 
                  fill="url(#confidenceBand)" 
                />
                <Area 
                  type="monotone" 
                  dataKey="lowerBound" 
                  stroke="none" 
                  fill="hsl(var(--background))" 
                />
                <Line 
                  type="monotone" 
                  dataKey="upperBound" 
                  stroke="hsl(var(--muted-foreground))" 
                  strokeDasharray="3 3" 
                  dot={false} 
                  strokeWidth={1}
                />
                <Line 
                  type="monotone" 
                  dataKey="lowerBound" 
                  stroke="hsl(var(--muted-foreground))" 
                  strokeDasharray="3 3" 
                  dot={false} 
                  strokeWidth={1}
                />
                <Line 
                  type="monotone" 
                  dataKey="actual" 
                  stroke="hsl(var(--primary))" 
                  strokeWidth={2} 
                  dot={false}
                  connectNulls={false}
                />
                <Line 
                  type="monotone" 
                  dataKey="predicted" 
                  stroke="hsl(var(--warning))" 
                  strokeWidth={2} 
                  strokeDasharray="5 5"
                  dot={false}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
          <div className="flex gap-4 mt-4 text-xs flex-wrap">
            <span className="flex items-center gap-1"><span className="h-2 w-4 bg-primary rounded" /> Actual Rate</span>
            <span className="flex items-center gap-1"><span className="h-2 w-4 bg-warning rounded" /> Predicted</span>
            <span className="flex items-center gap-1"><span className="h-2 w-4 bg-muted-foreground/30 rounded" /> Confidence Band</span>
          </div>
        </Card>

        {/* Market Indicators */}
        <Card className="p-6 border-border bg-card">
          <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
            <Activity className="h-5 w-5 text-primary" />
            Market Indicators
          </h3>
          <div className="space-y-3">
            {marketIndicators.map((indicator) => (
              <div key={indicator.name} className="flex items-center justify-between p-2 rounded-lg bg-secondary/30">
                <div className="flex items-center gap-2">
                  <div className={cn(
                    "h-2 w-2 rounded-full",
                    indicator.status === "normal" ? "bg-success" :
                    indicator.status === "warning" ? "bg-warning" : "bg-destructive"
                  )} />
                  <span className="text-sm">{indicator.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm font-semibold">
                    {typeof indicator.value === 'number' && indicator.value > 10 
                      ? indicator.value.toFixed(0) 
                      : indicator.value.toFixed(1)}
                    {indicator.name.includes('%') || indicator.name === 'Bureau Compliance' || indicator.name === 'Transaction Density' ? '%' : ''}
                  </span>
                  {indicator.trend === "up" ? (
                    <ArrowUp className="h-3 w-3 text-success" />
                  ) : indicator.trend === "down" ? (
                    <ArrowDown className="h-3 w-3 text-destructive" />
                  ) : (
                    <Minus className="h-3 w-3 text-muted-foreground" />
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Risk Heatmap */}
      <Card className="p-6 border-border bg-card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-foreground flex items-center gap-2">
            <MapPin className="h-5 w-5 text-primary" />
            Regional Risk Heatmap
          </h3>
          <div className="flex items-center gap-4 text-xs">
            <span className="flex items-center gap-1"><span className="h-3 w-3 rounded bg-success" /> Low Risk</span>
            <span className="flex items-center gap-1"><span className="h-3 w-3 rounded bg-warning" /> Medium Risk</span>
            <span className="flex items-center gap-1"><span className="h-3 w-3 rounded bg-destructive" /> High Risk</span>
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {riskRegions.map((region) => (
            <div 
              key={region.region} 
              className="p-4 rounded-lg border border-border"
              style={{ 
                background: `linear-gradient(135deg, ${getRiskColor(region.riskScore)}15, transparent)`,
                borderColor: getRiskColor(region.riskScore)
              }}
            >
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium text-sm">{region.region}</h4>
                <Badge 
                  variant="outline" 
                  className="text-xs"
                  style={{ color: getRiskColor(region.riskScore), borderColor: getRiskColor(region.riskScore) }}
                >
                  Risk: {region.riskScore}
                </Badge>
              </div>
              <div className="grid grid-cols-3 gap-2 text-xs text-muted-foreground">
                <div>
                  <p className="font-semibold text-foreground">{region.bureaus}</p>
                  <p>Bureaus</p>
                </div>
                <div>
                  <p className="font-semibold text-foreground">${(region.volume / 1000).toFixed(0)}K</p>
                  <p>Volume</p>
                </div>
                <div>
                  <p className={cn(
                    "font-semibold",
                    region.anomalies === 0 ? "text-success" : region.anomalies < 5 ? "text-warning" : "text-destructive"
                  )}>
                    {region.anomalies}
                  </p>
                  <p>Anomalies</p>
                </div>
              </div>
              <Progress 
                value={region.riskScore} 
                className="h-1 mt-3" 
              />
            </div>
          ))}
        </div>
      </Card>

      {/* Anomaly Detection & Early Warnings */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6 border-border bg-card">
          <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-warning" />
            Early Warning Signals
          </h3>
          <div className="space-y-3">
            {[
              { signal: "Unusual volume spike in Paynesville", severity: "high", time: "12 min ago" },
              { signal: "Rate deviation approaching threshold", severity: "medium", time: "45 min ago" },
              { signal: "New bureau showing atypical patterns", severity: "low", time: "2 hours ago" },
            ].map((warning, i) => (
              <div key={i} className={cn(
                "p-3 rounded-lg border flex items-start gap-3",
                warning.severity === "high" ? "bg-destructive/5 border-destructive/30" :
                warning.severity === "medium" ? "bg-warning/5 border-warning/30" : "bg-muted/30 border-border"
              )}>
                <div className={cn(
                  "h-8 w-8 rounded-full flex items-center justify-center shrink-0",
                  warning.severity === "high" ? "bg-destructive/20" :
                  warning.severity === "medium" ? "bg-warning/20" : "bg-muted"
                )}>
                  <AlertTriangle className={cn(
                    "h-4 w-4",
                    warning.severity === "high" ? "text-destructive" :
                    warning.severity === "medium" ? "text-warning" : "text-muted-foreground"
                  )} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">{warning.signal}</p>
                  <p className="text-xs text-muted-foreground">{warning.time}</p>
                </div>
                <Badge variant="outline" className={cn(
                  "shrink-0 text-xs capitalize",
                  warning.severity === "high" ? "text-destructive border-destructive" :
                  warning.severity === "medium" ? "text-warning border-warning" : "text-muted-foreground"
                )}>
                  {warning.severity}
                </Badge>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6 border-border bg-card">
          <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
            <Zap className="h-5 w-5 text-primary" />
            Daily Volatility Summary
          </h3>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 rounded-lg bg-secondary/30">
                <p className="text-xs text-muted-foreground">Peak Volatility</p>
                <p className="text-xl font-bold font-mono">68</p>
                <p className="text-xs text-muted-foreground">at 14:30</p>
              </div>
              <div className="p-3 rounded-lg bg-secondary/30">
                <p className="text-xs text-muted-foreground">Avg Volatility</p>
                <p className="text-xl font-bold font-mono">{volatilityIndex.toFixed(0)}</p>
                <p className="text-xs text-muted-foreground">24h average</p>
              </div>
            </div>
            <div className="p-3 rounded-lg bg-secondary/30">
              <p className="text-xs text-muted-foreground mb-2">Stability Assessment</p>
              <div className="flex items-center gap-2">
                <Shield className={cn(
                  "h-5 w-5",
                  volatilityIndex < 50 ? "text-success" : "text-warning"
                )} />
                <span className="text-sm font-medium">
                  {volatilityIndex < 30 ? "Market is stable - normal trading conditions" :
                   volatilityIndex < 50 ? "Minor fluctuations detected - monitoring recommended" :
                   volatilityIndex < 70 ? "Elevated volatility - consider intervention readiness" :
                   "High volatility - intervention may be required"}
                </span>
              </div>
            </div>
            <div className="text-xs text-muted-foreground">
              <p>• {forecastData.filter(d => d.actual > 0).length} data points analyzed</p>
              <p>• Next forecast update in 5 minutes</p>
              <p>• ML model confidence: {confidenceScore.toFixed(0)}%</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
