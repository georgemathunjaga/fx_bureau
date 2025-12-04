import { Download, FileSpreadsheet, FileText } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { addAuditLog } from "@/lib/auditStore";
import { toast } from "sonner";
import { format } from "date-fns";

interface ExportButtonProps {
  data: Record<string, unknown>[];
  filename: string;
  entityType?: "bureau" | "user" | "role" | "transaction" | "system";
}

export function ExportButton({ data, filename, entityType = "system" }: ExportButtonProps) {
  const exportToCSV = () => {
    if (data.length === 0) {
      toast.error("No data to export");
      return;
    }

    const headers = Object.keys(data[0]);
    const csvContent = [
      headers.join(","),
      ...data.map((row) =>
        headers
          .map((header) => {
            const value = row[header];
            if (typeof value === "string" && (value.includes(",") || value.includes('"'))) {
              return `"${value.replace(/"/g, '""')}"`;
            }
            return value;
          })
          .join(",")
      ),
    ].join("\n");

    downloadFile(csvContent, `${filename}-${format(new Date(), "yyyy-MM-dd")}.csv`, "text/csv");
    
    addAuditLog({
      action: "export",
      entityType,
      entityId: "bulk",
      entityName: filename,
      performedBy: "CBL Supervisor",
      details: `Exported ${data.length} records as CSV`,
    });
    
    toast.success(`Exported ${data.length} records to CSV`);
  };

  const exportToJSON = () => {
    if (data.length === 0) {
      toast.error("No data to export");
      return;
    }

    const jsonContent = JSON.stringify(data, null, 2);
    downloadFile(jsonContent, `${filename}-${format(new Date(), "yyyy-MM-dd")}.json`, "application/json");
    
    addAuditLog({
      action: "export",
      entityType,
      entityId: "bulk",
      entityName: filename,
      performedBy: "CBL Supervisor",
      details: `Exported ${data.length} records as JSON`,
    });
    
    toast.success(`Exported ${data.length} records to JSON`);
  };

  const downloadFile = (content: string, filename: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm">
          <Download className="h-4 w-4 mr-2" />
          Export
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={exportToCSV}>
          <FileSpreadsheet className="h-4 w-4 mr-2" />
          Export as CSV
        </DropdownMenuItem>
        <DropdownMenuItem onClick={exportToJSON}>
          <FileText className="h-4 w-4 mr-2" />
          Export as JSON
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
