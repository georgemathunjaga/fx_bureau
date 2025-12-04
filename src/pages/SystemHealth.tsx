import { SystemHealthMonitor } from "@/components/admin/SystemHealthMonitor";

export default function SystemHealth() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">System Health Monitor</h1>
        <p className="text-sm text-muted-foreground">Infrastructure nodes, services status, and disaster recovery</p>
      </div>

      {/* System Health Monitor Component */}
      <SystemHealthMonitor />
    </div>
  );
}
