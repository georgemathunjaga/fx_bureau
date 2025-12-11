import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import {
  AlertTriangle,
  Edit,
  Lock,
  MoreVertical,
  Plus,
  Shield,
  Trash2,
} from "lucide-react";

export type ActionType = "FreezeAccount" | "GenerateAlert" | "BlockTransaction";

export type TargetEntity = "FXBureau" | "IndividualUser" | "MNO";

export type SeverityLevel = "Critical" | "High" | "Medium";

type ConditionField =
  | "transaction_amount"
  | "daily_volume"
  | "tx_count_24h"
  | "avg_amount";

type ConditionOperator = ">" | ">=" | "<" | "<=" | "==" | "!=";

type ConditionTimeFrame = "24h" | "7d" | "30d" | "none";

export interface ComplianceRule {
  rule_id: string;
  name: string;
  description: string;
  trigger_condition: string;
  action_type: ActionType;
  target_entity: TargetEntity;
  severity: SeverityLevel;
  is_active: boolean;
}

interface ComplianceRuleFormValues {
  name: string;
  description: string;
  trigger_condition: string;
  action_type: ActionType;
  target_entity: TargetEntity;
  severity: SeverityLevel;
  is_active: boolean;
}

const defaultFormValues: ComplianceRuleFormValues = {
  name: "",
  description: "",
  trigger_condition: "",
  action_type: "GenerateAlert",
  target_entity: "FXBureau",
  severity: "Medium",
  is_active: true,
};

const actionTypeOptions: { value: ActionType; label: string }[] = [
  { value: "FreezeAccount", label: "Freeze Account" },
  { value: "GenerateAlert", label: "Generate Alert" },
  { value: "BlockTransaction", label: "Block Transaction" },
];

const targetEntityOptions: { value: TargetEntity; label: string }[] = [
  { value: "FXBureau", label: "FX Bureau" },
  { value: "IndividualUser", label: "Individual User" },
  { value: "MNO", label: "MNO" },
];

const severityOptions: { value: SeverityLevel; label: string }[] = [
  { value: "Critical", label: "Critical" },
  { value: "High", label: "High" },
  { value: "Medium", label: "Medium" },
];

const conditionFieldOptions: { value: ConditionField; label: string }[] = [
  { value: "transaction_amount", label: "Transaction amount" },
  { value: "daily_volume", label: "Daily volume" },
  { value: "tx_count_24h", label: "Tx count (24h)" },
  { value: "avg_amount", label: "Average amount" },
];

const conditionOperatorOptions: { value: ConditionOperator; label: string }[] = [
  { value: ">", label: ">" },
  { value: ">=", label: ">=" },
  { value: "<", label: "<" },
  { value: "<=", label: "<=" },
  { value: "==", label: "Equals" },
  { value: "!=", label: "Not equal" },
];

const conditionTimeFrameOptions: {
  value: ConditionTimeFrame;
  label: string;
}[] = [
  { value: "24h", label: "Last 24 hours" },
  { value: "7d", label: "Last 7 days" },
  { value: "30d", label: "Last 30 days" },
  { value: "none", label: "Any time" },
];

const conditionTemplateOptions: {
  id: string;
  label: string;
  expression: string;
}[] = [
  {
    id: "daily_volume_7d",
    label: "Daily volume > 50,000 (7 days)",
    expression: "daily_volume > 50000 AND time_frame = '7d'",
  },
  {
    id: "tx_amount_24h",
    label: "Transaction amount > 10,000 (24h)",
    expression: "transaction_amount > 10000 AND time_frame = '24h'",
  },
  {
    id: "bureau_daily_cap",
    label: "FX Bureau daily volume > 50,000",
    expression: "daily_volume > 50000 AND entity_type = 'FXBureau'",
  },
  {
    id: "structuring_pattern",
    label: "Structuring pattern (many small tx)",
    expression:
      "tx_count_24h > 10 AND avg_amount < 500 AND entity_type = 'IndividualUser'",
  },
];

