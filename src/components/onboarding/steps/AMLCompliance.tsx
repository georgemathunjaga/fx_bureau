import { useState } from "react";
import { AlertTriangle, CheckCircle2, Shield, FileSearch, Globe, Database } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface AMLComplianceProps {
  onComplete: (accepted: boolean) => void;
}

const amlChecks = [
  {
    id: "sanctions",
    title: "International Sanctions Screening",
    description: "OFAC, UN, EU sanctions lists verification",
    icon: Globe,
    result: "clear",
  },
  {
    id: "pep",
    title: "Politically Exposed Persons (PEP)",
    description: "PEP database screening for directors",
    icon: FileSearch,
    result: "clear",
  },
  {
    id: "adverse",
    title: "Adverse Media Check",
    description: "Global media screening for negative coverage",
    icon: Database,
    result: "clear",
  },
  {
    id: "fiu",
    title: "FIU Liberia Integration",
    description: "Financial Intelligence Unit database check",
    icon: Shield,
    result: "clear",
  },
];

const complianceDeclarations = [
  {
    id: "aml_policy",
    text: "The entity has established and maintains an Anti-Money Laundering (AML) policy in compliance with CBL regulations.",
  },
  {
    id: "cft_policy",
    text: "The entity has implemented Counter-Financing of Terrorism (CFT) controls and monitoring procedures.",
  },
  {
    id: "reporting",
    text: "The entity commits to reporting all suspicious transactions to the Financial Intelligence Unit (FIU) Liberia.",
  },
  {
    id: "record_keeping",
    text: "The entity maintains transaction records for a minimum of 5 years as required by CBL regulations.",
  },
  {
    id: "training",
    text: "All staff have received AML/CFT training and will undergo annual refresher training.",
  },
];

export function AMLCompliance({ onComplete }: AMLComplianceProps) {
  const [acceptedDeclarations, setAcceptedDeclarations] = useState<string[]>([]);

  const toggleDeclaration = (id: string) => {
    setAcceptedDeclarations((prev) =>
      prev.includes(id) ? prev.filter((d) => d !== id) : [...prev, id]
    );
  };

  const allAccepted = complianceDeclarations.every((d) =>
    acceptedDeclarations.includes(d.id)
  );

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-xl font-semibold text-foreground">AML/CFT Compliance</h2>
        <p className="text-sm text-muted-foreground">
          Review the automated AML/CFT screening results and confirm compliance declarations 
          as required by the Central Bank of Liberia.
        </p>
      </div>

      {/* AML Screening Results */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-foreground">Screening Results</h3>
        <div className="grid gap-3 md:grid-cols-2">
          {amlChecks.map((check) => (
            <Card key={check.id} className="p-4 border-success/20 bg-success/5">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-success/20 text-success">
                  <check.icon className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{check.title}</p>
                  <p className="text-xs text-muted-foreground">{check.description}</p>
                </div>
                <CheckCircle2 className="h-5 w-5 text-success shrink-0" />
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Compliance Declarations */}
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-foreground">Compliance Declarations</h3>
        <p className="text-xs text-muted-foreground">
          Please confirm the following declarations by checking each box:
        </p>
        
        <div className="space-y-3">
          {complianceDeclarations.map((declaration) => (
            <Card
              key={declaration.id}
              className={cn(
                "p-4 border transition-all cursor-pointer",
                acceptedDeclarations.includes(declaration.id)
                  ? "border-primary/30 bg-primary/5"
                  : "border-border bg-card hover:border-primary/20"
              )}
              onClick={() => toggleDeclaration(declaration.id)}
            >
              <div className="flex items-start gap-3">
                <Checkbox
                  id={declaration.id}
                  checked={acceptedDeclarations.includes(declaration.id)}
                  onCheckedChange={() => toggleDeclaration(declaration.id)}
                  className="mt-0.5"
                />
                <Label
                  htmlFor={declaration.id}
                  className="text-sm text-foreground cursor-pointer leading-relaxed"
                >
                  {declaration.text}
                </Label>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Warning */}
      <div className="p-4 rounded-lg bg-warning/10 border border-warning/20">
        <div className="flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 text-warning shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-warning">Legal Obligation</p>
            <p className="text-xs text-warning/80 mt-1">
              By accepting these declarations, you confirm that the entity will comply with all 
              AML/CFT regulations enforced by the Central Bank of Liberia. False declarations 
              may result in license revocation and legal action.
            </p>
          </div>
        </div>
      </div>

      <Button
        onClick={() => onComplete(allAccepted)}
        disabled={!allAccepted}
        className="w-full"
        size="lg"
      >
        <Shield className="h-4 w-4 mr-2" />
        Confirm AML/CFT Compliance
      </Button>
    </div>
  );
}
