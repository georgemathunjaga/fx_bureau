import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { 
  Users, 
  Building2, 
  Smartphone, 
  Shield, 
  MapPin, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  AlertTriangle,
  Upload,
  FileText,
  Fingerprint,
  UserCheck,
  Settings,
  RefreshCw,
  Eye,
  Edit,
  MoreVertical,
  Search,
  Filter,
  Plus,
  ArrowRight,
  Loader2,
  Globe,
  Key,
  Lock,
  Wifi,
  ChevronRight,
  History,
  Download,
  Trash2
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Progress } from "@/components/ui/progress";
import { AuditTrailPanel } from "@/components/backoffice/AuditTrailPanel";
import { RoleManagementDialog } from "@/components/backoffice/RoleManagementDialog";
import { ExportButton } from "@/components/backoffice/ExportButton";
import { OnboardingDetailPanel } from "@/components/backoffice/OnboardingDetailPanel";
import { getRoles, deleteRole, Role, availablePermissions } from "@/lib/roleStore";
import { addAuditLog } from "@/lib/auditStore";
import { getBureaus, OnboardedBureau } from "@/lib/bureauStore";
import { AuthorizedUser, UserStatus, getAuthorizedUsers, addAuthorizedUser } from "@/lib/userStore";
import { toast } from "sonner";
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

// Sample data
type OnboardingEntity = {
  id: string;
  name: string;
  type: string;
  stage: string;
  progress: number;
  daysInQueue: number;
  assignedTo: string;
};

const initialOnboardingPipeline: OnboardingEntity[] = [
  { id: "ONB-001", name: "Monrovia Exchange Ltd", type: "FX Bureau", stage: "NIR Validation", progress: 60, daysInQueue: 2, assignedTo: "John Doe" },
  { id: "ONB-002", name: "MTN Mobile Money", type: "MNO", stage: "AML Check", progress: 80, daysInQueue: 1, assignedTo: "Jane Smith" },
  { id: "ONB-003", name: "Quick Cash FX", type: "FX Bureau", stage: "License Review", progress: 30, daysInQueue: 5, assignedTo: "Mike Johnson" },
  { id: "ONB-004", name: "Orange Money Liberia", type: "MNO", stage: "Role Assignment", progress: 90, daysInQueue: 1, assignedTo: "Sarah Brown" },
  { id: "ONB-005", name: "City Currency Exchange", type: "FX Bureau", stage: "Document Upload", progress: 15, daysInQueue: 3, assignedTo: "John Doe" },
];

const directors = [
  { id: "DIR-001", name: "James K. Williams", role: "Managing Director", nirStatus: "validated", biometric: "verified", nationalId: "LIB-2024-001234" },
  { id: "DIR-002", name: "Mary T. Johnson", role: "Operations Director", nirStatus: "pending", biometric: "pending", nationalId: "LIB-2024-005678" },
  { id: "DIR-003", name: "Robert A. Brown", role: "Compliance Officer", nirStatus: "validated", biometric: "verified", nationalId: "LIB-2024-009012" },
];

const defaultAuthorizedUsers: AuthorizedUser[] = [
  { id: "USR-001", name: "John Smith", role: "Operator", permissions: ["execute_trades", "view_rates"], status: "active", lastLogin: "Today, 14:32" },
  { id: "USR-002", name: "Alice Brown", role: "Manager", permissions: ["execute_trades", "view_rates", "manage_users", "view_reports"], status: "active", lastLogin: "Today, 10:15" },
  { id: "USR-003", name: "Bob Wilson", role: "Viewer", permissions: ["view_rates", "view_reports"], status: "inactive", lastLogin: "Dec 1, 2024" },
];

