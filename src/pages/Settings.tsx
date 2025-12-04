import { useState } from "react";
import { useTheme } from "@/contexts/ThemeContext";
import { 
  Settings as SettingsIcon, 
  Shield, 
  Users, 
  Bell, 
  Palette, 
  Globe, 
  Key, 
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Clock,
  Plus,
  Edit,
  Trash2,
  Save,
  RefreshCw,
  Search,
  Filter,
  MoreVertical,
  Zap,
  Lock,
  Unlock,
  Eye,
  EyeOff,
  Server,
  Wifi,
  WifiOff,
  MapPin,
  Mail,
  MessageSquare,
  Smartphone,
  Building2,
  Activity,
  Database,
  Fingerprint,
  DollarSign,
  TrendingUp,
  Moon,
  Sun,
  Monitor
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { SystemHealthMonitor } from "@/components/admin/SystemHealthMonitor";
import { IntegrationHealthSheet } from "@/components/settings/IntegrationHealthSheet";

// Sample data
const complianceRules = [
  { id: "RULE-001", name: "Daily Transaction Limit", category: "Volume", condition: "Total daily volume > $50,000", action: "Flag for review", status: "active", lastModified: "Dec 1, 2024" },
  { id: "RULE-002", name: "Rate Deviation Alert", category: "Rate", condition: "Rate deviation > 2% from CBL", action: "Block transaction", status: "active", lastModified: "Nov 28, 2024" },
  { id: "RULE-003", name: "Geolocation Mismatch", category: "Security", condition: "Location differs from registered", action: "Require verification", status: "active", lastModified: "Nov 25, 2024" },
  { id: "RULE-004", name: "Suspicious Pattern", category: "AML", condition: "Multiple small transactions", action: "Generate AML alert", status: "active", lastModified: "Nov 20, 2024" },
  { id: "RULE-005", name: "Off-hours Trading", category: "Operational", condition: "Transaction outside 8AM-6PM", action: "Log for audit", status: "inactive", lastModified: "Nov 15, 2024" },
];

const systemRoles = [
  { id: "ROLE-001", name: "CBL Supervisor", users: 12, permissions: ["full_access", "intervention", "config_rules", "freeze_accounts"], level: "admin" },
  { id: "ROLE-002", name: "Compliance Officer", users: 8, permissions: ["view_reports", "review_alerts", "audit_trail"], level: "elevated" },
  { id: "ROLE-003", name: "FX Bureau Operator", users: 156, permissions: ["execute_trades", "view_rates", "generate_receipts"], level: "standard" },
  { id: "ROLE-004", name: "MNO Representative", users: 9, permissions: ["view_reports", "submit_rates", "compliance_data"], level: "standard" },
  { id: "ROLE-005", name: "Viewer", users: 24, permissions: ["view_dashboard", "view_reports"], level: "restricted" },
];

const integrations: Array<{
  id: string;
  name: string;
  type: string;
  endpoint: string;
  status: "active" | "warning" | "inactive";
  latency: string;
  lastCheck: string;
}> = [
  { id: "INT-001", name: "National Payment System", type: "Payment", endpoint: "nps.cbl.gov.lr", status: "active", latency: "45ms", lastCheck: "2 min ago" },
  { id: "INT-002", name: "NIR Registry", type: "Identity", endpoint: "api.nir.gov.lr", status: "active", latency: "120ms", lastCheck: "1 min ago" },
  { id: "INT-003", name: "MTN Mobile Money", type: "MNO", endpoint: "api.mtn.com.lr", status: "active", latency: "85ms", lastCheck: "3 min ago" },
  { id: "INT-004", name: "Orange Money", type: "MNO", endpoint: "api.orange.com.lr", status: "warning", latency: "350ms", lastCheck: "5 min ago" },
  { id: "INT-005", name: "Tax Authority", type: "Reporting", endpoint: "api.lra.gov.lr", status: "inactive", latency: "-", lastCheck: "Pending setup" },
];

const alertChannels = [
  { id: "CH-001", name: "AML/CFT Alerts", recipients: "Risk Team, Compliance", channels: ["email", "sms", "inapp"], priority: "critical" },
  { id: "CH-002", name: "Rate Deviation", recipients: "Trading Desk, Supervisors", channels: ["inapp", "email"], priority: "high" },
  { id: "CH-003", name: "Geolocation Flags", recipients: "Compliance Officers", channels: ["inapp"], priority: "medium" },
  { id: "CH-004", name: "System Health", recipients: "IT Operations", channels: ["email", "sms"], priority: "high" },
];

export default function Settings() {
  const { theme, setTheme } = useTheme();
  const [rateLimit, setRateLimit] = useState([2]);
  const [geoTolerance, setGeoTolerance] = useState([100]);
  const [pendingApproval, setPendingApproval] = useState(false);
  const [selectedIntegration, setSelectedIntegration] = useState<typeof integrations[0] | null>(null);
  const [integrationSheetOpen, setIntegrationSheetOpen] = useState(false);

  const handleIntegrationClick = (integration: typeof integrations[0]) => {
    setSelectedIntegration(integration);
    setIntegrationSheetOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Settings & Configuration</h1>
          <p className="text-sm text-muted-foreground">System rules, access control, integrations & preferences</p>
        </div>
        <Button variant="outline" className="border-border">
          <RefreshCw className="h-4 w-4 mr-2" />
          Sync All
        </Button>
      </div>

      {/* Main Tabs */}
      <Tabs defaultValue="rules" className="space-y-6">
        <TabsList className="bg-secondary/50 border border-border p-1">
          <TabsTrigger value="rules" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            <Zap className="h-4 w-4 mr-2" />
            Rules Engine
          </TabsTrigger>
          <TabsTrigger value="access" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            <Shield className="h-4 w-4 mr-2" />
            Access Control
          </TabsTrigger>
          <TabsTrigger value="alerts" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            <Bell className="h-4 w-4 mr-2" />
            Alert Config
          </TabsTrigger>
          <TabsTrigger value="integrations" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            <Globe className="h-4 w-4 mr-2" />
            Integrations
          </TabsTrigger>
          <TabsTrigger value="preferences" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            <Palette className="h-4 w-4 mr-2" />
            Preferences
          </TabsTrigger>
        </TabsList>

        {/* Rules Engine Tab */}
        <TabsContent value="rules" className="space-y-6">
          {/* Market Stabilization Limits */}
          <div className="grid grid-cols-2 gap-6">
            <div className="rounded-xl border border-border bg-card p-5">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-10 w-10 rounded-lg bg-warning/10 flex items-center justify-center">
                  <TrendingUp className="h-5 w-5 text-warning" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">Market Stabilization Limits</h3>
                  <p className="text-xs text-muted-foreground">Rate fluctuation controls (Maker-Checker required)</p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <Label className="text-muted-foreground">Max Rate Deviation from CBL Official</Label>
                    <span className="font-mono text-sm text-foreground">{rateLimit[0]}%</span>
                  </div>
                  <Slider
                    value={rateLimit}
                    onValueChange={setRateLimit}
                    max={5}
                    min={0.5}
                    step={0.5}
                    className="w-full"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-muted-foreground">Daily Volume Cap (USD)</Label>
                    <Input 
                      type="text" 
                      defaultValue="100,000"
                      className="mt-1 bg-secondary border-border font-mono"
                    />
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Per-Transaction Limit</Label>
                    <Input 
                      type="text" 
                      defaultValue="10,000"
                      className="mt-1 bg-secondary border-border font-mono"
                    />
                  </div>
                </div>

                {pendingApproval ? (
                  <div className="p-3 rounded-lg bg-warning/10 border border-warning/20">
                    <div className="flex items-center gap-2 mb-2">
                      <Clock className="h-4 w-4 text-warning" />
                      <span className="text-sm font-medium text-foreground">Pending Maker-Checker Approval</span>
                    </div>
                    <p className="text-xs text-muted-foreground">Changes require second authorization from CBL Supervisor</p>
                    <div className="flex gap-2 mt-3">
                      <Button size="sm" variant="outline" className="flex-1 border-border" onClick={() => setPendingApproval(false)}>
                        Cancel
                      </Button>
                      <Button size="sm" className="flex-1 bg-success text-success-foreground">
                        <CheckCircle2 className="h-3 w-3 mr-1" />
                        Approve
                      </Button>
                    </div>
                  </div>
                ) : (
                  <Button className="w-full" onClick={() => setPendingApproval(true)}>
                    <Lock className="h-4 w-4 mr-2" />
                    Submit for Approval
                  </Button>
                )}
              </div>
            </div>

            {/* Maker-Checker Config */}
            <div className="rounded-xl border border-border bg-card p-5">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Users className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">Maker-Checker Configuration</h3>
                  <p className="text-xs text-muted-foreground">Actions requiring dual authorization</p>
                </div>
              </div>

              <div className="space-y-3">
                {[
                  { action: "Stabilization Rate Changes", enabled: true },
                  { action: "Rate Fluctuation Limit Updates", enabled: true },
                  { action: "Account Freeze/Unfreeze", enabled: true },
                  { action: "Role Permission Changes", enabled: true },
                  { action: "New Bureau Activation", enabled: true },
                  { action: "AML Rule Modifications", enabled: false },
                  { action: "Integration Endpoint Changes", enabled: false },
                ].map((item) => (
                  <div key={item.action} className="flex items-center justify-between p-2 rounded-lg hover:bg-secondary/50">
                    <span className="text-sm text-foreground">{item.action}</span>
                    <Switch defaultChecked={item.enabled} />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Compliance Rules Table */}
          <div className="rounded-xl border border-border bg-card">
            <div className="p-4 border-b border-border">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-foreground">Compliance Rules Engine</h3>
                  <p className="text-xs text-muted-foreground">Configure automated compliance checks and interventions</p>
                </div>
                <Button size="sm" className="bg-primary text-primary-foreground">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Rule
                </Button>
              </div>
            </div>
            <Table>
              <TableHeader>
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="text-muted-foreground">Rule ID</TableHead>
                  <TableHead className="text-muted-foreground">Name</TableHead>
                  <TableHead className="text-muted-foreground">Category</TableHead>
                  <TableHead className="text-muted-foreground">Condition</TableHead>
                  <TableHead className="text-muted-foreground">Action</TableHead>
                  <TableHead className="text-muted-foreground">Status</TableHead>
                  <TableHead className="text-muted-foreground"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {complianceRules.map((rule) => (
                  <TableRow key={rule.id} className="border-border">
                    <TableCell className="font-mono text-xs text-foreground">{rule.id}</TableCell>
                    <TableCell className="font-medium text-foreground">{rule.name}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={
                        rule.category === "AML" ? "bg-destructive/10 text-destructive border-destructive/20" :
                        rule.category === "Rate" ? "bg-warning/10 text-warning border-warning/20" :
                        rule.category === "Security" ? "bg-primary/10 text-primary border-primary/20" :
                        "bg-muted text-muted-foreground border-border"
                      }>
                        {rule.category}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground max-w-48 truncate">{rule.condition}</TableCell>
                    <TableCell className="text-sm text-foreground">{rule.action}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={
                        rule.status === "active" ? "bg-success/10 text-success border-success/20" : "bg-muted text-muted-foreground border-border"
                      }>
                        {rule.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-7 w-7 p-0">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="bg-popover border-border">
                          <DropdownMenuItem className="cursor-pointer">
                            <Edit className="h-4 w-4 mr-2" />
                            Edit Rule
                          </DropdownMenuItem>
                          <DropdownMenuItem className="cursor-pointer">
                            {rule.status === "active" ? <EyeOff className="h-4 w-4 mr-2" /> : <Eye className="h-4 w-4 mr-2" />}
                            {rule.status === "active" ? "Deactivate" : "Activate"}
                          </DropdownMenuItem>
                          <DropdownMenuItem className="cursor-pointer text-destructive">
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete Rule
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        {/* Access Control Tab */}
        <TabsContent value="access" className="space-y-6">
          {/* Roles Table */}
          <div className="rounded-xl border border-border bg-card">
            <div className="p-4 border-b border-border">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-foreground">Role-Based Access Control</h3>
                  <p className="text-xs text-muted-foreground">Define permissions for CBL supervisors, FX bureau operators, and MNOs</p>
                </div>
                <Button size="sm" className="bg-primary text-primary-foreground">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Role
                </Button>
              </div>
            </div>
            <Table>
              <TableHeader>
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="text-muted-foreground">Role</TableHead>
                  <TableHead className="text-muted-foreground">Access Level</TableHead>
                  <TableHead className="text-muted-foreground">Users</TableHead>
                  <TableHead className="text-muted-foreground">Key Permissions</TableHead>
                  <TableHead className="text-muted-foreground"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {systemRoles.map((role) => (
                  <TableRow key={role.id} className="border-border">
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className={`h-8 w-8 rounded-lg flex items-center justify-center ${
                          role.level === "admin" ? "bg-destructive/10" :
                          role.level === "elevated" ? "bg-warning/10" : "bg-primary/10"
                        }`}>
                          {role.level === "admin" ? <Shield className="h-4 w-4 text-destructive" /> :
                           role.level === "elevated" ? <Key className="h-4 w-4 text-warning" /> :
                           <Users className="h-4 w-4 text-primary" />}
                        </div>
                        <span className="font-medium text-foreground">{role.name}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={
                        role.level === "admin" ? "bg-destructive/10 text-destructive border-destructive/20" :
                        role.level === "elevated" ? "bg-warning/10 text-warning border-warning/20" :
                        role.level === "restricted" ? "bg-muted text-muted-foreground border-border" :
                        "bg-primary/10 text-primary border-primary/20"
                      }>
                        {role.level}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono text-foreground">{role.users}</TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1 max-w-80">
                        {role.permissions.slice(0, 3).map((perm) => (
                          <Badge key={perm} variant="outline" className="bg-secondary text-muted-foreground border-border text-xs">
                            {perm.replace('_', ' ')}
                          </Badge>
                        ))}
                        {role.permissions.length > 3 && (
                          <Badge variant="outline" className="bg-muted text-muted-foreground border-border text-xs">
                            +{role.permissions.length - 3}
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Button variant="ghost" size="sm" className="h-7 px-2">
                        <Edit className="h-3 w-3 mr-1" />
                        Edit
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Entity Onboarding Status Check */}
          <div className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-10 w-10 rounded-lg bg-chart-4/10 flex items-center justify-center">
                <Fingerprint className="h-5 w-5 text-chart-4" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground">Entity Verification Lookup</h3>
                <p className="text-xs text-muted-foreground">Quick check KYC/KYB status via NIR integration</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                  placeholder="Search by bureau name, ID, or director name..." 
                  className="pl-10 bg-secondary border-border"
                />
              </div>
              <Select defaultValue="all">
                <SelectTrigger className="w-40 bg-secondary border-border">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Entities</SelectItem>
                  <SelectItem value="bureaus">FX Bureaus</SelectItem>
                  <SelectItem value="mnos">MNOs</SelectItem>
                </SelectContent>
              </Select>
              <Button className="bg-primary text-primary-foreground">
                <Search className="h-4 w-4 mr-2" />
                Lookup
              </Button>
            </div>

            {/* Sample Result */}
            <div className="mt-4 p-4 rounded-lg bg-secondary/50 border border-border">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <Building2 className="h-5 w-5 text-primary" />
                  <div>
                    <p className="font-medium text-foreground">Metro FX Bureau</p>
                    <p className="text-xs text-muted-foreground font-mono">BUR-2024-001234</p>
                  </div>
                </div>
                <Badge variant="outline" className="bg-success/10 text-success border-success/20">
                  <CheckCircle2 className="h-3 w-3 mr-1" />
                  Fully Verified
                </Badge>
              </div>
              <div className="grid grid-cols-4 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">License Status</p>
                  <p className="text-success font-medium">Valid (Exp: Dec 2025)</p>
                </div>
                <div>
                  <p className="text-muted-foreground">NIR Validation</p>
                  <p className="text-success font-medium">3/3 Directors Verified</p>
                </div>
                <div>
                  <p className="text-muted-foreground">AML Check</p>
                  <p className="text-success font-medium">Cleared</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Hub Status</p>
                  <p className="text-primary font-medium">Active & Synced</p>
                </div>
              </div>
            </div>
          </div>

          {/* Transaction Limits by Role */}
          <div className="grid grid-cols-3 gap-4">
            {[
              { role: "CBL Supervisor", daily: "Unlimited", perTx: "Unlimited", color: "destructive" },
              { role: "FX Bureau Operator", daily: "$100,000", perTx: "$10,000", color: "primary" },
              { role: "MNO Representative", daily: "$50,000", perTx: "$5,000", color: "success" },
            ].map((limit) => (
              <div key={limit.role} className="rounded-xl border border-border bg-card p-4">
                <h4 className="font-medium text-foreground mb-3">{limit.role}</h4>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Daily Limit</span>
                    <span className="font-mono text-foreground">{limit.daily}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Per Transaction</span>
                    <span className="font-mono text-foreground">{limit.perTx}</span>
                  </div>
                </div>
                <Button variant="outline" size="sm" className="mt-3 w-full border-border">
                  <Edit className="h-3 w-3 mr-1" />
                  Modify Limits
                </Button>
              </div>
            ))}
          </div>
        </TabsContent>

        {/* Alert Configuration Tab */}
        <TabsContent value="alerts" className="space-y-6">
          <div className="rounded-xl border border-border bg-card">
            <div className="p-4 border-b border-border">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-foreground">Alert Routing Configuration</h3>
                  <p className="text-xs text-muted-foreground">Configure notification channels for automated alerts</p>
                </div>
                <Button size="sm" className="bg-primary text-primary-foreground">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Channel
                </Button>
              </div>
            </div>
            <Table>
              <TableHeader>
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="text-muted-foreground">Alert Type</TableHead>
                  <TableHead className="text-muted-foreground">Recipients</TableHead>
                  <TableHead className="text-muted-foreground">Channels</TableHead>
                  <TableHead className="text-muted-foreground">Priority</TableHead>
                  <TableHead className="text-muted-foreground"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {alertChannels.map((channel) => (
                  <TableRow key={channel.id} className="border-border">
                    <TableCell className="font-medium text-foreground">{channel.name}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{channel.recipients}</TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        {channel.channels.map((ch) => (
                          <Badge key={ch} variant="outline" className="bg-secondary text-foreground border-border">
                            {ch === "email" && <Mail className="h-3 w-3 mr-1" />}
                            {ch === "sms" && <MessageSquare className="h-3 w-3 mr-1" />}
                            {ch === "inapp" && <Bell className="h-3 w-3 mr-1" />}
                            {ch}
                          </Badge>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={
                        channel.priority === "critical" ? "bg-destructive/10 text-destructive border-destructive/20" :
                        channel.priority === "high" ? "bg-warning/10 text-warning border-warning/20" :
                        "bg-muted text-muted-foreground border-border"
                      }>
                        {channel.priority}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Button variant="ghost" size="sm" className="h-7 px-2">
                        <Edit className="h-3 w-3" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Alert Types Configuration */}
          <div className="grid grid-cols-2 gap-6">
            <div className="rounded-xl border border-border bg-card p-5">
              <h3 className="font-semibold text-foreground mb-4">AML/CFT Alert Triggers</h3>
              <div className="space-y-3">
                {[
                  { name: "Sanctions List Match", enabled: true },
                  { name: "PEP Detection", enabled: true },
                  { name: "Structuring Pattern", enabled: true },
                  { name: "High-Risk Country", enabled: true },
                  { name: "Unusual Transaction Time", enabled: false },
                  { name: "Rapid Transaction Velocity", enabled: true },
                ].map((trigger) => (
                  <div key={trigger.name} className="flex items-center justify-between p-2 rounded-lg hover:bg-secondary/50">
                    <span className="text-sm text-foreground">{trigger.name}</span>
                    <Switch defaultChecked={trigger.enabled} />
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-border bg-card p-5">
              <h3 className="font-semibold text-foreground mb-4">Intervention Actions</h3>
              <div className="space-y-3">
                {[
                  { action: "Auto-freeze on critical AML alert", enabled: true },
                  { action: "Block transaction on rate deviation", enabled: true },
                  { action: "Require photo verification on geo flag", enabled: true },
                  { action: "Suspend user after 3 failed logins", enabled: true },
                  { action: "Auto-escalate unresolved alerts (24h)", enabled: false },
                ].map((item) => (
                  <div key={item.action} className="flex items-center justify-between p-2 rounded-lg hover:bg-secondary/50">
                    <span className="text-sm text-foreground">{item.action}</span>
                    <Switch defaultChecked={item.enabled} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </TabsContent>

        {/* Integrations Tab */}
        <TabsContent value="integrations" className="space-y-6">
          {/* Integration Health Dashboard */}
          <div className="rounded-xl border border-border bg-card">
            <div className="p-4 border-b border-border">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-foreground">Integration Health Dashboard</h3>
                  <p className="text-xs text-muted-foreground">Live connectivity status for critical external systems</p>
                </div>
                <Button variant="outline" size="sm" className="border-border">
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Refresh All
                </Button>
              </div>
            </div>
            <Table>
              <TableHeader>
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="text-muted-foreground">System</TableHead>
                  <TableHead className="text-muted-foreground">Type</TableHead>
                  <TableHead className="text-muted-foreground">Endpoint</TableHead>
                  <TableHead className="text-muted-foreground">Status</TableHead>
                  <TableHead className="text-muted-foreground">Latency</TableHead>
                  <TableHead className="text-muted-foreground">Last Check</TableHead>
                  <TableHead className="text-muted-foreground"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {integrations.map((int) => (
                  <TableRow 
                    key={int.id} 
                    className="border-border cursor-pointer hover:bg-secondary/50"
                    onClick={() => handleIntegrationClick(int)}
                  >
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className={`h-8 w-8 rounded-lg flex items-center justify-center ${
                          int.type === "Payment" ? "bg-success/10" :
                          int.type === "Identity" ? "bg-chart-4/10" :
                          int.type === "MNO" ? "bg-primary/10" : "bg-muted"
                        }`}>
                          {int.type === "Payment" ? <DollarSign className="h-4 w-4 text-success" /> :
                           int.type === "Identity" ? <Fingerprint className="h-4 w-4 text-chart-4" /> :
                           int.type === "MNO" ? <Smartphone className="h-4 w-4 text-primary" /> :
                           <Database className="h-4 w-4 text-muted-foreground" />}
                        </div>
                        <span className="font-medium text-foreground">{int.name}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="bg-secondary text-muted-foreground border-border">
                        {int.type}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">{int.endpoint}</TableCell>
                    <TableCell>
                      {int.status === "active" ? (
                        <Badge variant="outline" className="bg-success/10 text-success border-success/20">
                          <span className="h-2 w-2 rounded-full bg-success mr-1.5 animate-pulse" />
                          Active
                        </Badge>
                      ) : int.status === "warning" ? (
                        <Badge variant="outline" className="bg-warning/10 text-warning border-warning/20">
                          <AlertTriangle className="h-3 w-3 mr-1" />
                          Latency
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="bg-muted text-muted-foreground border-border">
                          <WifiOff className="h-3 w-3 mr-1" />
                          Inactive
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className={`font-mono text-sm ${
                      int.latency !== "-" && parseInt(int.latency) > 200 ? "text-warning" : "text-foreground"
                    }`}>
                      {int.latency}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">{int.lastCheck}</TableCell>
                    <TableCell>
                      <Button variant="ghost" size="sm" className="h-7 px-2" onClick={(e) => e.stopPropagation()}>
                        <SettingsIcon className="h-3 w-3" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Geolocation Configuration */}
          <div className="grid grid-cols-2 gap-6">
            <div className="rounded-xl border border-border bg-card p-5">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <MapPin className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">Geolocation Settings</h3>
                  <p className="text-xs text-muted-foreground">GPS tracking configuration for fraud prevention</p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <Label className="text-muted-foreground">Proximity Tolerance (meters)</Label>
                    <span className="font-mono text-sm text-foreground">{geoTolerance[0]}m</span>
                  </div>
                  <Slider
                    value={geoTolerance}
                    onValueChange={setGeoTolerance}
                    max={500}
                    min={10}
                    step={10}
                    className="w-full"
                  />
                </div>

                <div className="space-y-3 pt-4 border-t border-border">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-foreground">Enable GPS tracking</span>
                    <Switch defaultChecked />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-foreground">Require location for all transactions</span>
                    <Switch defaultChecked />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-foreground">Auto-flag unknown locations</span>
                    <Switch defaultChecked />
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-card p-5">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-10 w-10 rounded-lg bg-chart-3/10 flex items-center justify-center">
                  <Database className="h-5 w-5 text-chart-3" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">Data Export Settings</h3>
                  <p className="text-xs text-muted-foreground">Configure export parameters for policy analysis</p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <Label className="text-muted-foreground">Default Export Format</Label>
                  <Select defaultValue="csv">
                    <SelectTrigger className="mt-1 bg-secondary border-border">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="csv">CSV</SelectItem>
                      <SelectItem value="excel">Excel (.xlsx)</SelectItem>
                      <SelectItem value="json">JSON</SelectItem>
                      <SelectItem value="pdf">PDF Report</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-muted-foreground">Data Retention Period</Label>
                  <Select defaultValue="7years">
                    <SelectTrigger className="mt-1 bg-secondary border-border">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1year">1 Year</SelectItem>
                      <SelectItem value="3years">3 Years</SelectItem>
                      <SelectItem value="5years">5 Years</SelectItem>
                      <SelectItem value="7years">7 Years (Regulatory)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <span className="text-sm text-foreground">Include audit metadata</span>
                  <Switch defaultChecked />
                </div>
              </div>
            </div>
          </div>

          {/* System Health Section */}
          <div className="rounded-xl border border-border bg-card p-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Server className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">System Health Monitor</h3>
                  <p className="text-xs text-muted-foreground">Infrastructure nodes, services status, and disaster recovery</p>
                </div>
              </div>
            </div>
            <SystemHealthMonitor />
          </div>
        </TabsContent>

        {/* Preferences Tab */}
        <TabsContent value="preferences" className="space-y-6">
          <div className="grid grid-cols-2 gap-6">
            {/* Theme Settings */}
            <div className="rounded-xl border border-border bg-card p-5">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-10 w-10 rounded-lg bg-chart-4/10 flex items-center justify-center">
                  <Palette className="h-5 w-5 text-chart-4" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">Theme & Display</h3>
                  <p className="text-xs text-muted-foreground">Customize interface appearance</p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <Label className="text-muted-foreground mb-3 block">Color Theme</Label>
                  <RadioGroup value={theme} onValueChange={setTheme} className="grid grid-cols-3 gap-3">
                    <div>
                      <RadioGroupItem value="dark" id="dark" className="peer sr-only" />
                      <Label
                        htmlFor="dark"
                        className="flex flex-col items-center justify-between rounded-lg border-2 border-border bg-secondary p-4 hover:bg-secondary/80 peer-data-[state=checked]:border-primary cursor-pointer"
                      >
                        <Moon className="h-6 w-6 mb-2 text-foreground" />
                        <span className="text-sm text-foreground">Dark</span>
                      </Label>
                    </div>
                    <div>
                      <RadioGroupItem value="light" id="light" className="peer sr-only" />
                      <Label
                        htmlFor="light"
                        className="flex flex-col items-center justify-between rounded-lg border-2 border-border bg-secondary p-4 hover:bg-secondary/80 peer-data-[state=checked]:border-primary cursor-pointer"
                      >
                        <Sun className="h-6 w-6 mb-2 text-foreground" />
                        <span className="text-sm text-foreground">Light</span>
                      </Label>
                    </div>
                    <div>
                      <RadioGroupItem value="system" id="system" className="peer sr-only" />
                      <Label
                        htmlFor="system"
                        className="flex flex-col items-center justify-between rounded-lg border-2 border-border bg-secondary p-4 hover:bg-secondary/80 peer-data-[state=checked]:border-primary cursor-pointer"
                      >
                        <Monitor className="h-6 w-6 mb-2 text-foreground" />
                        <span className="text-sm text-foreground">System</span>
                      </Label>
                    </div>
                  </RadioGroup>
                </div>

                <div className="pt-4 border-t border-border space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-foreground">Compact mode</span>
                    <Switch />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-foreground">Show animations</span>
                    <Switch defaultChecked />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-foreground">High contrast</span>
                    <Switch />
                  </div>
                </div>
              </div>
            </div>

            {/* Notification Preferences */}
            <div className="rounded-xl border border-border bg-card p-5">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-10 w-10 rounded-lg bg-warning/10 flex items-center justify-center">
                  <Bell className="h-5 w-5 text-warning" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">Notification Preferences</h3>
                  <p className="text-xs text-muted-foreground">Manage your notification settings</p>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="text-sm font-medium text-muted-foreground">Email Notifications</h4>
                {[
                  { name: "Critical compliance alerts", enabled: true },
                  { name: "Daily summary report", enabled: true },
                  { name: "Rate change notifications", enabled: false },
                  { name: "System maintenance updates", enabled: true },
                ].map((pref) => (
                  <div key={pref.name} className="flex items-center justify-between p-2 rounded-lg hover:bg-secondary/50">
                    <span className="text-sm text-foreground">{pref.name}</span>
                    <Switch defaultChecked={pref.enabled} />
                  </div>
                ))}

                <h4 className="text-sm font-medium text-muted-foreground pt-4">In-App Notifications</h4>
                {[
                  { name: "Transaction confirmations", enabled: true },
                  { name: "New bureau onboarding", enabled: true },
                  { name: "Hub sync status", enabled: false },
                ].map((pref) => (
                  <div key={pref.name} className="flex items-center justify-between p-2 rounded-lg hover:bg-secondary/50">
                    <span className="text-sm text-foreground">{pref.name}</span>
                    <Switch defaultChecked={pref.enabled} />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* User Profile */}
          <div className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
                <span className="text-xl font-bold text-primary">AD</span>
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-foreground">Admin User</h3>
                <p className="text-sm text-muted-foreground">CBL Supervisor</p>
                <p className="text-xs text-muted-foreground">admin@cbl.gov.lr</p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" className="border-border">
                  <Edit className="h-4 w-4 mr-2" />
                  Edit Profile
                </Button>
                <Button variant="outline" className="border-border">
                  <Key className="h-4 w-4 mr-2" />
                  Change Password
                </Button>
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>

      {/* Integration Health Sheet */}
      <IntegrationHealthSheet
        integration={selectedIntegration}
        open={integrationSheetOpen}
        onOpenChange={setIntegrationSheetOpen}
      />
    </div>
  );
}
