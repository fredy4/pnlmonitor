import { useEffect, useState } from "react";
import { useNavigate, useLocation, Routes, Route } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import Dashboard from "./Dashboard";
import PnLCalculator from "./PnLCalculator";

const Index = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Check for admin authentication
    const adminAuth = localStorage.getItem('adminAuth');
    if (adminAuth === 'true') {
      setIsAuthenticated(true);
    } else {
      navigate("/auth");
    }
    setLoading(false);
  }, [navigate]);

  useEffect(() => {
    if (isAuthenticated && location.pathname === "/") {
      navigate("/pnl-calculator");
    }
  }, [isAuthenticated, location.pathname, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-foreground">Loading...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null; // Will redirect to auth
  }

  const handleSignOut = () => {
    localStorage.removeItem('adminAuth');
    navigate("/auth");
  };

  return (
    <div className="dark min-h-screen bg-background">
      <SidebarProvider>
        <div className="min-h-screen flex w-full">
          <AppSidebar />
          
          <div className="flex-1 flex flex-col">
            <header className="h-16 flex items-center border-b border-border bg-trading-panel px-4">
              <SidebarTrigger className="mr-4" />
              <div className="flex justify-between items-center w-full">
                <h1 className="text-xl font-bold text-foreground">MT5 PnL Monitor</h1>
                <div className="flex items-center gap-4">
                  <span className="text-sm text-muted-foreground">admin@pnlmonitor.com</span>
                  <Button onClick={handleSignOut} variant="outline" size="sm">
                    Sign Out
                  </Button>
                </div>
              </div>
            </header>
            
            <main className="flex-1 p-6">
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/pnl-calculator" element={<PnLCalculator />} />
              </Routes>
            </main>
          </div>
        </div>
      </SidebarProvider>
    </div>
  );
};

export default Index;