let inMemoryRules: ComplianceRule[] = [
  {
    rule_id: "rule-001",
    name: "Daily Transaction Volume Limit",
    description:
      "Prevents single users from exceeding USD $10,000 equivalent per 24 hours.",
    trigger_condition: "transaction_amount > 10000 AND time_frame = '24h'",
    action_type: "BlockTransaction",
    target_entity: "IndividualUser",
    severity: "High",
    is_active: true,
  },
  {
    rule_id: "rule-002",
    name: "FX Bureau Daily Cap",
    description: "Enforces bureau-level daily trading cap of USD $50,000.",
    trigger_condition: "daily_volume > 50000 AND entity_type = 'FXBureau'",
    action_type: "GenerateAlert",
    target_entity: "FXBureau",
    severity: "Medium",
    is_active: true,
  },
  {
    rule_id: "rule-003",
    name: "Suspicious Pattern Detection",
    description:
      "Flags multiple small transactions that may indicate structuring.",
    trigger_condition:
      "tx_count_24h > 10 AND avg_amount < 500 AND entity_type = 'IndividualUser'",
    action_type: "FreezeAccount",
    target_entity: "IndividualUser",
    severity: "Critical",
    is_active: true,
  },
];

function delay(ms = 400) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function fetchRules(): Promise<ComplianceRule[]> {
  await delay();
  return [...inMemoryRules];
}

export async function createRule(
  values: ComplianceRuleFormValues,
): Promise<ComplianceRule> {
  await delay();
  const rule_id =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `rule-${Date.now()}`;

  const newRule: ComplianceRule = {
    rule_id,
    ...values,
  };

  inMemoryRules = [newRule, ...inMemoryRules];

  return newRule;
}

export async function updateRule(
  rule_id: string,
  updates: Partial<ComplianceRuleFormValues>,
): Promise<ComplianceRule> {
  await delay();

  let updatedRule: ComplianceRule | null = null;

  inMemoryRules = inMemoryRules.map((rule) => {
    if (rule.rule_id === rule_id) {
      updatedRule = {
        ...rule,
        ...updates,
      };
      return updatedRule;
    }
    return rule;
  });

  if (!updatedRule) {
    throw new Error("Rule not found");
  }

  return updatedRule;
}

export async function deleteRule(rule_id: string): Promise<void> {
  await delay();
  inMemoryRules = inMemoryRules.filter((rule) => rule.rule_id !== rule_id);
}

