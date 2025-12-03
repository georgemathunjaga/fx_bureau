import { useState } from "react";
import { 
  GraduationCap, 
  BookOpen, 
  CheckCircle2, 
  Clock, 
  Play,
  FileText,
  Award,
  HelpCircle,
  ChevronRight,
  ExternalLink
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

interface TrainingModule {
  id: string;
  title: string;
  description: string;
  category: "compliance" | "operations" | "technical" | "receipt";
  duration: string;
  mandatory: boolean;
  completed: boolean;
  progress: number;
}

const trainingModules: TrainingModule[] = [
  {
    id: "TRN-001",
    title: "AML/CFT Compliance Fundamentals",
    description: "Understanding Anti-Money Laundering and Counter-Terrorism Financing requirements for FX bureaus in Liberia.",
    category: "compliance",
    duration: "25 min",
    mandatory: true,
    completed: true,
    progress: 100
  },
  {
    id: "TRN-002",
    title: "Digital Receipt Generation & Audit Trail",
    description: "Learn how to generate, verify, and manage digital receipts. Understand the importance of the immutable audit trail.",
    category: "receipt",
    duration: "15 min",
    mandatory: true,
    completed: false,
    progress: 60
  },
  {
    id: "TRN-003",
    title: "Geolocation Compliance Protocol",
    description: "Guidelines for maintaining transaction location accuracy and responding to geolocation discrepancy alerts.",
    category: "compliance",
    duration: "20 min",
    mandatory: true,
    completed: false,
    progress: 0
  },
  {
    id: "TRN-004",
    title: "Rate Deviation Management",
    description: "Understanding CBL rate policies, allowed variance limits, and proper rate application procedures.",
    category: "operations",
    duration: "15 min",
    mandatory: false,
    completed: true,
    progress: 100
  },
  {
    id: "TRN-005",
    title: "Offline Transaction Processing",
    description: "Managing transactions during network interruptions and ensuring proper synchronization when connectivity is restored.",
    category: "technical",
    duration: "10 min",
    mandatory: false,
    completed: false,
    progress: 0
  },
];

const categoryConfig = {
  compliance: { label: "Compliance", className: "bg-destructive/10 text-destructive border-destructive/20" },
  operations: { label: "Operations", className: "bg-primary/10 text-primary border-primary/20" },
  technical: { label: "Technical", className: "bg-accent/10 text-accent border-accent/20" },
  receipt: { label: "Receipt", className: "bg-success/10 text-success border-success/20" },
};

export function TrainingPortal() {
  const [modules, setModules] = useState(trainingModules);
  const [selectedModule, setSelectedModule] = useState<TrainingModule | null>(null);
  const [moduleDialogOpen, setModuleDialogOpen] = useState(false);
  const { toast } = useToast();

  const completedCount = modules.filter(m => m.completed).length;
  const mandatoryCompleted = modules.filter(m => m.mandatory && m.completed).length;
  const mandatoryTotal = modules.filter(m => m.mandatory).length;
  const overallProgress = Math.round((completedCount / modules.length) * 100);

  const handleStartModule = (module: TrainingModule) => {
    setSelectedModule(module);
    setModuleDialogOpen(true);
  };

  const handleCompleteModule = () => {
    if (selectedModule) {
      setModules(prev => prev.map(m => 
        m.id === selectedModule.id ? { ...m, completed: true, progress: 100 } : m
      ));
      toast({
        title: "Module Completed",
        description: `You have successfully completed "${selectedModule.title}"`,
      });
      setModuleDialogOpen(false);
    }
  };

  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-primary/20 flex items-center justify-center border border-primary/30">
            <GraduationCap className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-foreground">Training Portal</h3>
            <p className="text-xs text-muted-foreground">Compliance & operational training modules</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="bg-success/20 text-success border-success/30">
            {mandatoryCompleted}/{mandatoryTotal} Mandatory
          </Badge>
        </div>
      </div>

      {/* Progress Overview */}
      <div className="p-5 border-b border-border bg-secondary/20">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-muted-foreground">Overall Progress</span>
          <span className="text-sm font-medium text-foreground">{overallProgress}%</span>
        </div>
        <Progress value={overallProgress} className="h-2" />
        <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <CheckCircle2 className="h-3.5 w-3.5 text-success" />
            <span>{completedCount} Completed</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-warning" />
            <span>{modules.length - completedCount} Remaining</span>
          </div>
        </div>
      </div>

      {/* Module List */}
      <div className="divide-y divide-border max-h-[400px] overflow-y-auto">
        {modules.map((module) => {
          const category = categoryConfig[module.category];
          
          return (
            <div 
              key={module.id}
              className={cn(
                "p-4 transition-colors hover:bg-secondary/20 cursor-pointer",
                !module.completed && module.mandatory && "bg-warning/5"
              )}
              onClick={() => handleStartModule(module)}
            >
              <div className="flex items-start gap-4">
                <div className={cn(
                  "flex h-10 w-10 items-center justify-center rounded-lg shrink-0",
                  module.completed 
                    ? "bg-success/20 border border-success/30" 
                    : "bg-secondary border border-border"
                )}>
                  {module.completed ? (
                    <CheckCircle2 className="h-5 w-5 text-success" />
                  ) : (
                    <BookOpen className="h-5 w-5 text-muted-foreground" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant="outline" className={cn("text-xs", category.className)}>
                      {category.label}
                    </Badge>
                    {module.mandatory && (
                      <Badge variant="outline" className="text-xs bg-destructive/10 text-destructive border-destructive/20">
                        Mandatory
                      </Badge>
                    )}
                  </div>
                  <h4 className="text-sm font-medium text-foreground">{module.title}</h4>
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{module.description}</p>
                  <div className="flex items-center gap-4 mt-2">
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {module.duration}
                    </span>
                    {!module.completed && module.progress > 0 && (
                      <span className="text-xs text-warning">{module.progress}% complete</span>
                    )}
                  </div>
                </div>
                <ChevronRight className="h-5 w-5 text-muted-foreground shrink-0" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Support Section */}
      <div className="p-4 border-t border-border bg-secondary/30">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <HelpCircle className="h-4 w-4" />
            <span>Need help? Contact technical support</span>
          </div>
          <Button variant="outline" size="sm" className="text-xs">
            <ExternalLink className="h-3 w-3 mr-1" />
            Open Support Ticket
          </Button>
        </div>
      </div>

      {/* Module Dialog */}
      <Dialog open={moduleDialogOpen} onOpenChange={setModuleDialogOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <GraduationCap className="h-5 w-5 text-primary" />
              {selectedModule?.title}
            </DialogTitle>
            <DialogDescription>
              {selectedModule?.description}
            </DialogDescription>
          </DialogHeader>

          {selectedModule && (
            <div className="space-y-4">
              <div className="rounded-lg border border-border bg-secondary/30 p-4">
                <div className="aspect-video bg-muted rounded-lg flex items-center justify-center mb-4">
                  <Button variant="outline" size="lg" className="gap-2">
                    <Play className="h-5 w-5" />
                    Start Training
                  </Button>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Duration: {selectedModule.duration}</span>
                  <Badge variant="outline" className={categoryConfig[selectedModule.category].className}>
                    {categoryConfig[selectedModule.category].label}
                  </Badge>
                </div>
              </div>

              {selectedModule.category === "receipt" && (
                <div className="rounded-lg border border-success/30 bg-success/5 p-4">
                  <h4 className="text-sm font-semibold text-success flex items-center gap-2 mb-2">
                    <FileText className="h-4 w-4" />
                    Receipt Validation Exercise
                  </h4>
                  <p className="text-xs text-muted-foreground mb-3">
                    Complete this mandatory exercise to demonstrate your understanding of digital receipt generation and the immutable audit trail.
                  </p>
                  <Button variant="outline" size="sm" className="text-xs border-success/30 text-success hover:bg-success/10">
                    Start Exercise
                  </Button>
                </div>
              )}

              <div className="flex justify-between gap-3 pt-4 border-t border-border">
                <Button variant="outline" onClick={() => setModuleDialogOpen(false)}>
                  Close
                </Button>
                {!selectedModule.completed && (
                  <Button onClick={handleCompleteModule}>
                    <Award className="h-4 w-4 mr-2" />
                    Mark as Complete
                  </Button>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
