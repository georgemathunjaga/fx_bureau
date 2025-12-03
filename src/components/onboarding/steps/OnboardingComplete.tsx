import { CheckCircle2, BookOpen, ArrowRight, Download, Shield, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface OnboardingCompleteProps {
  entityName: string;
  entityType: "fx_bureau" | "mno";
  onGoToDashboard: () => void;
  onAccessTraining: () => void;
}

export function OnboardingComplete({
  entityName,
  entityType,
  onGoToDashboard,
  onAccessTraining,
}: OnboardingCompleteProps) {
  const nextSteps = [
    {
      icon: BookOpen,
      title: "Complete Training Modules",
      description: "Access the integrated training portal for compliance and platform usage guides.",
      action: "Start Training",
      onClick: onAccessTraining,
    },
    {
      icon: TrendingUp,
      title: "Execute First Transaction",
      description: "Connect to the Trading Hub and execute your first buy/sell transaction.",
      action: "Go to Trading",
      onClick: onGoToDashboard,
    },
    {
      icon: Download,
      title: "Download API Documentation",
      description: "Get the complete API reference for integration with your systems.",
      action: "Download Docs",
      onClick: () => {},
    },
  ];

  return (
    <div className="space-y-8 text-center">
      {/* Success Animation */}
      <div className="flex flex-col items-center gap-4">
        <div className="relative">
          <div className="h-20 w-20 rounded-full bg-success/20 flex items-center justify-center animate-pulse-slow">
            <CheckCircle2 className="h-10 w-10 text-success" />
          </div>
          <div className="absolute -inset-2 rounded-full border-2 border-success/30 animate-ping" />
        </div>
        
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-foreground">Onboarding Complete!</h2>
          <p className="text-muted-foreground max-w-md mx-auto">
            <strong className="text-foreground">{entityName}</strong> has been successfully 
            onboarded to the CBL Electronic FX Trading and Monitoring Platform.
          </p>
        </div>
      </div>

      {/* Status Summary */}
      <Card className="p-6 border-success/30 bg-success/5 mx-auto max-w-lg">
        <div className="grid grid-cols-2 gap-4 text-left">
          <div>
            <p className="text-xs text-muted-foreground">Entity Type</p>
            <p className="font-medium text-foreground">
              {entityType === "fx_bureau" ? "FX Bureau" : "Mobile Network Operator"}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Status</p>
            <p className="font-medium text-success flex items-center gap-1">
              <Shield className="h-4 w-4" />
              Verified & Active
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">KYC/KYB</p>
            <p className="font-medium text-success">✓ Completed</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">AML/CFT</p>
            <p className="font-medium text-success">✓ Compliant</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">API Integration</p>
            <p className="font-medium text-success">✓ Connected</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Trading Hub</p>
            <p className="font-medium text-success">✓ Linked</p>
          </div>
        </div>
      </Card>

      {/* Next Steps */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-foreground">Recommended Next Steps</h3>
        <div className="grid gap-4 md:grid-cols-3">
          {nextSteps.map((step) => (
            <Card
              key={step.title}
              className="p-4 border-border bg-card hover:border-primary/30 transition-colors text-left"
            >
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center mb-3">
                <step.icon className="h-5 w-5 text-primary" />
              </div>
              <h4 className="font-medium text-foreground mb-1">{step.title}</h4>
              <p className="text-sm text-muted-foreground mb-3">{step.description}</p>
              <Button
                variant="ghost"
                size="sm"
                onClick={step.onClick}
                className="text-primary hover:text-primary hover:bg-primary/10 p-0"
              >
                {step.action}
                <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            </Card>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div className="flex flex-col sm:flex-row gap-3 justify-center pt-4">
        <Button onClick={onGoToDashboard} size="lg" className="min-w-[200px]">
          Go to Dashboard
          <ArrowRight className="h-4 w-4 ml-2" />
        </Button>
        <Button
          onClick={onAccessTraining}
          variant="outline"
          size="lg"
          className="min-w-[200px]"
        >
          <BookOpen className="h-4 w-4 mr-2" />
          Access Training Portal
        </Button>
      </div>
    </div>
  );
}
