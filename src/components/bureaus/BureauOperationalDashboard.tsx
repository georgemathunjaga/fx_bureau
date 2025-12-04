import { 
  TrendingUp, 
  CheckCircle2, 
  AlertTriangle, 
  BarChart3,
  Shield,
  MapPin,
  RefreshCw,
  Award
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { OnboardedBureau } from "@/lib/bureauStore";
import { CurrencyStockDashboard } from "./CurrencyStockDashboard";

interface BureauOperationalDashboardProps {
  bureau: OnboardedBureau;
}

export function BureauOperationalDashboard({ bureau }: BureauOperationalDashboardProps) {
  // Mock data for demonstration
  const complianceScore = 94;
  const locationAdherence = 98;
  const selfCorrectedAlerts = 3;
  const totalAlerts = 5;
  const transactionVolume = 26700; // USD
  const marketShare = 5.0; // percentage
  const totalMarketVolume = 534000; // USD
  const licenseRenewalDays = 45;

  return (
    <div className="space-y-6">
      {/* Bureau Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-foreground">
            {bureau.entityDetails.businessName}
          </h2>
          <p className="text-sm text-muted-foreground">
            Operational Dashboard • Category {bureau.licenseCategory} License
          </p>
        </div>
        <Button variant="outline" size="sm">
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh Data
        </Button>
      </div>

      {/* Tabs for different views */}
      <Tabs defaultValue="liquidity" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="liquidity">Currency Stock</TabsTrigger>
          <TabsTrigger value="compliance">Compliance</TabsTrigger>
          <TabsTrigger value="volume">Volume</TabsTrigger>
        </TabsList>

        {/* Currency Stock Tab */}
        <TabsContent value="liquidity" className="mt-6">
          <CurrencyStockDashboard bureauId={bureau.id} />
        </TabsContent>

        {/* Compliance Tab */}
        <TabsContent value="compliance" className="mt-6 space-y-6">
          {/* Compliance Scorecard */}
          <Card className="border-border bg-card overflow-hidden">
            <div className="p-5 border-b border-border bg-success/5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-xl bg-success/20 flex items-center justify-center border border-success/30">
                    <Shield className="h-6 w-6 text-success" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">Compliance Scorecard</h3>
                    <p className="text-xs text-muted-foreground">Overall compliance status linked to license renewal</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-3xl font-bold font-mono text-success">{complianceScore}%</p>
                  <p className="text-xs text-muted-foreground">Compliance Score</p>
                </div>
              </div>
            </div>
            
            <div className="p-5 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-lg bg-secondary/50 p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-muted-foreground">Location Adherence</span>
                  <MapPin className="h-4 w-4 text-success" />
                </div>
                <p className="text-2xl font-bold font-mono text-foreground">{locationAdherence}%</p>
                <Progress value={locationAdherence} className="h-1.5 mt-2" />
              </div>
              
              <div className="rounded-lg bg-secondary/50 p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-muted-foreground">Self-Corrected Alerts</span>
                  <CheckCircle2 className="h-4 w-4 text-success" />
                </div>
                <p className="text-2xl font-bold font-mono text-foreground">
                  {selfCorrectedAlerts}/{totalAlerts}
                </p>
                <p className="text-xs text-muted-foreground mt-1">Resolved proactively</p>
              </div>
              
              <div className="rounded-lg bg-secondary/50 p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-muted-foreground">License Renewal</span>
                  <Award className="h-4 w-4 text-primary" />
                </div>
                <p className="text-2xl font-bold font-mono text-foreground">{licenseRenewalDays}</p>
                <p className="text-xs text-muted-foreground mt-1">Days remaining</p>
              </div>
            </div>
          </Card>
        </TabsContent>

        {/* Volume Tab */}
        <TabsContent value="volume" className="mt-6 space-y-6">
          {/* Transaction Volume Comparison */}
          <Card className="border-border bg-card overflow-hidden">
            <div className="p-5 border-b border-border">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-primary/20 flex items-center justify-center border border-primary/30">
                  <BarChart3 className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">Transaction Volume Comparison</h3>
                  <p className="text-xs text-muted-foreground">Your market participation vs. nationwide activity</p>
                </div>
              </div>
            </div>
            
            <div className="p-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Your Daily Volume</p>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-bold font-mono text-foreground">
                      ${transactionVolume.toLocaleString()}
                    </span>
                    <div className="flex items-center gap-1 text-success">
                      <TrendingUp className="h-4 w-4" />
                      <span className="text-sm font-medium">+8.2%</span>
                    </div>
                  </div>
                </div>
                
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Nationwide Daily Volume</p>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-bold font-mono text-foreground">
                      ${(totalMarketVolume / 1000).toFixed(0)}K
                    </span>
                    <span className="text-sm text-muted-foreground">USD equivalent</span>
                  </div>
                </div>
              </div>
              
              <div className="mt-6 p-4 rounded-lg bg-primary/10 border border-primary/20">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-foreground">Your Market Share</p>
                    <p className="text-xs text-muted-foreground">Percentage of nationwide daily volume</p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold font-mono text-primary">{marketShare}%</p>
                  </div>
                </div>
                <Progress value={marketShare} className="h-2 mt-3" />
              </div>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
