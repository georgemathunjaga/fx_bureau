import { useLocation, Link } from "react-router-dom";
import { 
  LayoutDashboard, 
  ArrowLeftRight, 
  Shield, 
  Users, 
  FileText, 
  Settings,
  Building2,
  AlertTriangle,
  TrendingUp,
  UserPlus,
  Activity,
  Landmark
} from "lucide-react";
import { cn } from "@/lib/utils";

interface NavItem {
  icon: React.ElementType;
  label: string;
  href: string;
  badge?: number;
}

const navItems: NavItem[] = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/" },
  { icon: UserPlus, label: "Onboarding", href: "/onboarding" },
  { icon: ArrowLeftRight, label: "Trading Hub", href: "/trading" },
  { icon: TrendingUp, label: "Rate Management", href: "/rates" },
  { icon: Shield, label: "Compliance", href: "/compliance", badge: 3 },
  { icon: AlertTriangle, label: "Alerts", href: "/alerts", badge: 7 },
  { icon: Users, label: "FX Bureaus", href: "/bureaus" },
  { icon: Landmark, label: "Settlement", href: "/settlement" },
  { icon: Building2, label: "Back Office", href: "/backoffice" },
  { icon: FileText, label: "Reports", href: "/reports" },
  { icon: Activity, label: "System Health", href: "/system-health" },
  { icon: Settings, label: "Settings", href: "/settings" },
];

export function Sidebar() {
  const location = useLocation();
  
  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-64 border-r border-border bg-sidebar">
      <div className="flex h-full flex-col">
        {/* Logo */}
        <div className="flex h-16 items-center gap-3 border-b border-border px-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 border border-primary/20">
            <Building2 className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-sm font-semibold text-foreground">CBL</h1>
            <p className="text-xs text-muted-foreground">FX Platform</p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 p-4">
          {navItems.map((item) => {
            const isActive = location.pathname === item.href;
            return (
              <Link
                key={item.label}
                to={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200",
                  isActive 
                    ? "bg-primary/10 text-primary border-glow" 
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                )}
              >
                <item.icon className="h-4 w-4" />
                <span className="flex-1">{item.label}</span>
                {item.badge && (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1.5 text-xs font-semibold text-destructive-foreground">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="border-t border-border p-4">
          <div className="flex items-center gap-3 rounded-lg bg-secondary/50 px-3 py-2">
            <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center">
              <span className="text-xs font-semibold text-primary">AD</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">Admin User</p>
              <p className="text-xs text-muted-foreground">CBL Supervisor</p>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
