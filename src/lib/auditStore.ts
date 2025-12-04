export interface AuditLogEntry {
  id: string;
  timestamp: string;
  action: "create" | "update" | "delete" | "view" | "export" | "login" | "status_change" | "role_change";
  entityType: "bureau" | "user" | "role" | "transaction" | "system" | "onboarding";
  entityId: string;
  entityName: string;
  performedBy: string;
  details: string;
  ipAddress?: string;
  changes?: {
    field: string;
    oldValue: string;
    newValue: string;
  }[];
}

const STORAGE_KEY = "cbl_audit_trail";

export function getAuditLogs(): AuditLogEntry[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export function addAuditLog(entry: Omit<AuditLogEntry, "id" | "timestamp">): void {
  const logs = getAuditLogs();
  const newEntry: AuditLogEntry = {
    ...entry,
    id: `AUD-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    timestamp: new Date().toISOString(),
  };
  logs.unshift(newEntry); // Add to beginning
  // Keep only last 1000 entries
  if (logs.length > 1000) {
    logs.splice(1000);
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(logs));
}

export function clearAuditLogs(): void {
  localStorage.removeItem(STORAGE_KEY);
}

export function getAuditLogsByEntity(entityType: string, entityId: string): AuditLogEntry[] {
  return getAuditLogs().filter(
    (log) => log.entityType === entityType && log.entityId === entityId
  );
}

export function getAuditLogsByUser(performedBy: string): AuditLogEntry[] {
  return getAuditLogs().filter((log) => log.performedBy === performedBy);
}
