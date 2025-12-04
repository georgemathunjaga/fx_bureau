import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { ThemeProvider } from "./contexts/ThemeContext";
import { ProtectedRoute } from "./components/layout/ProtectedRoute";
import { AppLayout } from "./components/layout/AppLayout";
import Index from "./pages/Index";
import Login from "./pages/Login";
import Onboarding from "./pages/Onboarding";
import FXBureaus from "./pages/FXBureaus";
import Compliance from "./pages/Compliance";
import TradingHub from "./pages/TradingHub";
import RateManagement from "./pages/RateManagement";
import Reports from "./pages/Reports";
import BackOffice from "./pages/BackOffice";
import Settings from "./pages/Settings";
import Alerts from "./pages/Alerts";
import SystemHealth from "./pages/SystemHealth";
import Settlement from "./pages/Settlement";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider>
      <TooltipProvider>
        <AuthProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
                <Route path="/" element={<Index />} />
                <Route path="/onboarding" element={<Onboarding />} />
                <Route path="/bureaus" element={<FXBureaus />} />
                <Route path="/compliance" element={<Compliance />} />
                <Route path="/trading" element={<TradingHub />} />
                <Route path="/rates" element={<RateManagement />} />
                <Route path="/reports" element={<Reports />} />
                <Route path="/backoffice" element={<BackOffice />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="/alerts" element={<Alerts />} />
                <Route path="/system-health" element={<SystemHealth />} />
                <Route path="/settlement" element={<Settlement />} />
              </Route>
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
