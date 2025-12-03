import { Building2, Smartphone } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type EntityType = "fx_bureau" | "mno" | null;

interface EntityTypeSelectionProps {
  value: EntityType;
  onChange: (type: EntityType) => void;
}

export function EntityTypeSelection({ value, onChange }: EntityTypeSelectionProps) {
  const entityTypes = [
    {
      id: "fx_bureau" as const,
      title: "FX Bureau",
      description: "Licensed foreign exchange bureau for currency trading operations",
      icon: Building2,
      features: [
        "Buy/Sell USD, EUR, GBP transactions",
        "Real-time rate access",
        "GPS-tracked transaction logging",
        "Compliance reporting",
      ],
    },
    {
      id: "mno" as const,
      title: "Mobile Network Operator",
      description: "Licensed MNO for mobile money and FX services integration",
      icon: Smartphone,
      features: [
        "Rate reporting integration",
        "Transaction tracking API",
        "Compliance monitoring",
        "Customer verification",
      ],
    },
  ];

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-xl font-semibold text-foreground">Select Entity Type</h2>
        <p className="text-sm text-muted-foreground">
          Choose the type of licensed entity you are registering for the CBL FX Trading Platform.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {entityTypes.map((entity) => (
          <Card
            key={entity.id}
            onClick={() => onChange(entity.id)}
            className={cn(
              "relative cursor-pointer p-6 transition-all duration-300 hover:border-primary/50",
              value === entity.id
                ? "border-primary bg-primary/5 ring-1 ring-primary/50"
                : "border-border bg-card hover:bg-card/80"
            )}
          >
            {value === entity.id && (
              <div className="absolute top-3 right-3">
                <div className="h-3 w-3 rounded-full bg-primary animate-pulse" />
              </div>
            )}
            
            <div className="flex items-start gap-4">
              <div
                className={cn(
                  "flex h-12 w-12 items-center justify-center rounded-lg transition-colors",
                  value === entity.id
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-muted-foreground"
                )}
              >
                <entity.icon className="h-6 w-6" />
              </div>
              <div className="flex-1 space-y-1">
                <h3 className="font-semibold text-foreground">{entity.title}</h3>
                <p className="text-sm text-muted-foreground">{entity.description}</p>
              </div>
            </div>

            <ul className="mt-4 space-y-2">
              {entity.features.map((feature, index) => (
                <li
                  key={index}
                  className="flex items-center gap-2 text-sm text-muted-foreground"
                >
                  <div className="h-1.5 w-1.5 rounded-full bg-primary/50" />
                  {feature}
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </div>
    </div>
  );
}
