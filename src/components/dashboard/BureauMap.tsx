import { MapPin } from "lucide-react";

interface Bureau {
  name: string;
  location: string;
  status: "active" | "inactive" | "flagged";
  transactions: number;
}

const bureaus: Bureau[] = [
  { name: "Global FX Bureau", location: "Monrovia", status: "active", transactions: 47 },
  { name: "Atlantic Exchange", location: "Buchanan", status: "active", transactions: 32 },
  { name: "Liberty Currency", location: "Monrovia", status: "flagged", transactions: 15 },
  { name: "Mamba Point FX", location: "Monrovia", status: "active", transactions: 28 },
  { name: "Downtown Exchange", location: "Gbarnga", status: "inactive", transactions: 8 },
];

const statusColors = {
  active: "bg-success",
  inactive: "bg-muted-foreground",
  flagged: "bg-destructive",
};

export function BureauMap() {
  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      <div className="border-b border-border px-5 py-4">
        <h3 className="text-sm font-semibold text-foreground">Active FX Bureaus</h3>
        <p className="text-xs text-muted-foreground">GPS-verified locations across Liberia</p>
      </div>
      
      <div className="p-5">
        {/* Simplified map representation */}
        <div className="relative h-40 rounded-lg bg-secondary/30 border border-border mb-4 overflow-hidden">
          <div className="absolute inset-0 opacity-20">
            <svg viewBox="0 0 200 120" className="w-full h-full">
              <path 
                d="M20,60 Q50,20 100,40 T180,50 Q190,80 150,90 T50,85 Q10,80 20,60" 
                fill="none" 
                stroke="hsl(174, 72%, 46%)" 
                strokeWidth="1"
              />
            </svg>
          </div>
          {/* Map markers */}
          <div className="absolute top-1/4 left-1/4 flex items-center justify-center">
            <span className="absolute h-8 w-8 rounded-full bg-success/20 animate-ping" />
            <MapPin className="h-5 w-5 text-success relative z-10" />
          </div>
          <div className="absolute top-1/2 left-1/2 flex items-center justify-center">
            <span className="absolute h-8 w-8 rounded-full bg-success/20 animate-ping" style={{ animationDelay: '0.5s' }} />
            <MapPin className="h-5 w-5 text-success relative z-10" />
          </div>
          <div className="absolute top-1/3 right-1/4 flex items-center justify-center">
            <span className="absolute h-8 w-8 rounded-full bg-destructive/20 animate-ping" style={{ animationDelay: '1s' }} />
            <MapPin className="h-5 w-5 text-destructive relative z-10" />
          </div>
          <div className="absolute bottom-1/4 right-1/3">
            <MapPin className="h-5 w-5 text-muted-foreground" />
          </div>
        </div>

        {/* Bureau list */}
        <div className="space-y-2">
          {bureaus.map((bureau) => (
            <div key={bureau.name} className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-secondary/30 transition-colors">
              <div className="flex items-center gap-3">
                <span className={`h-2 w-2 rounded-full ${statusColors[bureau.status]}`} />
                <div>
                  <p className="text-sm font-medium text-foreground">{bureau.name}</p>
                  <p className="text-xs text-muted-foreground">{bureau.location}</p>
                </div>
              </div>
              <span className="text-xs font-mono text-muted-foreground">{bureau.transactions} txns</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
