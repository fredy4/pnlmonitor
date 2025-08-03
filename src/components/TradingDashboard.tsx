import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AccountSummary } from "./AccountSummary";
import { PositionsTable } from "./PositionsTable";
import { PnLChart } from "./PnLChart";
import { TradingMetrics } from "./TradingMetrics";
import { RefreshCw, Settings, Download, Eye } from "lucide-react";
import { useState, useEffect } from "react";

interface DashboardData {
  accountBalance: number;
  equity: number;
  totalPnL: number;
  todayPnL: number;
  openPositions: number;
  margin: number;
  freeMargin: number;
}

export const TradingDashboard = () => {
  const [lastUpdate, setLastUpdate] = useState(new Date());
  const [isConnected, setIsConnected] = useState(true);
  
  // Mock data - in real app this would come from MT5 API
  const [dashboardData] = useState<DashboardData>({
    accountBalance: 50000.00,
    equity: 52847.35,
    totalPnL: 2847.35,
    todayPnL: 347.85,
    openPositions: 8,
    margin: 12450.00,
    freeMargin: 40397.35
  });

  const handleRefresh = () => {
    setLastUpdate(new Date());
    // In real app: fetch latest data from MT5
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setLastUpdate(new Date());
    }, 30000); // Update every 30 seconds

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">
              MT5 PnL Monitor
            </h1>
            <p className="text-muted-foreground">
              Real-time trading performance dashboard
            </p>
          </div>
          
          <div className="flex items-center gap-3">
            <Badge variant={isConnected ? "default" : "destructive"} className="text-xs">
              <div className={`w-2 h-2 rounded-full mr-2 ${isConnected ? 'bg-profit animate-pulse' : 'bg-loss'}`} />
              {isConnected ? 'Connected' : 'Disconnected'}
            </Badge>
            
            <span className="text-xs text-muted-foreground">
              Last update: {lastUpdate.toLocaleTimeString()}
            </span>
            
            <div className="flex gap-2">
              <Button variant="trading" size="sm" onClick={handleRefresh}>
                <RefreshCw className="w-4 h-4" />
                Refresh
              </Button>
              <Button variant="ghost" size="sm">
                <Download className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="sm">
                <Settings className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Account Summary */}
        <AccountSummary data={dashboardData} />

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* PnL Chart - Takes 2 columns */}
          <div className="lg:col-span-2">
            <PnLChart />
          </div>
          
          {/* Trading Metrics */}
          <div className="lg:col-span-1">
            <TradingMetrics />
          </div>
        </div>

        {/* Positions Table */}
        <PositionsTable />
      </div>
    </div>
  );
};