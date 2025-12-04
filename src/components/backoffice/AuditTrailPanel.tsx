import { useState, useEffect } from "react";
import {
  History,
  Search,
  Filter,
  Download,
  User,
  Building2,
  Shield,
  Activity,
  Eye,
  Edit,
  Trash2,
  Plus,
  LogIn,
  RefreshCw,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { getAuditLogs, AuditLogEntry } from "@/lib/auditStore";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

interface AuditTrailPanelProps {
  maxHeight?: string;
  showFilters?: boolean;
}

export function AuditTrailPanel({ maxHeight = "400px", showFilters = true }: AuditTrailPanelProps) {
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [actionFilter, setActionFilter] = useState("all");
  const [entityFilter, setEntityFilter] = useState("all");

  useEffect(() => {
    setLogs(getAuditLogs());
  }, []);

  const filteredLogs = logs.filter((log) => {
    const matchesSearch =
      log.entityName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.performedBy.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.details.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesAction = actionFilter === "all" || log.action === actionFilter;
    const matchesEntity = entityFilter === "all" || log.entityType === entityFilter;
    return matchesSearch && matchesAction && matchesEntity;
  });

  const getActionIcon = (action: string) => {
    switch (action) {
      case "create":
        return <Plus className="h-3 w-3" />;
      case "update":
        return <Edit className="h-3 w-3" />;
      case "delete":
        return <Trash2 className="h-3 w-3" />;
      case "view":
        return <Eye className="h-3 w-3" />;
      case "export":
        return <Download className="h-3 w-3" />;
      case "login":
        return <LogIn className="h-3 w-3" />;
      case "status_change":
        return <RefreshCw className="h-3 w-3" />;
      case "role_change":
        return <Shield className="h-3 w-3" />;
      default:
        return <Activity className="h-3 w-3" />;
    }
  };

  const getActionColor = (action: string) => {
    switch (action) {
      case "create":
        return "bg-success/10 text-success border-success/20";
      case "update":
        return "bg-primary/10 text-primary border-primary/20";
      case "delete":
        return "bg-destructive/10 text-destructive border-destructive/20";
      case "view":
        return "bg-muted text-muted-foreground border-border";
      case "export":
        return "bg-chart-3/10 text-chart-3 border-chart-3/20";
      case "login":
        return "bg-chart-4/10 text-chart-4 border-chart-4/20";
      case "status_change":
        return "bg-warning/10 text-warning border-warning/20";
      case "role_change":
        return "bg-chart-5/10 text-chart-5 border-chart-5/20";
      default:
        return "bg-secondary text-foreground border-border";
    }
  };

  const getEntityIcon = (entityType: string) => {
    switch (entityType) {
      case "bureau":
        return <Building2 className="h-4 w-4 text-primary" />;
      case "user":
        return <User className="h-4 w-4 text-chart-4" />;
      case "role":
        return <Shield className="h-4 w-4 text-warning" />;
      default:
        return <Activity className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const handleExport = () => {
    const csvContent = [
      ["Timestamp", "Action", "Entity Type", "Entity Name", "Performed By", "Details"].join(","),
      ...filteredLogs.map((log) =>
        [
          log.timestamp,
          log.action,
          log.entityType,
          `"${log.entityName}"`,
          log.performedBy,
          `"${log.details}"`,
        ].join(",")
      ),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `audit-trail-${format(new Date(), "yyyy-MM-dd")}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      {showFilters && (
        <div className="flex items-center gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search audit logs..."
              className="pl-10 bg-secondary border-border"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Select value={actionFilter} onValueChange={setActionFilter}>
            <SelectTrigger className="w-36 bg-secondary border-border">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue placeholder="Action" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Actions</SelectItem>
              <SelectItem value="create">Create</SelectItem>
              <SelectItem value="update">Update</SelectItem>
              <SelectItem value="delete">Delete</SelectItem>
              <SelectItem value="view">View</SelectItem>
              <SelectItem value="export">Export</SelectItem>
              <SelectItem value="login">Login</SelectItem>
              <SelectItem value="status_change">Status Change</SelectItem>
              <SelectItem value="role_change">Role Change</SelectItem>
            </SelectContent>
          </Select>
          <Select value={entityFilter} onValueChange={setEntityFilter}>
            <SelectTrigger className="w-36 bg-secondary border-border">
              <SelectValue placeholder="Entity" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Entities</SelectItem>
              <SelectItem value="bureau">Bureaus</SelectItem>
              <SelectItem value="user">Users</SelectItem>
              <SelectItem value="role">Roles</SelectItem>
              <SelectItem value="transaction">Transactions</SelectItem>
              <SelectItem value="system">System</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      )}

      <ScrollArea className="rounded-lg border border-border" style={{ height: maxHeight }}>
        <div className="p-4 space-y-3">
          {filteredLogs.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <History className="h-10 w-10 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No audit logs found</p>
            </div>
          ) : (
            filteredLogs.map((log) => (
              <div
                key={log.id}
                className="flex items-start gap-3 p-3 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors"
              >
                <div className="h-8 w-8 rounded-lg bg-background flex items-center justify-center shrink-0">
                  {getEntityIcon(log.entityType)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge
                      variant="outline"
                      className={cn("text-xs flex items-center gap-1", getActionColor(log.action))}
                    >
                      {getActionIcon(log.action)}
                      {log.action.replace("_", " ")}
                    </Badge>
                    <span className="font-medium text-foreground truncate">{log.entityName}</span>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">{log.details}</p>
                  <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <User className="h-3 w-3" />
                      {log.performedBy}
                    </span>
                    <span>{format(new Date(log.timestamp), "MMM d, yyyy HH:mm:ss")}</span>
                  </div>
                  {log.changes && log.changes.length > 0 && (
                    <div className="mt-2 space-y-1">
                      {log.changes.map((change, idx) => (
                        <div key={idx} className="text-xs text-muted-foreground">
                          <span className="font-mono">{change.field}:</span>{" "}
                          <span className="text-destructive line-through">{change.oldValue}</span>{" "}
                          → <span className="text-success">{change.newValue}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
