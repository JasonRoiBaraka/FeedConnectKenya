// FeedConnect - Bilingual Platform for Kenyan Farmers
// Reference: Replit Auth integration
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { useAuth } from "@/hooks/useAuth";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import FarmerDashboard from "@/pages/farmer-dashboard";
import SupplierDashboard from "@/pages/supplier-dashboard";
import DeliveryDashboard from "@/pages/delivery-dashboard";
import AdminDashboard from "@/pages/admin-dashboard";

function Router() {
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <Switch>
      {!isAuthenticated ? (
        <Route path="/" component={Landing} />
      ) : (
        <>
          {/* Role-based routing */}
          {user?.role === "farmer" && <Route path="/" component={FarmerDashboard} />}
          {user?.role === "supplier" && <Route path="/" component={SupplierDashboard} />}
          {user?.role === "delivery_partner" && <Route path="/" component={DeliveryDashboard} />}
          {user?.role === "admin" && <Route path="/" component={AdminDashboard} />}
          
          {/* If no role matches, show farmer dashboard as default */}
          {!user?.role && <Route path="/" component={FarmerDashboard} />}
        </>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <LanguageProvider>
          <Router />
          <Toaster />
        </LanguageProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}
