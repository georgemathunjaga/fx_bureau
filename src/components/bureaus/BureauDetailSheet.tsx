import { useState } from "react";
import { 
  Building2, 
  MapPin, 
  Phone, 
  Mail, 
  Users, 
  Shield, 
  Key,
  Calendar,
  Save,
  Trash2,
  Edit,
  X,
  BarChart3
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { OnboardedBureau, updateBureau, deleteBureau } from "@/lib/bureauStore";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { BureauOperationalDashboard } from "./BureauOperationalDashboard";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface BureauDetailSheetProps {
  bureau: OnboardedBureau | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdate: () => void;
  mode: "view" | "edit";
  onModeChange: (mode: "view" | "edit") => void;
}

export function BureauDetailSheet({ 
  bureau, 
  open, 
  onOpenChange, 
  onUpdate,
  mode,
  onModeChange
}: BureauDetailSheetProps) {
  const { toast } = useToast();
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [editData, setEditData] = useState<Partial<OnboardedBureau["entityDetails"]>>({});

  if (!bureau) return null;

  const handleEdit = () => {
    setEditData({ ...bureau.entityDetails });
    onModeChange("edit");
  };

  const handleSave = () => {
    updateBureau(bureau.id, {
      entityDetails: { ...bureau.entityDetails, ...editData }
    });
    toast({
      title: "Bureau Updated",
      description: "Bureau information has been saved successfully.",
    });
    onModeChange("view");
    onUpdate();
  };

  const handleDelete = () => {
    deleteBureau(bureau.id);
    toast({
      title: "Bureau Deleted",
      description: `${bureau.entityDetails.businessName} has been removed.`,
    });
    setShowDeleteDialog(false);
    onOpenChange(false);
    onUpdate();
  };

  const handleStatusChange = (status: "active" | "pending" | "suspended") => {
    updateBureau(bureau.id, { status });
    toast({
      title: "Status Updated",
      description: `Bureau status changed to ${status}.`,
    });
    onUpdate();
  };

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent className="w-full sm:max-w-2xl lg:max-w-4xl overflow-y-auto">
          <SheetHeader>
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                <Building2 className="h-6 w-6 text-primary" />
              </div>
              <div className="flex-1">
                <SheetTitle>{bureau.entityDetails.businessName}</SheetTitle>
                <SheetDescription>
                  {bureau.entityType === "fx_bureau" ? "Licensed FX Bureau" : "Mobile Network Operator"}
                </SheetDescription>
              </div>
            </div>
          </SheetHeader>

          <div className="mt-6 space-y-6">
            {/* Status & Actions Bar */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Select 
                  value={bureau.status} 
                  onValueChange={(v) => handleStatusChange(v as "active" | "pending" | "suspended")}
                >
                  <SelectTrigger className="w-[130px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="suspended">Suspended</SelectItem>
                  </SelectContent>
                </Select>
                <Badge variant="outline" className="bg-primary/10 text-primary border-primary/30">
                  Category {bureau.licenseCategory}
                </Badge>
              </div>
              <div className="flex items-center gap-2">
                {mode === "view" ? (
                  <Button variant="outline" size="sm" onClick={handleEdit}>
                    <Edit className="h-4 w-4 mr-1" />
                    Edit
                  </Button>
                ) : (
                  <Button variant="outline" size="sm" onClick={() => onModeChange("view")}>
                    <X className="h-4 w-4 mr-1" />
                    Cancel
                  </Button>
                )}
                <Button 
                  variant="destructive" 
                  size="sm"
                  onClick={() => setShowDeleteDialog(true)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <Tabs defaultValue="details" className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="details">Details</TabsTrigger>
                <TabsTrigger value="directors">Directors</TabsTrigger>
                <TabsTrigger value="access">Access</TabsTrigger>
                <TabsTrigger value="operations" className="gap-1">
                  <BarChart3 className="h-3 w-3" />
                  Ops
                </TabsTrigger>
              </TabsList>

              <TabsContent value="details" className="mt-4 space-y-4">
                {mode === "view" ? (
                  <>
                    <Card className="p-4 space-y-3">
                      <h4 className="text-sm font-semibold text-foreground">Business Information</h4>
                      <div className="grid gap-3">
                        <div className="flex items-center gap-2 text-sm">
                          <Building2 className="h-4 w-4 text-muted-foreground" />
                          <span className="text-muted-foreground">Registration:</span>
                          <span className="text-foreground">{bureau.entityDetails.registrationNumber}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <Shield className="h-4 w-4 text-muted-foreground" />
                          <span className="text-muted-foreground">CBL License:</span>
                          <span className="text-foreground">{bureau.entityDetails.licenseNumber}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <span className="text-muted-foreground">License Expiry:</span>
                          <span className="text-foreground">{bureau.entityDetails.licenseExpiryDate}</span>
                        </div>
                      </div>
                    </Card>

                    <Card className="p-4 space-y-3">
                      <h4 className="text-sm font-semibold text-foreground">Contact Information</h4>
                      <div className="grid gap-3">
                        <div className="flex items-center gap-2 text-sm">
                          <MapPin className="h-4 w-4 text-muted-foreground" />
                          <span className="text-foreground">{bureau.entityDetails.businessAddress}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <MapPin className="h-4 w-4 text-muted-foreground" />
                          <span className="text-muted-foreground">County:</span>
                          <span className="text-foreground">{bureau.entityDetails.county}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <Mail className="h-4 w-4 text-muted-foreground" />
                          <span className="text-foreground">{bureau.entityDetails.contactEmail}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <Phone className="h-4 w-4 text-muted-foreground" />
                          <span className="text-foreground">{bureau.entityDetails.contactPhone}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <Users className="h-4 w-4 text-muted-foreground" />
                          <span className="text-muted-foreground">Contact:</span>
                          <span className="text-foreground">{bureau.entityDetails.primaryContact}</span>
                        </div>
                      </div>
                    </Card>

                    <Card className="p-4 space-y-3">
                      <h4 className="text-sm font-semibold text-foreground">Transaction Limits (USD)</h4>
                      <div className="grid grid-cols-3 gap-4">
                        <div className="text-center p-3 rounded-lg bg-secondary/50">
                          <p className="text-lg font-bold text-foreground">${Number(bureau.transactionLimits.dailyLimit).toLocaleString()}</p>
                          <p className="text-xs text-muted-foreground">Daily</p>
                        </div>
                        <div className="text-center p-3 rounded-lg bg-secondary/50">
                          <p className="text-lg font-bold text-foreground">${Number(bureau.transactionLimits.singleTransactionLimit).toLocaleString()}</p>
                          <p className="text-xs text-muted-foreground">Per Transaction</p>
                        </div>
                        <div className="text-center p-3 rounded-lg bg-secondary/50">
                          <p className="text-lg font-bold text-foreground">${Number(bureau.transactionLimits.monthlyVolume).toLocaleString()}</p>
                          <p className="text-xs text-muted-foreground">Monthly</p>
                        </div>
                      </div>
                    </Card>
                  </>
                ) : (
                  <Card className="p-4 space-y-4">
                    <h4 className="text-sm font-semibold text-foreground">Edit Business Information</h4>
                    <div className="space-y-3">
                      <div className="space-y-1">
                        <Label>Business Name</Label>
                        <Input 
                          value={editData.businessName || ""} 
                          onChange={(e) => setEditData({...editData, businessName: e.target.value})}
                        />
                      </div>
                      <div className="space-y-1">
                        <Label>Contact Email</Label>
                        <Input 
                          value={editData.contactEmail || ""} 
                          onChange={(e) => setEditData({...editData, contactEmail: e.target.value})}
                        />
                      </div>
                      <div className="space-y-1">
                        <Label>Contact Phone</Label>
                        <Input 
                          value={editData.contactPhone || ""} 
                          onChange={(e) => setEditData({...editData, contactPhone: e.target.value})}
                        />
                      </div>
                      <div className="space-y-1">
                        <Label>Primary Contact</Label>
                        <Input 
                          value={editData.primaryContact || ""} 
                          onChange={(e) => setEditData({...editData, primaryContact: e.target.value})}
                        />
                      </div>
                      <div className="space-y-1">
                        <Label>Business Address</Label>
                        <Input 
                          value={editData.businessAddress || ""} 
                          onChange={(e) => setEditData({...editData, businessAddress: e.target.value})}
                        />
                      </div>
                      <Button onClick={handleSave} className="w-full">
                        <Save className="h-4 w-4 mr-2" />
                        Save Changes
                      </Button>
                    </div>
                  </Card>
                )}
              </TabsContent>

              <TabsContent value="directors" className="mt-4 space-y-3">
                {bureau.directors.map((director, index) => (
                  <Card key={director.id} className="p-4">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center">
                        <Users className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{director.fullName}</p>
                        <p className="text-sm text-muted-foreground">{director.position}</p>
                      </div>
                    </div>
                    <div className="grid gap-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">ID Type:</span>
                        <span className="text-foreground capitalize">{director.idType.replace("_", " ")}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">ID Number:</span>
                        <span className="text-foreground font-mono">{director.nationalId}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Nationality:</span>
                        <span className="text-foreground">{director.nationality}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Date of Birth:</span>
                        <span className="text-foreground">{director.dateOfBirth}</span>
                      </div>
                    </div>
                  </Card>
                ))}
              </TabsContent>

              <TabsContent value="access" className="mt-4 space-y-4">
                <Card className="p-4 space-y-3">
                  <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
                    <Key className="h-4 w-4 text-primary" />
                    API Credentials
                  </h4>
                  <div className="p-3 rounded-lg bg-secondary/50 font-mono text-sm">
                    {bureau.apiKey}
                  </div>
                </Card>

                <Card className="p-4 space-y-3">
                  <h4 className="text-sm font-semibold text-foreground">Permissions</h4>
                  <div className="space-y-2">
                    {bureau.permissions.filter(p => p.enabled).map((permission) => (
                      <div 
                        key={permission.id} 
                        className="flex items-center gap-2 text-sm p-2 rounded-lg bg-success/10"
                      >
                        <div className="h-2 w-2 rounded-full bg-success" />
                        <span className="text-foreground">{permission.label}</span>
                      </div>
                    ))}
                  </div>
                </Card>

                <Card className="p-4 space-y-2">
                  <h4 className="text-sm font-semibold text-foreground">Onboarding Info</h4>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Onboarded:</span>
                    <span className="text-foreground">
                      {new Date(bureau.onboardedAt).toLocaleDateString()}
                    </span>
                  </div>
                </Card>
              </TabsContent>

              <TabsContent value="operations" className="mt-4">
                <BureauOperationalDashboard bureau={bureau} />
              </TabsContent>
            </Tabs>
          </div>
        </SheetContent>
      </Sheet>

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Bureau</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete {bureau.entityDetails.businessName}? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
