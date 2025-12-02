import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { MetricCard } from "@/components/dashboard/MetricCard";
import { ExchangeRatePanel } from "@/components/dashboard/ExchangeRatePanel";
import { TransactionTable } from "@/components/dashboard/TransactionTable";
import { ComplianceAlerts } from "@/components/dashboard/ComplianceAlerts";
import { VolumeChart } from "@/components/dashboard/VolumeChart";
import { BureauMap } from "@/components/dashboard/BureauMap";
import { 
  ArrowLeftRight, 
  Building2, 
  AlertTriangle, 
  DollarSign,
  Users,
  Shield
} from "lucide-react";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="pl-64">
        <Header />
        <main className="p-6">
          {/* Page Title */}
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-foreground">CBL FX Monitoring Dashboard</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Central Bank of Liberia • Electronic Foreign Exchange Trading Platform
            </p>
          </div>

          {/* Metrics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <MetricCard
              title="Total Transactions"
              value="1,247"
              change="+8.2%"
              changeType="positive"
              icon={ArrowLeftRight}
              subtitle="Today"
            />
            <MetricCard
              title="Active Bureaus"
              value="42"
              change="+3"
              changeType="positive"
              icon={Building2}
              subtitle="Nationwide"
            />
            <MetricCard
              title="Compliance Alerts"
              value="7"
              change="+2"
              changeType="negative"
              icon={AlertTriangle}
              subtitle="Requires attention"
            />
            <MetricCard
              title="Daily Volume"
              value="$534K"
              change="+12.4%"
              changeType="positive"
              icon={DollarSign}
              subtitle="USD equivalent"
            />
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
            <div className="lg:col-span-2">
              <VolumeChart />
            </div>
            <ExchangeRatePanel />
          </div>

          {/* Transaction Table */}
          <div className="mb-6">
            <TransactionTable />
          </div>

          {/* Bottom Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ComplianceAlerts />
            <BureauMap />
          </div>

          {/* Quick Stats Footer */}
          <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="rounded-lg border border-border bg-card p-4 text-center">
              <Users className="h-5 w-5 mx-auto text-primary mb-2" />
              <p className="text-2xl font-bold font-mono text-foreground">156</p>
              <p className="text-xs text-muted-foreground">Verified Operators</p>
            </div>
            <div className="rounded-lg border border-border bg-card p-4 text-center">
              <Shield className="h-5 w-5 mx-auto text-success mb-2" />
              <p className="text-2xl font-bold font-mono text-foreground">98.7%</p>
              <p className="text-xs text-muted-foreground">KYC Compliance</p>
            </div>
            <div className="rounded-lg border border-border bg-card p-4 text-center">
              <AlertTriangle className="h-5 w-5 mx-auto text-warning mb-2" />
              <p className="text-2xl font-bold font-mono text-foreground">3</p>
              <p className="text-xs text-muted-foreground">Frozen Accounts</p>
            </div>
            <div className="rounded-lg border border-border bg-card p-4 text-center">
              <ArrowLeftRight className="h-5 w-5 mx-auto text-primary mb-2" />
              <p className="text-2xl font-bold font-mono text-foreground">15</p>
              <p className="text-xs text-muted-foreground">MNO Integrations</p>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Index;
