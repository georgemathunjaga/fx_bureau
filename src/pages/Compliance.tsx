import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { ComplianceInterventionPanel } from "@/components/compliance/ComplianceInterventionPanel";
import { TrainingPortal } from "@/components/compliance/TrainingPortal";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Shield, GraduationCap } from "lucide-react";

export default function Compliance() {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="pl-64">
        <Header />
        <main className="p-6">
          {/* Page Title */}
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-foreground">Compliance & Training</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Real-time compliance monitoring, intervention tools, and operator training
            </p>
          </div>

          <Tabs defaultValue="intervention" className="space-y-6">
            <TabsList className="bg-secondary/50 border border-border">
              <TabsTrigger value="intervention" className="gap-2">
                <Shield className="h-4 w-4" />
                CBL Intervention
              </TabsTrigger>
              <TabsTrigger value="training" className="gap-2">
                <GraduationCap className="h-4 w-4" />
                Training Portal
              </TabsTrigger>
            </TabsList>

            <TabsContent value="intervention">
              <ComplianceInterventionPanel />
            </TabsContent>

            <TabsContent value="training">
              <TrainingPortal />
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  );
}
