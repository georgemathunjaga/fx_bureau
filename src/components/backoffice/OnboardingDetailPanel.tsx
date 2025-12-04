import { useState } from "react";
import {
  Building2,
  Smartphone,
  X,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ArrowRight,
  Edit,
  User,
  MapPin,
  Calendar,
  FileText,
  CreditCard,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

interface OnboardingEntity {
  id: string;
  name: string;
  type: string;
  stage: string;
  progress: number;
  daysInQueue: number;
  assignedTo: string;
}

interface OnboardingDetailPanelProps {
  entity: OnboardingEntity;
  onClose: () => void;
  onStageChange?: (entityId: string, newStage: string) => void;
}

const stages = [
  "Document Upload",
  "License Review",
  "NIR Validation",
  "AML Check",
  "Role Assignment",
  "Hub Sync",
];

const stageColors: Record<string, string> = {
  "Document Upload": "bg-muted text-muted-foreground",
  "License Review": "bg-chart-3/10 text-chart-3",
  "NIR Validation": "bg-primary/10 text-primary",
  "AML Check": "bg-warning/10 text-warning",
  "Role Assignment": "bg-success/10 text-success",
  "Hub Sync": "bg-chart-4/10 text-chart-4",
};

export function OnboardingDetailPanel({ entity, onClose, onStageChange }: OnboardingDetailPanelProps) {
  const [selectedStage, setSelectedStage] = useState(entity.stage);
  const [notes, setNotes] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);

  const handleStageUpdate = () => {
    setIsUpdating(true);
    setTimeout(() => {
      onStageChange?.(entity.id, selectedStage);
      toast.success(`Stage updated to "${selectedStage}"`);
      setIsUpdating(false);
    }, 500);
  };

  const handleApprove = () => {
    const currentIndex = stages.indexOf(entity.stage);
    if (currentIndex < stages.length - 1) {
      const nextStage = stages[currentIndex + 1];
      onStageChange?.(entity.id, nextStage);
      setSelectedStage(nextStage);
      toast.success(`Entity approved and moved to "${nextStage}"`);
    }
  };

  const handleReject = () => {
    toast.error(`Entity flagged for review. Notes saved.`);
  };

  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-border bg-secondary/30 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-secondary flex items-center justify-center">
            {entity.type === "FX Bureau" ? (
              <Building2 className="h-5 w-5 text-primary" />
            ) : (
              <Smartphone className="h-5 w-5 text-success" />
            )}
          </div>
          <div>
            <h3 className="font-semibold text-foreground">{entity.name}</h3>
            <p className="text-xs text-muted-foreground">{entity.id} • {entity.type}</p>
          </div>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </div>

      {/* Progress */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-muted-foreground">Onboarding Progress</span>
          <span className="text-sm font-mono text-foreground">{entity.progress}%</span>
        </div>
        <Progress value={entity.progress} className="h-2" />
        <div className="flex items-center justify-between mt-2">
          <Badge variant="outline" className={stageColors[entity.stage]}>
            {entity.stage}
          </Badge>
          <span className={`text-xs ${entity.daysInQueue > 3 ? "text-destructive" : "text-muted-foreground"}`}>
            {entity.daysInQueue} day(s) in queue
          </span>
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="actions" className="p-4">
        <TabsList className="grid w-full grid-cols-3 mb-4">
          <TabsTrigger value="actions">Actions</TabsTrigger>
          <TabsTrigger value="details">Details</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
        </TabsList>

        <TabsContent value="actions" className="space-y-4">
          {/* Stage Management */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">Change Stage</Label>
            <div className="flex gap-2">
              <Select value={selectedStage} onValueChange={setSelectedStage}>
                <SelectTrigger className="flex-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {stages.map((stage) => (
                    <SelectItem key={stage} value={stage}>
                      {stage}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button 
                onClick={handleStageUpdate} 
                disabled={selectedStage === entity.stage || isUpdating}
                size="sm"
              >
                {isUpdating ? <RefreshCw className="h-4 w-4 animate-spin" /> : "Update"}
              </Button>
            </div>
          </div>

          {/* Review Notes */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">Review Notes</Label>
            <Textarea
              placeholder="Add notes about this entity's onboarding..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="resize-none h-24"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2 pt-2">
            <Button className="flex-1" onClick={handleApprove}>
              <CheckCircle2 className="h-4 w-4 mr-2" />
              Approve & Advance
            </Button>
            <Button variant="destructive" className="flex-1" onClick={handleReject}>
              <AlertTriangle className="h-4 w-4 mr-2" />
              Flag for Review
            </Button>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-2 gap-2 pt-2">
            <Button variant="outline" size="sm">
              <FileText className="h-4 w-4 mr-2" />
              View Documents
            </Button>
            <Button variant="outline" size="sm">
              <Edit className="h-4 w-4 mr-2" />
              Edit Details
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="details" className="space-y-4">
          <div className="grid gap-3">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50">
              <User className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Assigned To</p>
                <p className="text-sm font-medium text-foreground">{entity.assignedTo}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50">
              <MapPin className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Location</p>
                <p className="text-sm font-medium text-foreground">Monrovia, Liberia</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Application Date</p>
                <p className="text-sm font-medium text-foreground">Dec 1, 2024</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50">
              <CreditCard className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Bank Account</p>
                <p className="text-sm font-medium text-foreground">****4521 (LBDI)</p>
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="history" className="space-y-3">
          {[
            { date: "Dec 3, 2024", action: "NIR Validation started", by: "System" },
            { date: "Dec 2, 2024", action: "License Review completed", by: "Jane Smith" },
            { date: "Dec 1, 2024", action: "Documents uploaded", by: "Applicant" },
            { date: "Dec 1, 2024", action: "Application submitted", by: "Applicant" },
          ].map((item, index) => (
            <div key={index} className="flex items-start gap-3 p-3 rounded-lg bg-secondary/50">
              <div className="h-2 w-2 rounded-full bg-primary mt-1.5" />
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">{item.action}</p>
                <p className="text-xs text-muted-foreground">{item.date} • {item.by}</p>
              </div>
            </div>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  );
}