export default function BackOffice() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [geoThreshold, setGeoThreshold] = useState([100]); // meters
  const [selectedBureau, setSelectedBureau] = useState<string | null>(null);
  
  // Filter states
  const [entityTypeFilter, setEntityTypeFilter] = useState("all");
  const [stageFilter, setStageFilter] = useState("all-stages");
  const [statusFilter, setStatusFilter] = useState("all");
  const [locationFilter, setLocationFilter] = useState("all");
  
  // Role management
  const [roles, setRoles] = useState<Role[]>([]);
  const [roleDialogOpen, setRoleDialogOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [deleteRoleDialogOpen, setDeleteRoleDialogOpen] = useState(false);
  const [roleToDelete, setRoleToDelete] = useState<Role | null>(null);
  const [users, setUsers] = useState<AuthorizedUser[]>([]);
  const [showAddUserForm, setShowAddUserForm] = useState(false);
  const [newUserName, setNewUserName] = useState("");
  const [newUserRoleId, setNewUserRoleId] = useState<string>("");
  const [newUserStatus, setNewUserStatus] = useState<UserStatus>("active");
  
  // Bureaus from store
  const [bureaus, setBureaus] = useState<OnboardedBureau[]>([]);
  
  // Onboarding pipeline state
  const [onboardingPipeline, setOnboardingPipeline] = useState<OnboardingEntity[]>(initialOnboardingPipeline);
  const [selectedPipelineEntity, setSelectedPipelineEntity] = useState<OnboardingEntity | null>(null);

  useEffect(() => {
    const loadedRoles = getRoles();
    setRoles(loadedRoles);
    setBureaus(getBureaus());

    const storedUsers = getAuthorizedUsers();
    if (storedUsers.length > 0) {
      setUsers(storedUsers);
    } else {
      // Seed with defaults for initial experience
      setUsers(defaultAuthorizedUsers);
      defaultAuthorizedUsers.forEach((u) => {
        addAuthorizedUser({
          name: u.name,
          role: u.role,
          permissions: u.permissions,
          status: u.status as UserStatus,
        });
      });
    }

    if (loadedRoles.length > 0) {
      setNewUserRoleId(loadedRoles[0].id);
    }
  }, []);

  const refreshRoles = () => {
    setRoles(getRoles());
  };

  const handleDeleteRole = () => {
    if (roleToDelete) {
      deleteRole(roleToDelete.id);
      addAuditLog({
        action: "delete",
        entityType: "role",
        entityId: roleToDelete.id,
        entityName: roleToDelete.name,
        performedBy: "CBL Supervisor",
        details: `Deleted role "${roleToDelete.name}"`,
      });
      toast.success(`Role "${roleToDelete.name}" deleted`);
      refreshRoles();
      setDeleteRoleDialogOpen(false);
      setRoleToDelete(null);
    }
  };

  const handleEditRole = (role: Role) => {
    setEditingRole(role);
    setRoleDialogOpen(true);
  };

  const handleNewRole = () => {
    setEditingRole(null);
    setRoleDialogOpen(true);
  };

  const handleCreateUser = () => {
    const trimmedName = newUserName.trim();
    if (!trimmedName || !newUserRoleId) {
      toast.error("Enter user name and select a role");
      return;
    }

    const role = roles.find((r) => r.id === newUserRoleId);
    if (!role) {
      toast.error("Selected role not found");
      return;
    }

    const created = addAuthorizedUser({
      name: trimmedName,
      role: role.name,
      permissions: role.permissions,
      status: newUserStatus,
    });

    setUsers((prev) => [...prev, created]);
    setShowAddUserForm(false);
    setNewUserName("");
    setNewUserStatus("active");
    if (roles.length > 0) {
      setNewUserRoleId(roles[0].id);
    }
    toast.success(`User "${created.name}" added`);
  };

  // Combined active bureaus (from store + sample)
  const activeBureaus = useMemo(() => {
    const stored = bureaus.map((b) => ({
      id: b.id,
      name: b.entityDetails.businessName,
      location: b.entityDetails.county,
      status: b.status === "active" ? "active" : b.status === "pending" ? "warning" : "suspended",
      lastSync: "Just now",
      transactions: Math.floor(Math.random() * 2000),
      compliance: 90 + Math.random() * 10,
      isOnboarded: true,
    }));

    const sample = [
      { id: "BUR-001", name: "Metro FX Bureau", location: "Monrovia", status: "active", lastSync: "2 min ago", transactions: 1247, compliance: 98.5, isOnboarded: false },
      { id: "BUR-002", name: "Global Exchange", location: "Buchanan", status: "active", lastSync: "5 min ago", transactions: 892, compliance: 96.2, isOnboarded: false },
      { id: "BUR-003", name: "Fast Money FX", location: "Gbarnga", status: "warning", lastSync: "15 min ago", transactions: 654, compliance: 89.1, isOnboarded: false },
      { id: "BUR-004", name: "Liberty Currency", location: "Monrovia", status: "active", lastSync: "1 min ago", transactions: 2103, compliance: 99.2, isOnboarded: false },
    ];

    return [...stored, ...sample];
  }, [bureaus]);

  // Filtered data
  const filteredPipeline = useMemo(() => {
    return onboardingPipeline.filter((entity) => {
      const matchesSearch = 
        entity.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        entity.id.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesType = entityTypeFilter === "all" || 
        (entityTypeFilter === "bureau" && entity.type === "FX Bureau") ||
        (entityTypeFilter === "mno" && entity.type === "MNO");
      const matchesStage = stageFilter === "all-stages" || 
        entity.stage.toLowerCase().replace(" ", "-") === stageFilter.toLowerCase();
      return matchesSearch && matchesType && matchesStage;
    });
  }, [searchTerm, entityTypeFilter, stageFilter]);

  const filteredBureaus = useMemo(() => {
    return activeBureaus.filter((bureau) => {
      const matchesSearch = 
        bureau.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        bureau.id.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === "all" || bureau.status === statusFilter;
      const matchesLocation = locationFilter === "all" || bureau.location === locationFilter;
      return matchesSearch && matchesStatus && matchesLocation;
    });
  }, [activeBureaus, searchTerm, statusFilter, locationFilter]);

  const uniqueLocations = useMemo(() => {
    return [...new Set(activeBureaus.map((b) => b.location))];
  }, [activeBureaus]);

  const handleBureauClick = (bureau: typeof activeBureaus[0]) => {
    addAuditLog({
      action: "view",
      entityType: "bureau",
      entityId: bureau.id,
      entityName: bureau.name,
      performedBy: "CBL Supervisor",
      details: `Viewed bureau details`,
    });
    
    if (bureau.isOnboarded) {
      navigate("/fx-bureaus");
    } else {
      toast.info(`Viewing ${bureau.name} - Sample bureau`);
    }
  };

  const handlePipelineEntityClick = (entity: OnboardingEntity) => {
    setSelectedPipelineEntity(entity);
    addAuditLog({
      action: "view",
      entityType: "onboarding",
      entityId: entity.id,
      entityName: entity.name,
      performedBy: "CBL Supervisor",
      details: `Viewed onboarding entity details`,
    });
  };

  const handleStageChange = (entityId: string, newStage: string) => {
    setOnboardingPipeline((prev) =>
      prev.map((entity) =>
        entity.id === entityId
          ? { ...entity, stage: newStage, progress: getProgressForStage(newStage) }
          : entity
      )
    );
    setSelectedPipelineEntity((prev) =>
      prev && prev.id === entityId
        ? { ...prev, stage: newStage, progress: getProgressForStage(newStage) }
        : prev
    );
    addAuditLog({
      action: "update",
      entityType: "onboarding",
      entityId: entityId,
      entityName: onboardingPipeline.find((e) => e.id === entityId)?.name || entityId,
      performedBy: "CBL Supervisor",
      details: `Updated onboarding stage to "${newStage}"`,
    });
  };

  const getProgressForStage = (stage: string): number => {
    const stageProgress: Record<string, number> = {
      "Document Upload": 15,
      "License Review": 30,
      "NIR Validation": 50,
      "AML Check": 70,
      "Role Assignment": 85,
      "Hub Sync": 100,
    };
    return stageProgress[stage] || 0;
  };

  const stageColors: Record<string, string> = {
    "Document Upload": "bg-muted text-muted-foreground",
    "License Review": "bg-chart-3/10 text-chart-3",
    "NIR Validation": "bg-primary/10 text-primary",
    "AML Check": "bg-warning/10 text-warning",
    "Role Assignment": "bg-success/10 text-success",
  };

  // Export data formatters
  const pipelineExportData = filteredPipeline.map((e) => ({
    ID: e.id,
    Name: e.name,
    Type: e.type,
    Stage: e.stage,
    Progress: `${e.progress}%`,
    DaysInQueue: e.daysInQueue,
    AssignedTo: e.assignedTo,
  }));

  const bureausExportData = filteredBureaus.map((b) => ({
    ID: b.id,
    Name: b.name,
    Location: b.location,
    Status: b.status,
    LastSync: b.lastSync,
    Transactions: b.transactions,
    ComplianceScore: `${b.compliance.toFixed(1)}%`,
  }));

  const rolesExportData = roles.map((r) => ({
    ID: r.id,
    Name: r.name,
    Description: r.description,
    Permissions: r.permissions.join("; "),
    CreatedAt: r.createdAt,
    UpdatedAt: r.updatedAt,
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Back Office</h1>
          <p className="text-sm text-muted-foreground">Entity onboarding, credential management & compliance oversight</p>
        </div>
        <Button className="bg-primary text-primary-foreground hover:bg-primary/90" onClick={() => navigate("/onboarding")}>
          <Plus className="h-4 w-4 mr-2" />
          New Onboarding
        </Button>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-4 gap-4">
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Active Bureaus</p>
              <p className="text-2xl font-bold font-mono text-foreground">{activeBureaus.filter(b => b.status === "active").length}</p>
            </div>
            <div className="h-10 w-10 rounded-lg bg-success/10 flex items-center justify-center">
              <Building2 className="h-5 w-5 text-success" />
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-2">Connected to trading hub</p>
        </div>

        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Active MNOs</p>
              <p className="text-2xl font-bold font-mono text-foreground">3</p>
            </div>
            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Smartphone className="h-5 w-5 text-primary" />
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-2">Integrated operators</p>
        </div>

        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Pending Onboarding</p>
              <p className="text-2xl font-bold font-mono text-warning">{onboardingPipeline.length}</p>
            </div>
            <div className="h-10 w-10 rounded-lg bg-warning/10 flex items-center justify-center">
              <Clock className="h-5 w-5 text-warning" />
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-2">In validation pipeline</p>
        </div>

        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">System Roles</p>
              <p className="text-2xl font-bold font-mono text-foreground">{roles.length}</p>
            </div>
            <div className="h-10 w-10 rounded-lg bg-chart-4/10 flex items-center justify-center">
              <Shield className="h-5 w-5 text-chart-4" />
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-2">Configured roles</p>
        </div>
      </div>

      {/* Main Tabs */}
      <Tabs defaultValue="pipeline" className="space-y-6">
        <TabsList className="bg-secondary/50 border border-border p-1">
          <TabsTrigger value="pipeline" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            <Users className="h-4 w-4 mr-2" />
            Onboarding Pipeline
          </TabsTrigger>
          <TabsTrigger value="verification" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            <Fingerprint className="h-4 w-4 mr-2" />
            NIR Verification
          </TabsTrigger>
          <TabsTrigger value="roles" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            <Shield className="h-4 w-4 mr-2" />
            Role Management
          </TabsTrigger>
          <TabsTrigger value="active" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            <Wifi className="h-4 w-4 mr-2" />
            Active Entities
          </TabsTrigger>
          <TabsTrigger value="audit" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            <History className="h-4 w-4 mr-2" />
            Audit Trail
          </TabsTrigger>
        </TabsList>

        {/* Onboarding Pipeline Tab */}
        <TabsContent value="pipeline" className="space-y-6">
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Search by name or ID..." 
                className="pl-10 bg-secondary border-border"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Select value={entityTypeFilter} onValueChange={setEntityTypeFilter}>
              <SelectTrigger className="w-40 bg-secondary border-border">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Entity Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="bureau">FX Bureaus</SelectItem>
                <SelectItem value="mno">MNOs</SelectItem>
              </SelectContent>
            </Select>
            <Select value={stageFilter} onValueChange={setStageFilter}>
              <SelectTrigger className="w-40 bg-secondary border-border">
                <SelectValue placeholder="Stage" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all-stages">All Stages</SelectItem>
                <SelectItem value="document-upload">Document Upload</SelectItem>
                <SelectItem value="license-review">License Review</SelectItem>
                <SelectItem value="nir-validation">NIR Validation</SelectItem>
                <SelectItem value="aml-check">AML Check</SelectItem>
                <SelectItem value="role-assignment">Role Assignment</SelectItem>
              </SelectContent>
            </Select>
            <ExportButton data={pipelineExportData} filename="onboarding-pipeline" entityType="bureau" />
          </div>

          {/* Pipeline Table */}
          <div className="rounded-xl border border-border bg-card">
            <Table>
              <TableHeader>
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="text-muted-foreground">ID</TableHead>
                  <TableHead className="text-muted-foreground">Entity Name</TableHead>
                  <TableHead className="text-muted-foreground">Type</TableHead>
                  <TableHead className="text-muted-foreground">Current Stage</TableHead>
                  <TableHead className="text-muted-foreground">Progress</TableHead>
                  <TableHead className="text-muted-foreground">Days in Queue</TableHead>
                  <TableHead className="text-muted-foreground">Assigned To</TableHead>
                  <TableHead className="text-muted-foreground"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPipeline.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                      No entities found matching your filters
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredPipeline.map((entity) => (
                    <TableRow 
                      key={entity.id} 
                      className={`border-border cursor-pointer hover:bg-secondary/50 transition-colors ${selectedPipelineEntity?.id === entity.id ? "bg-secondary/50" : ""}`}
                      onClick={() => handlePipelineEntityClick(entity)}
                    >
                      <TableCell className="font-mono text-xs text-foreground">{entity.id}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-lg bg-secondary flex items-center justify-center">
                            {entity.type === "FX Bureau" ? (
                              <Building2 className="h-4 w-4 text-primary" />
                            ) : (
                              <Smartphone className="h-4 w-4 text-success" />
                            )}
                          </div>
                          <span className="font-medium text-foreground">{entity.name}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={entity.type === "FX Bureau" ? "bg-primary/10 text-primary border-primary/20" : "bg-success/10 text-success border-success/20"}>
                          {entity.type}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={stageColors[entity.stage]}>
                          {entity.stage}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2 w-32">
                          <Progress value={entity.progress} className="h-2" />
                          <span className="text-xs font-mono text-muted-foreground">{entity.progress}%</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className={`font-mono ${entity.daysInQueue > 3 ? "text-destructive" : "text-muted-foreground"}`}>
                          {entity.daysInQueue}d
                        </span>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{entity.assignedTo}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Button variant="ghost" size="sm" className="h-7 px-2" onClick={(e) => { e.stopPropagation(); handlePipelineEntityClick(entity); }}>
                            <Eye className="h-3 w-3" />
                          </Button>
                          <Button variant="ghost" size="sm" className="h-7 px-2 text-primary" onClick={(e) => { e.stopPropagation(); handlePipelineEntityClick(entity); }}>
                            <ArrowRight className="h-3 w-3" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {/* Detail Panel */}
          {selectedPipelineEntity && (
            <OnboardingDetailPanel
              entity={selectedPipelineEntity}
              onClose={() => setSelectedPipelineEntity(null)}
              onStageChange={handleStageChange}
            />
          )}

          {/* Onboarding Workflow Steps */}
          <div className="rounded-xl border border-border bg-card p-5">
            <h3 className="font-semibold text-foreground mb-4">Onboarding Workflow</h3>
            <div className="flex items-center justify-between">
              {["Document Upload", "License Review", "NIR Validation", "AML Check", "Role Assignment", "Hub Sync"].map((step, index) => (
                <div key={step} className="flex items-center">
                  <div className="flex flex-col items-center">
                    <div className={`h-10 w-10 rounded-full flex items-center justify-center ${index < 3 ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"}`}>
                      {index < 3 ? <CheckCircle2 className="h-5 w-5" /> : <span className="font-mono text-sm">{index + 1}</span>}
                    </div>
                    <span className="text-xs text-muted-foreground mt-2 text-center max-w-20">{step}</span>
                  </div>
                  {index < 5 && (
                    <div className={`w-16 h-0.5 mx-2 ${index < 2 ? "bg-primary" : "bg-border"}`} />
                  )}
                </div>
              ))}
            </div>
          </div>
        </TabsContent>

        {/* NIR Verification Tab */}
        <TabsContent value="verification" className="space-y-6">
          <div className="grid grid-cols-3 gap-6">
            {/* NIR Integration Panel */}
            <div className="col-span-2 rounded-xl border border-border bg-card p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-chart-4/10 flex items-center justify-center">
                    <Fingerprint className="h-5 w-5 text-chart-4" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">NIR Validation Panel</h3>
                    <p className="text-xs text-muted-foreground">Liberia National Identification Registry API</p>
                  </div>
                </div>
                <Badge variant="outline" className="bg-success/10 text-success border-success/20">
                  <span className="h-2 w-2 rounded-full bg-success mr-1.5 animate-pulse" />
                  API Connected
                </Badge>
              </div>

              {/* Directors/Personnel Table */}
              <Table>
                <TableHeader>
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead className="text-muted-foreground">Name</TableHead>
                    <TableHead className="text-muted-foreground">Role</TableHead>
                    <TableHead className="text-muted-foreground">National ID</TableHead>
                    <TableHead className="text-muted-foreground">NIR Status</TableHead>
                    <TableHead className="text-muted-foreground">Biometric</TableHead>
                    <TableHead className="text-muted-foreground"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {directors.map((director) => (
                    <TableRow key={director.id} className="border-border">
                      <TableCell className="font-medium text-foreground">{director.name}</TableCell>
                      <TableCell className="text-muted-foreground">{director.role}</TableCell>
                      <TableCell className="font-mono text-xs text-foreground">{director.nationalId}</TableCell>
                      <TableCell>
                        {director.nirStatus === "validated" ? (
                          <Badge variant="outline" className="bg-success/10 text-success border-success/20">
                            <CheckCircle2 className="h-3 w-3 mr-1" />
                            Validated
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="bg-warning/10 text-warning border-warning/20">
                            <Clock className="h-3 w-3 mr-1" />
                            Pending
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        {director.biometric === "verified" ? (
                          <Badge variant="outline" className="bg-success/10 text-success border-success/20">
                            Verified
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="bg-muted text-muted-foreground border-border">
                            Pending
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <Button variant="ghost" size="sm" className="h-7 px-2">
                          <RefreshCw className="h-3 w-3" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {/* AML Check Panel */}
            <div className="rounded-xl border border-border bg-card p-5">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-10 w-10 rounded-lg bg-warning/10 flex items-center justify-center">
                  <Shield className="h-5 w-5 text-warning" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">AML Check Results</h3>
                  <p className="text-xs text-muted-foreground">Anti-Money Laundering verification</p>
                </div>
              </div>

              <div className="space-y-3">
                {[
                  { label: "Sanctions Check", status: "clear", color: "success" },
                  { label: "PEP Screening", status: "clear", color: "success" },
                  { label: "Adverse Media", status: "review", color: "warning" },
                  { label: "Source of Funds", status: "pending", color: "muted" },
                ].map((check) => (
                  <div key={check.label} className="flex items-center justify-between p-3 rounded-lg bg-secondary/50">
                    <span className="text-sm text-foreground">{check.label}</span>
                    <Badge 
                      variant="outline" 
                      className={
                        check.color === "success" ? "bg-success/10 text-success border-success/20" :
                        check.color === "warning" ? "bg-warning/10 text-warning border-warning/20" :
                        "bg-muted text-muted-foreground border-border"
                      }
                    >
                      {check.status === "clear" && <CheckCircle2 className="h-3 w-3 mr-1" />}
                      {check.status === "review" && <AlertTriangle className="h-3 w-3 mr-1" />}
                      {check.status === "pending" && <Clock className="h-3 w-3 mr-1" />}
                      {check.status}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </TabsContent>

        {/* Role Management Tab */}
        <TabsContent value="roles" className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="relative max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Search roles..." 
                className="pl-10 bg-secondary border-border"
              />
            </div>
            <div className="flex items-center gap-2">
              <ExportButton data={rolesExportData} filename="system-roles" entityType="role" />
              <Button onClick={handleNewRole}>
                <Plus className="h-4 w-4 mr-2" />
                Add New Role
              </Button>
            </div>
          </div>

          {/* Roles Grid */}
          <div className="grid grid-cols-2 gap-4">
            {roles.map((role) => (
              <div 
                key={role.id} 
                className="rounded-xl border border-border bg-card p-5 hover:border-primary/30 transition-colors"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div 
                      className="h-10 w-10 rounded-lg flex items-center justify-center"
                      style={{ backgroundColor: `hsl(var(--${role.color}) / 0.1)` }}
                    >
                      <Shield 
                        className="h-5 w-5" 
                        style={{ color: `hsl(var(--${role.color}))` }}
                      />
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground">{role.name}</h4>
                      <p className="text-xs text-muted-foreground">{role.description}</p>
                    </div>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleEditRole(role)}>
                        <Edit className="h-4 w-4 mr-2" />
                        Edit Role
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        className="text-destructive"
                        onClick={() => {
                          setRoleToDelete(role);
                          setDeleteRoleDialogOpen(true);
                        }}
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete Role
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                <div className="space-y-2">
                  <p className="text-xs text-muted-foreground">Permissions ({role.permissions.length})</p>
                  <div className="flex flex-wrap gap-1">
                    {role.permissions.slice(0, 4).map((perm) => (
                      <Badge key={perm} variant="outline" className="text-xs bg-primary/5 text-primary border-primary/20">
                        {availablePermissions.find((p) => p.id === perm)?.label || perm}
                      </Badge>
                    ))}
                    {role.permissions.length > 4 && (
                      <Badge variant="outline" className="text-xs bg-muted text-muted-foreground">
                        +{role.permissions.length - 4} more
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Authorized Users */}
          <div className="rounded-xl border border-border bg-card">
            <div className="p-4 border-b border-border">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-foreground">Authorized Users</h3>
                  <p className="text-xs text-muted-foreground">Users assigned to roles</p>
                </div>
                <Button size="sm" variant="outline" onClick={() => setShowAddUserForm(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add User
                </Button>
              </div>
            </div>
            {showAddUserForm && (
              <div className="px-4 pt-4 pb-2 border-b border-border space-y-3">
                <div className="grid gap-3 md:grid-cols-3">
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">Full Name</Label>
                    <Input
                      value={newUserName}
                      onChange={(e) => setNewUserName(e.target.value)}
                      placeholder="User full name"
                      className="bg-secondary border-border"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">Role</Label>
                    <Select value={newUserRoleId} onValueChange={setNewUserRoleId}>
                      <SelectTrigger className="bg-secondary border-border">
                        <SelectValue placeholder="Select role" />
                      </SelectTrigger>
                      <SelectContent>
                        {roles.map((role) => (
                          <SelectItem key={role.id} value={role.id}>
                            {role.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">Status</Label>
                    <Select value={newUserStatus} onValueChange={(v) => setNewUserStatus(v as UserStatus)}>
                      <SelectTrigger className="bg-secondary border-border">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="inactive">Inactive</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setShowAddUserForm(false);
                      setNewUserName("");
                    }}
                  >
                    Cancel
                  </Button>
                  <Button size="sm" onClick={handleCreateUser}>
                    Save User
                  </Button>
                </div>
              </div>
            )}
            <Table>
              <TableHeader>
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="text-muted-foreground">User</TableHead>
                  <TableHead className="text-muted-foreground">Role</TableHead>
                  <TableHead className="text-muted-foreground">Permissions</TableHead>
                  <TableHead className="text-muted-foreground">Status</TableHead>
                  <TableHead className="text-muted-foreground">Last Login</TableHead>
                  <TableHead className="text-muted-foreground"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user) => (
                  <TableRow key={user.id} className="border-border">
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                          <span className="text-xs font-semibold text-primary">{user.name.split(' ').map(n => n[0]).join('')}</span>
                        </div>
                        <span className="font-medium text-foreground">{user.name}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="bg-secondary text-foreground border-border">
                        {user.role}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {user.permissions.slice(0, 2).map((perm) => (
                          <Badge key={perm} variant="outline" className="bg-primary/5 text-primary border-primary/20 text-xs">
                            {perm.replace('_', ' ')}
                          </Badge>
                        ))}
                        {user.permissions.length > 2 && (
                          <Badge variant="outline" className="bg-muted text-muted-foreground border-border text-xs">
                            +{user.permissions.length - 2}
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge 
                        variant="outline" 
                        className={user.status === "active" ? "bg-success/10 text-success border-success/20" : "bg-muted text-muted-foreground border-border"}
                      >
                        {user.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">{user.lastLogin}</TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-7 w-7 p-0">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="bg-popover border-border">
                          <DropdownMenuItem className="cursor-pointer">
                            <Edit className="h-4 w-4 mr-2" />
                            Edit Permissions
                          </DropdownMenuItem>
                          <DropdownMenuItem className="cursor-pointer">
                            <Key className="h-4 w-4 mr-2" />
                            Reset Password
                          </DropdownMenuItem>
                          <DropdownMenuItem className="cursor-pointer text-destructive">
                            <Lock className="h-4 w-4 mr-2" />
                            Suspend User
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        {/* Active Entities Tab */}
        <TabsContent value="active" className="space-y-6">
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Search bureaus..." 
                className="pl-10 bg-secondary border-border"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-36 bg-secondary border-border">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="warning">Warning</SelectItem>
                <SelectItem value="suspended">Suspended</SelectItem>
              </SelectContent>
            </Select>
            <Select value={locationFilter} onValueChange={setLocationFilter}>
              <SelectTrigger className="w-36 bg-secondary border-border">
                <MapPin className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Location" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Locations</SelectItem>
                {uniqueLocations.map((loc) => (
                  <SelectItem key={loc} value={loc}>{loc}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <ExportButton data={bureausExportData} filename="active-bureaus" entityType="bureau" />
          </div>

          <div className="rounded-xl border border-border bg-card">
            <div className="p-4 border-b border-border">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-foreground">Active Entities on Trading Hub</h3>
                  <p className="text-xs text-muted-foreground">Click on a bureau to view details</p>
                </div>
                <Badge variant="outline" className="bg-success/10 text-success border-success/20">
                  <Wifi className="h-3 w-3 mr-1" />
                  Hub Online
                </Badge>
              </div>
            </div>
            <Table>
              <TableHeader>
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="text-muted-foreground">Bureau</TableHead>
                  <TableHead className="text-muted-foreground">Location</TableHead>
                  <TableHead className="text-muted-foreground">Status</TableHead>
                  <TableHead className="text-muted-foreground">Last Sync</TableHead>
                  <TableHead className="text-muted-foreground">Today's Transactions</TableHead>
                  <TableHead className="text-muted-foreground">Compliance Score</TableHead>
                  <TableHead className="text-muted-foreground"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredBureaus.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      No bureaus found matching your filters
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredBureaus.map((bureau) => (
                    <TableRow 
                      key={bureau.id} 
                      className="border-border cursor-pointer hover:bg-secondary/50"
                      onClick={() => handleBureauClick(bureau)}
                    >
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                            <Building2 className="h-4 w-4 text-primary" />
                          </div>
                          <div>
                            <span className="font-medium text-foreground">{bureau.name}</span>
                            <p className="text-xs text-muted-foreground font-mono">{bureau.id}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1.5">
                          <MapPin className="h-3 w-3 text-muted-foreground" />
                          <span className="text-muted-foreground">{bureau.location}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        {bureau.status === "active" ? (
                          <Badge variant="outline" className="bg-success/10 text-success border-success/20">
                            <span className="h-2 w-2 rounded-full bg-success mr-1.5 animate-pulse" />
                            Active
                          </Badge>
                        ) : bureau.status === "warning" ? (
                          <Badge variant="outline" className="bg-warning/10 text-warning border-warning/20">
                            <AlertTriangle className="h-3 w-3 mr-1" />
                            Warning
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="bg-destructive/10 text-destructive border-destructive/20">
                            <XCircle className="h-3 w-3 mr-1" />
                            Suspended
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">{bureau.lastSync}</TableCell>
                      <TableCell className="font-mono text-foreground">{bureau.transactions.toLocaleString()}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-2 bg-secondary rounded-full overflow-hidden">
                            <div 
                              className={`h-full rounded-full ${bureau.compliance >= 95 ? "bg-success" : bureau.compliance >= 90 ? "bg-warning" : "bg-destructive"}`}
                              style={{ width: `${bureau.compliance}%` }}
                            />
                          </div>
                          <span className="font-mono text-xs text-foreground">{bureau.compliance.toFixed(1)}%</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Button variant="ghost" size="sm" className="h-7 px-2">
                          <ChevronRight className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {/* Hub Sync Status */}
          <div className="grid grid-cols-2 gap-6">
            <div className="rounded-xl border border-success/30 bg-success/5 p-5">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-lg bg-success/10 flex items-center justify-center">
                  <CheckCircle2 className="h-6 w-6 text-success" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">Hub Synchronization Active</h3>
                  <p className="text-sm text-muted-foreground">All {filteredBureaus.length} bureaus receiving live rates</p>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground">Rate Update Interval</p>
                  <p className="font-mono text-foreground">30 seconds</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Last Global Sync</p>
                  <p className="font-mono text-foreground">12 sec ago</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Sync Success Rate</p>
                  <p className="font-mono text-success">99.9%</p>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-card p-5">
              <h3 className="font-semibold text-foreground mb-4">Entity Type Distribution</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-primary" />
                    <span className="text-muted-foreground">FX Bureaus</span>
                  </div>
                  <span className="font-mono font-medium text-foreground">{filteredBureaus.length}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Smartphone className="h-4 w-4 text-success" />
                    <span className="text-muted-foreground">Mobile Network Operators</span>
                  </div>
                  <span className="font-mono font-medium text-foreground">3</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Globe className="h-4 w-4 text-chart-3" />
                    <span className="text-muted-foreground">Commercial Banks</span>
                  </div>
                  <span className="font-mono font-medium text-foreground">5</span>
                </div>
              </div>
            </div>
          </div>
        </TabsContent>

        {/* Audit Trail Tab */}
        <TabsContent value="audit" className="space-y-6">
          <div className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-10 w-10 rounded-lg bg-chart-4/10 flex items-center justify-center">
                <History className="h-5 w-5 text-chart-4" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground">System Audit Trail</h3>
                <p className="text-xs text-muted-foreground">Complete history of all system actions</p>
              </div>
            </div>
            <AuditTrailPanel maxHeight="500px" showFilters={true} />
          </div>
        </TabsContent>
      </Tabs>

      {/* Role Management Dialog */}
      <RoleManagementDialog
        open={roleDialogOpen}
        onOpenChange={setRoleDialogOpen}
        role={editingRole}
        onSave={refreshRoles}
      />

      {/* Delete Role Confirmation */}
      <AlertDialog open={deleteRoleDialogOpen} onOpenChange={setDeleteRoleDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Role</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete the role "{roleToDelete?.name}"? This action cannot be undone and may affect users assigned to this role.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteRole} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