export function RulesEngineConfig() {
  const { user } = useAuth();
  const isSupervisor = user?.role === "cbl_supervisor";

  const queryClient = useQueryClient();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [formValues, setFormValues] = useState<ComplianceRuleFormValues>(
    defaultFormValues,
  );
  const [editingRule, setEditingRule] = useState<ComplianceRule | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [ruleToDelete, setRuleToDelete] = useState<ComplianceRule | null>(null);

  const [conditionField, setConditionField] =
    useState<ConditionField>("transaction_amount");
  const [conditionOperator, setConditionOperator] =
    useState<ConditionOperator>(">");
  const [conditionValue, setConditionValue] = useState<string>("");
  const [conditionTimeFrame, setConditionTimeFrame] =
    useState<ConditionTimeFrame>("24h");

  const updateConditionFromBuilder = (
    field: ConditionField,
    operator: ConditionOperator,
    value: string,
    timeFrame: ConditionTimeFrame,
  ) => {
    const trimmed = value.trim();
    if (!trimmed) {
      setFormValues((prev) => ({ ...prev, trigger_condition: "" }));
      return;
    }

    let expr = `${field} ${operator} ${trimmed}`;
    if (timeFrame !== "none") {
      expr += ` AND time_frame = '${timeFrame}'`;
    }

    setFormValues((prev) => ({ ...prev, trigger_condition: expr }));
  };

  const rulesQuery = useQuery<ComplianceRule[], Error>({
    queryKey: ["compliance-rules"],
    queryFn: fetchRules,
    enabled: isSupervisor,
  });

  const createMutation = useMutation<
    ComplianceRule,
    Error,
    ComplianceRuleFormValues
  >({
    mutationFn: createRule,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["compliance-rules"] });
      toast.success("Compliance rule created successfully");
      setDialogOpen(false);
      setEditingRule(null);
      setFormValues(defaultFormValues);
    },
    onError: (error) => {
      toast.error(error.message || "Failed to create compliance rule");
    },
  });

  const updateMutation = useMutation<
    ComplianceRule,
    Error,
    { rule_id: string; updates: Partial<ComplianceRuleFormValues> }
  >({
    mutationFn: ({ rule_id, updates }) => updateRule(rule_id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["compliance-rules"] });
      toast.success("Compliance rule updated successfully");
      setDialogOpen(false);
      setEditingRule(null);
      setFormValues(defaultFormValues);
    },
    onError: (error) => {
      toast.error(error.message || "Failed to update compliance rule");
    },
  });

  const toggleActiveMutation = useMutation<
    ComplianceRule,
    Error,
    { rule_id: string; is_active: boolean }
  >({
    mutationFn: ({ rule_id, is_active }) => updateRule(rule_id, { is_active }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["compliance-rules"] });
    },
    onError: () => {
      toast.error("Failed to update rule status");
    },
  });

  const deleteMutation = useMutation<void, Error, string>({
    mutationFn: (rule_id) => deleteRule(rule_id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["compliance-rules"] });
      toast.success("Compliance rule deleted successfully");
      setDeleteDialogOpen(false);
      setRuleToDelete(null);
    },
    onError: () => {
      toast.error("Failed to delete compliance rule");
    },
  });

  const isSaving = createMutation.isPending || updateMutation.isPending;

  const rules = useMemo(() => rulesQuery.data ?? [], [rulesQuery.data]);

  const handleOpenCreate = () => {
    setEditingRule(null);
    setFormValues(defaultFormValues);
    setConditionField("transaction_amount");
    setConditionOperator(">");
    setConditionValue("");
    setConditionTimeFrame("24h");
    setDialogOpen(true);
  };

  const handleOpenEdit = (rule: ComplianceRule) => {
    setEditingRule(rule);
    setFormValues({
      name: rule.name,
      description: rule.description,
      trigger_condition: rule.trigger_condition,
      action_type: rule.action_type,
      target_entity: rule.target_entity,
      severity: rule.severity,
      is_active: rule.is_active,
    });
    setDialogOpen(true);
  };

  const handleSubmit = () => {
    if (!formValues.name.trim()) {
      toast.error("Rule name is required");
      return;
    }

    if (!formValues.description.trim()) {
      toast.error("Rule description is required");
      return;
    }

    if (!formValues.trigger_condition.trim()) {
      toast.error("Trigger condition is required");
      return;
    }

    if (editingRule) {
      updateMutation.mutate({
        rule_id: editingRule.rule_id,
        updates: formValues,
      });
    } else {
      createMutation.mutate(formValues);
    }
  };

  const handleConfirmDelete = () => {
    if (ruleToDelete) {
      deleteMutation.mutate(ruleToDelete.rule_id);
    }
  };

  if (!isSupervisor) {
    return (
      <div className="rounded-xl border border-border bg-card p-6 flex items-center gap-4">
        <div className="h-10 w-10 rounded-lg bg-warning/10 flex items-center justify-center">
          <Lock className="h-5 w-5 text-warning" />
        </div>
        <div>
          <p className="text-sm font-semibold text-foreground">
            Restricted access
          </p>
          <p className="text-xs text-muted-foreground">
            Only CBL Supervisors can configure compliance rules and automated
            interventions.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-card">
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Shield className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground">
                Compliance Rules Engine
              </h3>
              <p className="text-xs text-muted-foreground">
                Configure real-time CBL compliance rules, limits, and automated
                actions.
              </p>
            </div>
          </div>
          <Button
            size="sm"
            className="bg-primary text-primary-foreground"
            onClick={handleOpenCreate}
          >
            <Plus className="h-4 w-4 mr-2" />
            Add New Rule
          </Button>
        </div>
      </div>

      <div className="p-4">
        {rulesQuery.isLoading ? (
          <div className="flex items-center justify-center py-10 text-sm text-muted-foreground">
            Loading rules...
          </div>
        ) : rulesQuery.isError ? (
          <div className="flex items-center gap-2 rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">
            <AlertTriangle className="h-4 w-4" />
            <span>Failed to load compliance rules. Please try again.</span>
          </div>
        ) : rules.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-center text-sm text-muted-foreground">
            <p className="mb-2">No compliance rules have been configured yet.</p>
            <p className="mb-4 text-xs">
              Start by adding a rule to enforce transaction limits and
              monitoring standards.
            </p>
            <Button size="sm" onClick={handleOpenCreate}>
              <Plus className="h-4 w-4 mr-2" />
              Add First Rule
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto max-h-[420px]">
            <Table>
              <TableHeader>
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="text-muted-foreground">Name</TableHead>
                  <TableHead className="text-muted-foreground">
                    Trigger Condition
                  </TableHead>
                  <TableHead className="text-muted-foreground">
                    Action
                  </TableHead>
                  <TableHead className="text-muted-foreground">
                    Target
                  </TableHead>
                  <TableHead className="text-muted-foreground">
                    Severity
                  </TableHead>
                  <TableHead className="text-muted-foreground">
                    Active
                  </TableHead>
                  <TableHead className="text-muted-foreground" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {rules.map((rule) => (
                  <TableRow key={rule.rule_id} className="border-border">
                    <TableCell className="align-top">
                      <div className="font-medium text-foreground">
                        {rule.name}
                      </div>
                      <div className="text-[11px] text-muted-foreground mt-1">
                        {rule.rule_id}
                      </div>
                    </TableCell>
                    <TableCell className="align-top text-sm text-muted-foreground max-w-xs">
                      <div className="font-mono text-xs break-words">
                        {rule.trigger_condition}
                      </div>
                    </TableCell>
                    <TableCell className="align-top">
                      <Badge
                        variant="outline"
                        className="bg-secondary text-foreground border-border text-xs"
                      >
                        {rule.action_type === "FreezeAccount"
                          ? "Freeze Account"
                          : rule.action_type === "BlockTransaction"
                          ? "Block Transaction"
                          : "Generate Alert"}
                      </Badge>
                    </TableCell>
                    <TableCell className="align-top">
                      <Badge
                        variant="outline"
                        className="bg-muted text-muted-foreground border-border text-xs"
                      >
                        {rule.target_entity === "FXBureau"
                          ? "FX Bureau"
                          : rule.target_entity === "MNO"
                          ? "MNO"
                          : "Individual User"}
                      </Badge>
                    </TableCell>
                    <TableCell className="align-top">
                      <Badge
                        variant="outline"
                        className={
                          rule.severity === "Critical"
                            ? "bg-destructive/10 text-destructive border-destructive/30 text-xs"
                            : rule.severity === "High"
                            ? "bg-warning/10 text-warning border-warning/30 text-xs"
                            : "bg-success/10 text-success border-success/30 text-xs"
                        }
                      >
                        {rule.severity}
                      </Badge>
                    </TableCell>
                    <TableCell className="align-top">
                      <Switch
                        checked={rule.is_active}
                        onCheckedChange={(checked) =>
                          toggleActiveMutation.mutate({
                            rule_id: rule.rule_id,
                            is_active: Boolean(checked),
                          })
                        }
                      />
                    </TableCell>
                    <TableCell className="align-top">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 w-7 p-0"
                          >
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                          align="end"
                          className="bg-popover border-border"
                        >
                          <DropdownMenuItem
                            className="cursor-pointer"
                            onClick={() => handleOpenEdit(rule)}
                          >
                            <Edit className="h-4 w-4 mr-2" />
                            Edit Rule
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="cursor-pointer text-destructive"
                            onClick={() => {
                              setRuleToDelete(rule);
                              setDeleteDialogOpen(true);
                            }}
                          >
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
        )}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingRule ? "Edit Compliance Rule" : "Create Compliance Rule"}
            </DialogTitle>
            <DialogDescription>
              Define the trigger condition, target entity, and automated action
              for this rule.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="rule-name">Rule name</Label>
                <Input
                  id="rule-name"
                  placeholder="e.g., Daily Transaction Volume Limit"
                  value={formValues.name}
                  onChange={(e) =>
                    setFormValues((prev) => ({
                      ...prev,
                      name: e.target.value,
                    }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Severity</Label>
                <Select
                  value={formValues.severity}
                  onValueChange={(value) =>
                    setFormValues((prev) => ({
                      ...prev,
                      severity: value as SeverityLevel,
                    }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {severityOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="rule-description">Description</Label>
              <Textarea
                id="rule-description"
                rows={3}
                placeholder="Describe the regulation or control this rule enforces..."
                value={formValues.description}
                onChange={(e) =>
                  setFormValues((prev) => ({
                    ...prev,
                    description: e.target.value,
                  }))
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="rule-condition">Trigger condition</Label>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <div className="space-y-1">
                  <Label className="text-[11px] text-muted-foreground">
                    Field
                  </Label>
                  <Select
                    value={conditionField}
                    onValueChange={(value) => {
                      const nextField = value as ConditionField;
                      setConditionField(nextField);
                      updateConditionFromBuilder(
                        nextField,
                        conditionOperator,
                        conditionValue,
                        conditionTimeFrame,
                      );
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {conditionFieldOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1">
                  <Label className="text-[11px] text-muted-foreground">
                    Operator
                  </Label>
                  <Select
                    value={conditionOperator}
                    onValueChange={(value) => {
                      const nextOp = value as ConditionOperator;
                      setConditionOperator(nextOp);
                      updateConditionFromBuilder(
                        conditionField,
                        nextOp,
                        conditionValue,
                        conditionTimeFrame,
                      );
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {conditionOperatorOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1">
                  <Label className="text-[11px] text-muted-foreground">
                    Value
                  </Label>
                  <Input
                    type="number"
                    placeholder="10000"
                    value={conditionValue}
                    onChange={(e) => {
                      const nextValue = e.target.value;
                      setConditionValue(nextValue);
                      updateConditionFromBuilder(
                        conditionField,
                        conditionOperator,
                        nextValue,
                        conditionTimeFrame,
                      );
                    }}
                  />
                </div>

                <div className="space-y-1">
                  <Label className="text-[11px] text-muted-foreground">
                    Time frame
                  </Label>
                  <Select
                    value={conditionTimeFrame}
                    onValueChange={(value) => {
                      const nextTimeFrame = value as ConditionTimeFrame;
                      setConditionTimeFrame(nextTimeFrame);
                      updateConditionFromBuilder(
                        conditionField,
                        conditionOperator,
                        conditionValue,
                        nextTimeFrame,
                      );
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {conditionTimeFrameOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-1 mt-2">
                <Label className="text-[11px] text-muted-foreground">
                  Or pick a common template
                </Label>
                <div className="flex flex-wrap gap-2">
                  {conditionTemplateOptions.map((tpl) => (
                    <Button
                      key={tpl.id}
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-7 px-2 text-[11px] border-dashed"
                      onClick={() =>
                        setFormValues((prev) => ({
                          ...prev,
                          trigger_condition: tpl.expression,
                        }))
                      }
                    >
                      {tpl.label}
                    </Button>
                  ))}
                </div>
              </div>

              <Textarea
                id="rule-condition"
                rows={2}
                placeholder="Generated expression will appear here. You can also edit it manually if needed."
                className="font-mono text-xs"
                value={formValues.trigger_condition}
                onChange={(e) =>
                  setFormValues((prev) => ({
                    ...prev,
                    trigger_condition: e.target.value,
                  }))
                }
              />
              <p className="text-[11px] text-muted-foreground">
                Use the builder above to define the trigger, or override the
                expression manually.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Action type</Label>
                <Select
                  value={formValues.action_type}
                  onValueChange={(value) =>
                    setFormValues((prev) => ({
                      ...prev,
                      action_type: value as ActionType,
                    }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {actionTypeOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Target entity</Label>
                <Select
                  value={formValues.target_entity}
                  onValueChange={(value) =>
                    setFormValues((prev) => ({
                      ...prev,
                      target_entity: value as TargetEntity,
                    }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {targetEntityOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2 flex items-center justify-between md:justify-start md:flex-col md:items-start">
                <Label className="mb-1">Active</Label>
                <div className="flex items-center gap-2">
                  <Switch
                    checked={formValues.is_active}
                    onCheckedChange={(checked) =>
                      setFormValues((prev) => ({
                        ...prev,
                        is_active: Boolean(checked),
                      }))
                    }
                  />
                  <span className="text-xs text-muted-foreground">
                    Toggle to enable or disable this rule
                  </span>
                </div>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setDialogOpen(false);
                setEditingRule(null);
                setFormValues(defaultFormValues);
              }}
            >
              Cancel
            </Button>
            <Button onClick={handleSubmit} disabled={isSaving}>
              {isSaving
                ? editingRule
                  ? "Saving..."
                  : "Creating..."
                : editingRule
                ? "Save Changes"
                : "Create Rule"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete compliance rule</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. The selected rule will no longer be
              evaluated for new transactions.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={() => {
                setRuleToDelete(null);
              }}
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete Rule
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
