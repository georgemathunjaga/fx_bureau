import { Shield, Eye, Edit, Ban, DollarSign, FileText, Settings, LucideIcon } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { EntityType } from "./EntityTypeSelection";
import { fetchRules, ComplianceRule } from "@/components/settings/RulesEngineConfig";

export interface Permission {
  id: string;
  label: string;
  description: string;
  icon: LucideIcon;
  enabled: boolean;
  category: "transaction" | "compliance" | "reporting";
}

interface RoleAssignmentProps {
  entityType: EntityType;
  permissions: Permission[];
  transactionLimits: {
    dailyLimit: string;
    singleTransactionLimit: string;
    monthlyVolume: string;
  };
  onPermissionsChange: (permissions: Permission[]) => void;
  onLimitsChange: (limits: { dailyLimit: string; singleTransactionLimit: string; monthlyVolume: string }) => void;
}

export function RoleAssignment({
  entityType,
  permissions,
  transactionLimits,
  onPermissionsChange,
  onLimitsChange,
}: RoleAssignmentProps) {
  const {
    data: complianceRulesData,
    isLoading: rulesLoading,
    isError: rulesError,
  } = useQuery<ComplianceRule[], Error>({
    queryKey: ["compliance-rules"],
    queryFn: fetchRules,
  });

  const activeComplianceRules = (complianceRulesData ?? []).filter(
    (rule) => rule.is_active,
  );

  const togglePermission = (id: string) => {
    onPermissionsChange(
      permissions.map((p) =>
        p.id === id ? { ...p, enabled: !p.enabled } : p
      )
    );
  };

  const transactionPermissions = permissions.filter((p) => p.category === "transaction");
  const compliancePermissions = permissions.filter((p) => p.category === "compliance");
  const reportingPermissions = permissions.filter((p) => p.category === "reporting");

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-xl font-semibold text-foreground">Role & Permissions Assignment</h2>
        <p className="text-sm text-muted-foreground">
          Configure the access permissions and transaction limits for this{" "}
          {entityType === "fx_bureau" ? "FX Bureau" : "MNO"} based on CBL regulations.
        </p>
      </div>

      {/* Role Badge */}
      <Card className="p-4 border-primary/30 bg-primary/10">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-primary/20 flex items-center justify-center">
            <Shield className="h-5 w-5 text-primary" />
          </div>
          <div>
            <p className="font-medium text-foreground">
              {entityType === "fx_bureau" ? "FX Bureau Operator" : "MNO Representative"}
            </p>
            <p className="text-sm text-muted-foreground">
              Role assigned based on entity type and CBL license category
            </p>
          </div>
        </div>
      </Card>

      {/* Transaction Limits */}
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
          <DollarSign className="h-4 w-4 text-primary" />
          Transaction Limits (USD)
        </h3>
        <div className="grid gap-4 md:grid-cols-3">
          <div className="space-y-2">
            <Label>Daily Limit</Label>
            <Input
              type="number"
              value={transactionLimits.dailyLimit}
              onChange={(e) =>
                onLimitsChange({ ...transactionLimits, dailyLimit: e.target.value })
              }
              placeholder="e.g., 50000"
            />
          </div>
          <div className="space-y-2">
            <Label>Single Transaction Limit</Label>
            <Input
              type="number"
              value={transactionLimits.singleTransactionLimit}
              onChange={(e) =>
                onLimitsChange({
                  ...transactionLimits,
                  singleTransactionLimit: e.target.value,
                })
              }
              placeholder="e.g., 10000"
            />
          </div>
          <div className="space-y-2">
            <Label>Monthly Volume Cap</Label>
            <Input
              type="number"
              value={transactionLimits.monthlyVolume}
              onChange={(e) =>
                onLimitsChange({ ...transactionLimits, monthlyVolume: e.target.value })
              }
              placeholder="e.g., 500000"
            />
          </div>
        </div>
      </div>

      {/* Permission Groups */}
      <div className="space-y-6">
        {/* Transaction Permissions */}
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
            <Edit className="h-4 w-4 text-chart-1" />
            Transaction Permissions
          </h3>
          <div className="space-y-2">
            {transactionPermissions.map((permission) => (
              <Card
                key={permission.id}
                className={cn(
                  "p-3 border transition-all",
                  permission.enabled ? "border-success/30 bg-success/5" : "border-border bg-card"
                )}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        "h-8 w-8 rounded flex items-center justify-center",
                        permission.enabled ? "bg-success/20 text-success" : "bg-secondary text-muted-foreground"
                      )}
                    >
                      <permission.icon className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">{permission.label}</p>
                      <p className="text-xs text-muted-foreground">{permission.description}</p>
                    </div>
                  </div>
                  <Switch
                    checked={permission.enabled}
                    onCheckedChange={() => togglePermission(permission.id)}
                  />
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Compliance Permissions */}
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
            <Shield className="h-4 w-4 text-warning" />
            Compliance Access
          </h3>
          <div className="space-y-2">
            {compliancePermissions.map((permission) => (
              <Card
                key={permission.id}
                className={cn(
                  "p-3 border transition-all",
                  permission.enabled ? "border-success/30 bg-success/5" : "border-border bg-card"
                )}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        "h-8 w-8 rounded flex items-center justify-center",
                        permission.enabled ? "bg-success/20 text-success" : "bg-secondary text-muted-foreground"
                      )}
                    >
                      <permission.icon className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">{permission.label}</p>
                      <p className="text-xs text-muted-foreground">{permission.description}</p>
                    </div>
                  </div>
                  <Switch
                    checked={permission.enabled}
                    onCheckedChange={() => togglePermission(permission.id)}
                  />
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Reporting Permissions */}
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
            <FileText className="h-4 w-4 text-chart-4" />
            Reporting Access
          </h3>
          <div className="space-y-2">
            {reportingPermissions.map((permission) => (
              <Card
                key={permission.id}
                className={cn(
                  "p-3 border transition-all",
                  permission.enabled ? "border-success/30 bg-success/5" : "border-border bg-card"
                )}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        "h-8 w-8 rounded flex items-center justify-center",
                        permission.enabled ? "bg-success/20 text-success" : "bg-secondary text-muted-foreground"
                      )}
                    >
                      <permission.icon className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">{permission.label}</p>
                      <p className="text-xs text-muted-foreground">{permission.description}</p>
                    </div>
                  </div>
                  <Switch
                    checked={permission.enabled}
                    onCheckedChange={() => togglePermission(permission.id)}
                  />
                </div>
              </Card>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
            <Settings className="h-4 w-4 text-primary" />
            Compliance Rules Applied
          </h3>
          <div className="space-y-2">
            {rulesLoading ? (
              <p className="text-xs text-muted-foreground">Loading compliance rules...</p>
            ) : rulesError ? (
              <p className="text-xs text-destructive">Unable to load compliance rules.</p>
            ) : activeComplianceRules.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                No active compliance rules configured yet. Rules defined under Settings 
                
                
                Rules Engine will appear here.
              </p>
            ) : (
              <div className="space-y-2">
                {activeComplianceRules.map((rule) => (
                  <Card
                    key={rule.rule_id}
                    className="p-3 border-dashed border-border bg-card/80"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <p className="text-sm font-medium text-foreground">
                          {rule.name}
                        </p>
                        <p className="text-[11px] text-muted-foreground font-mono">
                          {rule.trigger_condition}
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <Badge
                          variant="outline"
                          className={
                            rule.severity === "Critical"
                              ? "bg-destructive/10 text-destructive border-destructive/30 text-[10px]"
                              : rule.severity === "High"
                              ? "bg-warning/10 text-warning border-warning/30 text-[10px]"
                              : "bg-success/10 text-success border-success/30 text-[10px]"
                          }
                        >
                          {rule.severity}
                        </Badge>
                        <Badge
                          variant="outline"
                          className="bg-secondary text-muted-foreground border-border text-[10px]"
                        >
                          {rule.target_entity === "FXBureau"
                            ? "FX Bureau"
                            : rule.target_entity === "MNO"
                            ? "MNO"
                            : "Individual User"}
                        </Badge>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
