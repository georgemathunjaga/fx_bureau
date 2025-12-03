import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Building2 } from "lucide-react";
import { saveBureau, OnboardedBureau } from "@/lib/bureauStore";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { OnboardingStepper, OnboardingStep } from "@/components/onboarding/OnboardingStepper";
import { EntityTypeSelection, EntityType } from "@/components/onboarding/steps/EntityTypeSelection";
import { EntityDetailsForm, EntityDetailsData } from "@/components/onboarding/steps/EntityDetailsForm";
import { DirectorsForm, Director } from "@/components/onboarding/steps/DirectorsForm";
import { KYCVerification } from "@/components/onboarding/steps/KYCVerification";
import { AMLCompliance } from "@/components/onboarding/steps/AMLCompliance";
import { RoleAssignment, Permission } from "@/components/onboarding/steps/RoleAssignment";
import { APIIntegration } from "@/components/onboarding/steps/APIIntegration";
import { OnboardingComplete } from "@/components/onboarding/steps/OnboardingComplete";
import { useToast } from "@/hooks/use-toast";
import { Eye, Edit, FileText, Shield, BarChart3 } from "lucide-react";

const steps: OnboardingStep[] = [
  { id: "entity-type", title: "Select Entity Type", description: "Choose FX Bureau or MNO", phase: 1 },
  { id: "entity-details", title: "Entity Details", description: "Business registration & licensing", phase: 1 },
  { id: "directors", title: "Directors & Personnel", description: "Key personnel information", phase: 1 },
  { id: "kyc", title: "KYC/KYB Verification", description: "Identity & business verification", phase: 2 },
  { id: "aml", title: "AML/CFT Compliance", description: "Anti-money laundering checks", phase: 2 },
  { id: "roles", title: "Role Assignment", description: "Permissions & transaction limits", phase: 3 },
  { id: "api", title: "API Integration", description: "Trading Hub connectivity", phase: 3 },
  { id: "complete", title: "Onboarding Complete", description: "Ready to trade", phase: 3 },
];

const defaultPermissions: Permission[] = [
  { id: "buy", label: "Buy Foreign Currency", description: "Execute USD/EUR/GBP buy orders", icon: Edit, enabled: true, category: "transaction" },
  { id: "sell", label: "Sell Foreign Currency", description: "Execute foreign currency sell orders", icon: Edit, enabled: true, category: "transaction" },
  { id: "view_rates", label: "View Live Rates", description: "Access real-time exchange rates", icon: Eye, enabled: true, category: "transaction" },
  { id: "view_compliance", label: "View Compliance Status", description: "Access own compliance reports", icon: Shield, enabled: true, category: "compliance" },
  { id: "submit_sar", label: "Submit SAR Reports", description: "File suspicious activity reports", icon: Shield, enabled: false, category: "compliance" },
  { id: "view_reports", label: "View Transaction Reports", description: "Access transaction history", icon: FileText, enabled: true, category: "reporting" },
  { id: "export_data", label: "Export Data", description: "Download reports and statements", icon: BarChart3, enabled: true, category: "reporting" },
];

