import { Shield, Eye, Edit, Ban, DollarSign, FileText, Settings, LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { EntityType } from "./EntityTypeSelection";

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
      </div>
    </div>
  );
}
