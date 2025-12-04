export interface Role {
  id: string;
  name: string;
  description: string;
  permissions: string[];
  color: string;
  createdAt: string;
  updatedAt: string;
}

const STORAGE_KEY = "cbl_roles";

const defaultRoles: Role[] = [
  {
    id: "role-operator",
    name: "Operator",
    description: "Execute trades and view rates",
    permissions: ["execute_trades", "view_rates"],
    color: "primary",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "role-manager",
    name: "Manager",
    description: "Full access except system configuration",
    permissions: ["execute_trades", "view_rates", "manage_users", "view_reports", "approve_transactions", "export_data"],
    color: "success",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "role-viewer",
    name: "Viewer",
    description: "Read-only access to data",
    permissions: ["view_rates", "view_reports"],
    color: "muted-foreground",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "role-supervisor",
    name: "CBL Supervisor",
    description: "Regulatory oversight and intervention capabilities",
    permissions: ["view_rates", "view_reports", "manage_users", "export_data", "intervention", "freeze_accounts", "view_audit_trail"],
    color: "warning",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export const availablePermissions = [
  { id: "execute_trades", label: "Execute Trades", category: "Trading" },
  { id: "view_rates", label: "View Rates", category: "Trading" },
  { id: "manage_users", label: "Manage Users", category: "Administration" },
  { id: "view_reports", label: "View Reports", category: "Reporting" },
  { id: "export_data", label: "Export Data", category: "Reporting" },
  { id: "approve_transactions", label: "Approve Transactions", category: "Trading" },
  { id: "intervention", label: "Market Intervention", category: "Compliance" },
  { id: "freeze_accounts", label: "Freeze Accounts", category: "Compliance" },
  { id: "view_audit_trail", label: "View Audit Trail", category: "Compliance" },
  { id: "configure_system", label: "System Configuration", category: "Administration" },
];

export function getRoles(): Role[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultRoles));
      return defaultRoles;
    }
    return JSON.parse(stored);
  } catch {
    return defaultRoles;
  }
}

export function saveRole(role: Omit<Role, "id" | "createdAt" | "updatedAt">): Role {
  const roles = getRoles();
  const newRole: Role = {
    ...role,
    id: `role-${Date.now()}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  roles.push(newRole);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(roles));
  return newRole;
}

export function updateRole(id: string, updates: Partial<Omit<Role, "id" | "createdAt">>): void {
  const roles = getRoles();
  const index = roles.findIndex((r) => r.id === id);
  if (index !== -1) {
    roles[index] = { ...roles[index], ...updates, updatedAt: new Date().toISOString() };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(roles));
  }
}

export function deleteRole(id: string): void {
  const roles = getRoles().filter((r) => r.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(roles));
}

export function getRoleById(id: string): Role | undefined {
  return getRoles().find((r) => r.id === id);
}
