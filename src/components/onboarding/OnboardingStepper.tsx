import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  phase: number;
}

interface OnboardingStepperProps {
  steps: OnboardingStep[];
  currentStep: number;
  completedSteps: number[];
}

export function OnboardingStepper({ steps, currentStep, completedSteps }: OnboardingStepperProps) {
  const phases = [
    { id: 1, title: "Initiation & Data Submission" },
    { id: 2, title: "Verification & Validation" },
    { id: 3, title: "Access & Configuration" },
  ];

  return (
    <div className="space-y-6">
      {/* Phase indicators */}
      <div className="flex items-center justify-between mb-8">
        {phases.map((phase, index) => {
          const phaseSteps = steps.filter(s => s.phase === phase.id);
          const phaseCompleted = phaseSteps.every(s => completedSteps.includes(steps.indexOf(s)));
          const phaseActive = phaseSteps.some(s => steps.indexOf(s) === currentStep);
          
          return (
            <div key={phase.id} className="flex items-center">
              <div className="flex flex-col items-center">
                <div
                  className={cn(
                    "flex h-10 w-10 items-center justify-center rounded-full border-2 text-sm font-semibold transition-all duration-300",
                    phaseCompleted
                      ? "border-success bg-success text-success-foreground"
                      : phaseActive
                      ? "border-primary bg-primary/20 text-primary animate-pulse-slow"
                      : "border-border bg-secondary text-muted-foreground"
                  )}
                >
                  {phaseCompleted ? <Check className="h-5 w-5" /> : phase.id}
                </div>
                <span
                  className={cn(
                    "mt-2 text-xs font-medium text-center max-w-[120px]",
                    phaseActive ? "text-primary" : phaseCompleted ? "text-success" : "text-muted-foreground"
                  )}
                >
                  {phase.title}
                </span>
              </div>
              {index < phases.length - 1 && (
                <div
                  className={cn(
                    "h-0.5 w-16 mx-4 transition-all duration-500",
                    phaseCompleted ? "bg-success" : "bg-border"
                  )}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Step list */}
      <div className="space-y-2">
        {steps.map((step, index) => {
          const isCompleted = completedSteps.includes(index);
          const isCurrent = index === currentStep;
          
          return (
            <div
              key={step.id}
              className={cn(
                "flex items-center gap-4 p-3 rounded-lg border transition-all duration-300",
                isCurrent
                  ? "border-primary/50 bg-primary/10"
                  : isCompleted
                  ? "border-success/30 bg-success/5"
                  : "border-border bg-card/50"
              )}
            >
              <div
                className={cn(
                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                  isCompleted
                    ? "bg-success text-success-foreground"
                    : isCurrent
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-muted-foreground"
                )}
              >
                {isCompleted ? <Check className="h-4 w-4" /> : index + 1}
              </div>
              <div className="flex-1 min-w-0">
                <p
                  className={cn(
                    "text-sm font-medium truncate",
                    isCurrent ? "text-primary" : isCompleted ? "text-success" : "text-foreground"
                  )}
                >
                  {step.title}
                </p>
                <p className="text-xs text-muted-foreground truncate">{step.description}</p>
              </div>
              <span
                className={cn(
                  "text-[10px] font-medium px-2 py-0.5 rounded-full",
                  step.phase === 1
                    ? "bg-chart-1/20 text-chart-1"
                    : step.phase === 2
                    ? "bg-warning/20 text-warning"
                    : "bg-success/20 text-success"
                )}
              >
                Phase {step.phase}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
