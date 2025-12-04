import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Role, availablePermissions, saveRole, updateRole } from "@/lib/roleStore";
import { addAuditLog } from "@/lib/auditStore";
import { toast } from "sonner";

interface RoleManagementDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  role?: Role | null;
  onSave: () => void;
}

const colorOptions = [
  { value: "primary", label: "Blue" },
  { value: "success", label: "Green" },
  { value: "warning", label: "Yellow" },
  { value: "destructive", label: "Red" },
  { value: "chart-3", label: "Orange" },
  { value: "chart-4", label: "Purple" },
  { value: "muted-foreground", label: "Gray" },
];

export function RoleManagementDialog({
  open,
  onOpenChange,
  role,
  onSave,
}: RoleManagementDialogProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [permissions, setPermissions] = useState<string[]>([]);
  const [color, setColor] = useState("primary");

  useEffect(() => {
    if (role) {
      setName(role.name);
      setDescription(role.description);
      setPermissions(role.permissions);
      setColor(role.color);
    } else {
      setName("");
      setDescription("");
      setPermissions([]);
      setColor("primary");
    }
  }, [role, open]);

  const handlePermissionToggle = (permId: string) => {
    setPermissions((prev) =>
      prev.includes(permId) ? prev.filter((p) => p !== permId) : [...prev, permId]
    );
  };

  const handleSave = () => {
    if (!name.trim()) {
      toast.error("Role name is required");
      return;
    }

    if (permissions.length === 0) {
      toast.error("At least one permission is required");
      return;
    }

    const oldPermissions = role?.permissions || [];

    if (role) {
      updateRole(role.id, { name, description, permissions, color });
      addAuditLog({
        action: "update",
        entityType: "role",
        entityId: role.id,
        entityName: name,
        performedBy: "CBL Supervisor",
        details: `Updated role "${name}"`,
        changes: [
          ...(role.name !== name
            ? [{ field: "name", oldValue: role.name, newValue: name }]
            : []),
          ...(role.description !== description
            ? [{ field: "description", oldValue: role.description, newValue: description }]
            : []),
          ...(JSON.stringify(oldPermissions.sort()) !== JSON.stringify(permissions.sort())
            ? [
                {
                  field: "permissions",
                  oldValue: oldPermissions.join(", "),
                  newValue: permissions.join(", "),
                },
              ]
            : []),
        ],
      });
      toast.success(`Role "${name}" updated successfully`);
    } else {
      const newRole = saveRole({ name, description, permissions, color });
      addAuditLog({
        action: "create",
        entityType: "role",
        entityId: newRole.id,
        entityName: name,
        performedBy: "CBL Supervisor",
        details: `Created new role "${name}" with ${permissions.length} permissions`,
      });
      toast.success(`Role "${name}" created successfully`);
    }

    onSave();
    onOpenChange(false);
  };

  const groupedPermissions = availablePermissions.reduce((acc, perm) => {
    if (!acc[perm.category]) {
      acc[perm.category] = [];
    }
    acc[perm.category].push(perm);
    return acc;
  }, {} as Record<string, typeof availablePermissions>);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{role ? "Edit Role" : "Create New Role"}</DialogTitle>
          <DialogDescription>
            {role
              ? "Modify role settings and permissions"
              : "Define a new role with specific permissions"}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Role Name</Label>
            <Input
              placeholder="e.g., Senior Operator"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea
              placeholder="Describe the role responsibilities..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
            />
          </div>

          <div className="space-y-2">
            <Label>Color</Label>
            <Select value={color} onValueChange={setColor}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {colorOptions.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    <div className="flex items-center gap-2">
                      <div
                        className={`h-3 w-3 rounded-full bg-${opt.value}`}
                        style={{
                          backgroundColor: `hsl(var(--${opt.value}))`,
                        }}
                      />
                      {opt.label}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-3">
            <Label>Permissions</Label>
            <div className="rounded-lg border border-border p-4 space-y-4 max-h-60 overflow-y-auto">
              {Object.entries(groupedPermissions).map(([category, perms]) => (
                <div key={category}>
                  <p className="text-xs font-medium text-muted-foreground mb-2">{category}</p>
                  <div className="space-y-2">
                    {perms.map((perm) => (
                      <div key={perm.id} className="flex items-center gap-2">
                        <Checkbox
                          id={perm.id}
                          checked={permissions.includes(perm.id)}
                          onCheckedChange={() => handlePermissionToggle(perm.id)}
                        />
                        <Label htmlFor={perm.id} className="text-sm font-normal cursor-pointer">
                          {perm.label}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-1">
              {permissions.map((p) => (
                <Badge key={p} variant="outline" className="text-xs bg-primary/10 text-primary">
                  {availablePermissions.find((ap) => ap.id === p)?.label || p}
                </Badge>
              ))}
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave}>{role ? "Save Changes" : "Create Role"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