export default function Onboarding() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);
  
  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  
  // Form state
  const [entityType, setEntityType] = useState<EntityType>(null);
  const [entityDetails, setEntityDetails] = useState<Partial<EntityDetailsData>>({});
  const [directors, setDirectors] = useState<Director[]>([
    {
      id: crypto.randomUUID(),
      fullName: "",
      nationalId: "",
      idType: "national_id",
      position: "Managing Director",
      nationality: "Liberian",
      dateOfBirth: "",
    },
  ]);
  const [kycVerified, setKycVerified] = useState(false);
  const [amlCompliant, setAmlCompliant] = useState(false);
  const [permissions, setPermissions] = useState(defaultPermissions);
  const [transactionLimits, setTransactionLimits] = useState({
    dailyLimit: "50000",
    singleTransactionLimit: "10000",
    monthlyVolume: "500000",
  });
  const [apiIntegrated, setApiIntegrated] = useState(false);
  const [apiKey, setApiKey] = useState("");

  const handleApiComplete = (key: string) => {
    setApiKey(key);
    setApiIntegrated(true);
  };

  const saveOnboardedBureau = () => {
    const bureau: OnboardedBureau = {
      id: crypto.randomUUID(),
      entityType,
      entityDetails: entityDetails as any,
      directors,
      permissions,
      transactionLimits,
      apiKey,
      status: "active",
      onboardedAt: new Date().toISOString(),
      licenseCategory: Math.random() > 0.5 ? "A" : "B",
    };
    saveBureau(bureau);
  };

  const canProceed = (): boolean => {
    switch (steps[currentStep].id) {
      case "entity-type":
        return entityType !== null;
      case "entity-details":
        return true; // Form validation handles this
      case "directors":
        return directors.length > 0 && directors.every(d => d.fullName && d.nationalId);
      case "kyc":
        return kycVerified;
      case "aml":
        return amlCompliant;
      case "roles":
        return true;
      case "api":
        return apiIntegrated;
      default:
        return true;
    }
  };

  const handleNext = () => {
    if (steps[currentStep].id === "entity-details" && formRef.current) {
      formRef.current.requestSubmit();
      return;
    }

    if (!canProceed()) {
      toast({
        title: "Cannot proceed",
        description: "Please complete all required fields before continuing.",
        variant: "destructive",
      });
      return;
    }

    setCompletedSteps([...completedSteps, currentStep]);
    setCurrentStep((prev) => Math.min(prev + 1, steps.length - 1));
  };

  const handleBack = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 0));
  };

  const handleEntityDetailsSubmit = (data: EntityDetailsData) => {
    setEntityDetails(data);
    setCompletedSteps([...completedSteps, currentStep]);
    setCurrentStep((prev) => prev + 1);
  };

  const renderStepContent = () => {
    switch (steps[currentStep].id) {
      case "entity-type":
        return <EntityTypeSelection value={entityType} onChange={setEntityType} />;
      case "entity-details":
        return (
          <EntityDetailsForm
            entityType={entityType}
            defaultValues={entityDetails}
            onSubmit={handleEntityDetailsSubmit}
            formRef={formRef}
          />
        );
      case "directors":
        return <DirectorsForm directors={directors} onChange={setDirectors} />;
      case "kyc":
        return <KYCVerification onVerificationComplete={setKycVerified} />;
      case "aml":
        return <AMLCompliance onComplete={setAmlCompliant} />;
      case "roles":
        return (
          <RoleAssignment
            entityType={entityType}
            permissions={permissions}
            transactionLimits={transactionLimits}
            onPermissionsChange={setPermissions}
            onLimitsChange={setTransactionLimits}
          />
        );
      case "api":
        return (
          <APIIntegration
            entityId={entityDetails.businessName || "entity"}
            onComplete={handleApiComplete}
          />
        );
      case "complete":
        return (
          <OnboardingComplete
            entityName={entityDetails.businessName || "Your Entity"}
            entityType={entityType as "fx_bureau" | "mno"}
            onGoToDashboard={() => {
              saveOnboardedBureau();
              navigate("/bureaus");
            }}
            onAccessTraining={() => navigate("/training")}
          />
        );
      default:
        return null;
    }
  };

  const isLastStep = currentStep === steps.length - 1;
  const isComplete = steps[currentStep].id === "complete";

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 border border-primary/20">
              <Building2 className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h1 className="text-sm font-semibold text-foreground">CBL FX Platform</h1>
              <p className="text-xs text-muted-foreground">Entity Onboarding</p>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={() => navigate("/")}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
          {/* Sidebar - Stepper */}
          <aside className="lg:sticky lg:top-24 lg:h-fit">
            <Card className="p-6 border-border bg-card">
              <OnboardingStepper
                steps={steps}
                currentStep={currentStep}
                completedSteps={completedSteps}
              />
            </Card>
          </aside>

          {/* Content Area */}
          <div className="space-y-6">
            <Card className="p-6 md:p-8 border-border bg-card min-h-[500px]">
              {renderStepContent()}
            </Card>

            {/* Navigation */}
            {!isComplete && (
              <div className="flex justify-between">
                <Button
                  variant="outline"
                  onClick={handleBack}
                  disabled={currentStep === 0}
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Previous
                </Button>
                <Button onClick={handleNext} disabled={!canProceed() && steps[currentStep].id !== "entity-details"}>
                  {isLastStep ? "Complete Onboarding" : "Continue"}
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
