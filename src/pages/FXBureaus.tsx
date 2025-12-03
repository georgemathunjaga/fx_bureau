import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { 
  Building2, 
  Plus, 
  MapPin, 
  Phone, 
  Mail, 
  Shield, 
  Users, 
  MoreVertical,
  Eye,
  Edit,
  Trash2,
  CheckCircle2,
  Clock,
  XCircle,
  ArrowLeft
} from "lucide-react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { getBureaus, OnboardedBureau } from "@/lib/bureauStore";
import { BureauDetailSheet } from "@/components/bureaus/BureauDetailSheet";
import { BureauTradingView } from "@/components/bureaus/BureauTradingView";
import { cn } from "@/lib/utils";

export default function FXBureaus() {
  const navigate = useNavigate();
  const [bureaus, setBureaus] = useState<OnboardedBureau[]>([]);
  const [selectedBureau, setSelectedBureau] = useState<OnboardedBureau | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [sheetMode, setSheetMode] = useState<"view" | "edit">("view");
  const [showTradingView, setShowTradingView] = useState(false);

  useEffect(() => {
    setBureaus(getBureaus());
  }, []);

  const refreshBureaus = () => {
    setBureaus(getBureaus());
  };

  const handleBureauClick = (bureau: OnboardedBureau) => {
    setSelectedBureau(bureau);
    setShowTradingView(true);
  };

  const handleCloseTradingView = () => {
    setShowTradingView(false);
    setSelectedBureau(null);
  };

  const handleViewDetails = (bureau: OnboardedBureau) => {
    setSelectedBureau(bureau);
    setSheetMode("view");
    setSheetOpen(true);
  };

  const handleEditBureau = (bureau: OnboardedBureau) => {
    setSelectedBureau(bureau);
    setSheetMode("edit");
    setSheetOpen(true);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "active":
        return <CheckCircle2 className="h-4 w-4 text-success" />;
      case "pending":
        return <Clock className="h-4 w-4 text-warning" />;
      case "suspended":
        return <XCircle className="h-4 w-4 text-destructive" />;
      default:
        return null;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, string> = {
      active: "bg-success/20 text-success border-success/30",
      pending: "bg-warning/20 text-warning border-warning/30",
      suspended: "bg-destructive/20 text-destructive border-destructive/30",
    };
    return variants[status] || "";
  };

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="pl-64">
        <Header />
        <main className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-foreground">FX Bureaus</h1>
              <p className="text-sm text-muted-foreground">
                Manage licensed foreign exchange bureaus registered on the platform
              </p>
            </div>
            <Button onClick={() => navigate("/onboarding")}>
              <Plus className="h-4 w-4 mr-2" />
              Onboard New Bureau
            </Button>
          </div>

          {/* Stats */}
          <div className="grid gap-4 md:grid-cols-4 mb-6">
            <Card className="p-4 border-border bg-card">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-primary/20 flex items-center justify-center">
                  <Building2 className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{bureaus.length}</p>
                  <p className="text-xs text-muted-foreground">Total Bureaus</p>
                </div>
              </div>
            </Card>
            <Card className="p-4 border-border bg-card">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-success/20 flex items-center justify-center">
                  <CheckCircle2 className="h-5 w-5 text-success" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">
                    {bureaus.filter((b) => b.status === "active").length}
                  </p>
                  <p className="text-xs text-muted-foreground">Active</p>
                </div>
              </div>
            </Card>
            <Card className="p-4 border-border bg-card">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-warning/20 flex items-center justify-center">
                  <Clock className="h-5 w-5 text-warning" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">
                    {bureaus.filter((b) => b.status === "pending").length}
                  </p>
                  <p className="text-xs text-muted-foreground">Pending</p>
                </div>
              </div>
            </Card>
            <Card className="p-4 border-border bg-card">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-chart-1/20 flex items-center justify-center">
                  <Shield className="h-5 w-5 text-chart-1" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">
                    {bureaus.filter((b) => b.licenseCategory === "A").length}
                  </p>
                  <p className="text-xs text-muted-foreground">Category A</p>
                </div>
              </div>
            </Card>
          </div>

          {/* Trading View or Bureau List */}
          {showTradingView && selectedBureau ? (
            <div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleCloseTradingView}
                className="mb-4"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Bureaus
              </Button>
              <BureauTradingView bureau={selectedBureau} onClose={handleCloseTradingView} />
            </div>
          ) : bureaus.length === 0 ? (
            <Card className="p-12 border-border bg-card text-center">
              <div className="flex flex-col items-center gap-4">
                <div className="h-16 w-16 rounded-full bg-secondary flex items-center justify-center">
                  <Building2 className="h-8 w-8 text-muted-foreground" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-foreground">No Bureaus Registered</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Start by onboarding your first licensed FX bureau
                  </p>
                </div>
                <Button onClick={() => navigate("/onboarding")} className="mt-2">
                  <Plus className="h-4 w-4 mr-2" />
                  Onboard First Bureau
                </Button>
              </div>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {bureaus.map((bureau) => (
                <Card 
                  key={bureau.id} 
                  className={cn(
                    "border-border bg-card overflow-hidden cursor-pointer transition-all duration-200",
                    "hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5",
                    selectedBureau?.id === bureau.id && showTradingView && "ring-2 ring-primary border-primary"
                  )}
                  onClick={() => handleBureauClick(bureau)}
                >
                  {/* Header */}
                  <div className="p-4 border-b border-border">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                          <Building2 className="h-6 w-6 text-primary" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-foreground">
                            {bureau.entityDetails.businessName}
                          </h3>
                          <p className="text-xs text-muted-foreground">
                            {bureau.entityType === "fx_bureau" ? "FX Bureau" : "MNO"}
                          </p>
                        </div>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={(e) => {
                            e.stopPropagation();
                            handleViewDetails(bureau);
                          }}>
                            <Eye className="h-4 w-4 mr-2" />
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={(e) => {
                            e.stopPropagation();
                            handleEditBureau(bureau);
                          }}>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem 
                            className="text-destructive"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedBureau(bureau);
                              setSheetMode("view");
                              setSheetOpen(true);
                            }}
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>

                  {/* Body */}
                  <div className="p-4 space-y-3">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <MapPin className="h-4 w-4" />
                      <span className="truncate">
                        {bureau.entityDetails.county}, Liberia
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Mail className="h-4 w-4" />
                      <span className="truncate">{bureau.entityDetails.contactEmail}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Phone className="h-4 w-4" />
                      <span>{bureau.entityDetails.contactPhone}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Users className="h-4 w-4" />
                      <span>{bureau.directors.length} Director(s)</span>
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="p-4 border-t border-border bg-secondary/30 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(bureau.status)}
                      <Badge 
                        variant="outline" 
                        className={cn("capitalize", getStatusBadge(bureau.status))}
                      >
                        {bureau.status}
                      </Badge>
                    </div>
                    <Badge variant="outline" className="bg-primary/10 text-primary border-primary/30">
                      Category {bureau.licenseCategory}
                    </Badge>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </main>
      </div>

      {/* Bureau Detail Sheet */}
      <BureauDetailSheet
        bureau={selectedBureau}
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        onUpdate={refreshBureaus}
        mode={sheetMode}
        onModeChange={setSheetMode}
      />
    </div>
  );
}
