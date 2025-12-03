import { useState } from "react";
import { CheckCircle2, XCircle, Loader2, Shield, Fingerprint, Building, FileCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

interface VerificationItem {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
  status: "pending" | "verifying" | "verified" | "failed";
}

interface KYCVerificationProps {
  onVerificationComplete: (success: boolean) => void;
}

export function KYCVerification({ onVerificationComplete }: KYCVerificationProps) {
  const [verificationItems, setVerificationItems] = useState<VerificationItem[]>([
    {
      id: "business",
      title: "Business Registration",
      description: "Verifying business registration with Liberia Business Registry",
      icon: Building,
      status: "pending",
    },
    {
      id: "license",
      title: "CBL License Validation",
      description: "Confirming active CBL FX Bureau/MNO license status",
      icon: FileCheck,
      status: "pending",
    },
    {
      id: "directors",
      title: "Directors ID Verification",
      description: "Verifying identities via Liberia NIR API integration",
      icon: Fingerprint,
      status: "pending",
    },
    {
      id: "aml",
      title: "AML/CFT Screening",
      description: "Running anti-money laundering and sanctions checks",
      icon: Shield,
      status: "pending",
    },
  ]);

  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationProgress, setVerificationProgress] = useState(0);

  const startVerification = async () => {
    setIsVerifying(true);
    setVerificationProgress(0);

    for (let i = 0; i < verificationItems.length; i++) {
      // Set current item to verifying
      setVerificationItems((prev) =>
        prev.map((item, idx) =>
          idx === i ? { ...item, status: "verifying" } : item
        )
      );

      // Simulate verification delay
      await new Promise((resolve) => setTimeout(resolve, 1500));

      // Randomly succeed or fail (for demo - mostly succeed)
      const success = Math.random() > 0.1;
      
      setVerificationItems((prev) =>
        prev.map((item, idx) =>
          idx === i ? { ...item, status: success ? "verified" : "failed" } : item
        )
      );

      setVerificationProgress(((i + 1) / verificationItems.length) * 100);
    }

    setIsVerifying(false);
    
    // Check if all verifications passed
    const allPassed = verificationItems.every((item) => item.status !== "failed");
    setTimeout(() => onVerificationComplete(allPassed), 500);
  };

  const allVerified = verificationItems.every((item) => item.status === "verified");
  const hasFailures = verificationItems.some((item) => item.status === "failed");

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-xl font-semibold text-foreground">KYC/KYB Verification</h2>
        <p className="text-sm text-muted-foreground">
          The system will now perform Know Your Customer (KYC) and Know Your Business (KYB) verification 
          through integration with government agencies and the CBL regulatory database.
        </p>
      </div>

      {isVerifying && (
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Verification Progress</span>
            <span className="text-primary font-mono">{Math.round(verificationProgress)}%</span>
          </div>
          <Progress value={verificationProgress} className="h-2" />
        </div>
      )}

      <div className="space-y-3">
        {verificationItems.map((item) => (
          <Card
            key={item.id}
            className={cn(
              "p-4 border transition-all duration-300",
              item.status === "verified"
                ? "border-success/30 bg-success/5"
                : item.status === "failed"
                ? "border-destructive/30 bg-destructive/5"
                : item.status === "verifying"
                ? "border-primary/30 bg-primary/5"
                : "border-border bg-card"
            )}
          >
            <div className="flex items-center gap-4">
              <div
                className={cn(
                  "flex h-10 w-10 items-center justify-center rounded-lg",
                  item.status === "verified"
                    ? "bg-success/20 text-success"
                    : item.status === "failed"
                    ? "bg-destructive/20 text-destructive"
                    : item.status === "verifying"
                    ? "bg-primary/20 text-primary"
                    : "bg-secondary text-muted-foreground"
                )}
              >
                <item.icon className="h-5 w-5" />
              </div>
              
              <div className="flex-1">
                <p className="font-medium text-foreground">{item.title}</p>
                <p className="text-sm text-muted-foreground">{item.description}</p>
              </div>

              <div className="flex items-center gap-2">
                {item.status === "pending" && (
                  <span className="text-xs text-muted-foreground px-2 py-1 rounded-full bg-secondary">
                    Pending
                  </span>
                )}
                {item.status === "verifying" && (
                  <Loader2 className="h-5 w-5 text-primary animate-spin" />
                )}
                {item.status === "verified" && (
                  <CheckCircle2 className="h-5 w-5 text-success" />
                )}
                {item.status === "failed" && (
                  <XCircle className="h-5 w-5 text-destructive" />
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>

      {!isVerifying && !allVerified && !hasFailures && (
        <Button onClick={startVerification} className="w-full" size="lg">
          <Shield className="h-4 w-4 mr-2" />
          Start Verification Process
        </Button>
      )}

      {hasFailures && (
        <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/20">
          <p className="text-sm text-destructive">
            <strong>Verification Failed:</strong> One or more verification checks did not pass. 
            Please review your submitted information and contact CBL support if you believe this is an error.
          </p>
        </div>
      )}

      {allVerified && (
        <div className="p-4 rounded-lg bg-success/10 border border-success/20">
          <p className="text-sm text-success">
            <strong>Verification Complete:</strong> All KYC/KYB checks have passed successfully. 
            You may proceed to the next step.
          </p>
        </div>
      )}
    </div>
  );
}
