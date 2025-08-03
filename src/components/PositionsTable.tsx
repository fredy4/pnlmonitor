import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { TrendingUp, TrendingDown, X, Eye, Edit } from "lucide-react";
import { useState } from "react";

interface Position {
  id: string;
  symbol: string;
  type: 'BUY' | 'SELL';
  volume: number;
  openPrice: number;
  currentPrice: number;
  pnl: number;
  swap: number;
  openTime: string;
}

// Mock positions data
const mockPositions: Position[] = [
  {
    id: "1001",
    symbol: "EURUSD",
    type: "BUY",
    volume: 0.1,
    openPrice: 1.0850,
    currentPrice: 1.0867,
    pnl: 170.00,
    swap: -2.50,
    openTime: "2024-08-03 09:15:00"
  },
  {
    id: "1002",
    symbol: "GBPJPY",
    type: "SELL",
    volume: 0.05,
    openPrice: 156.789,
    currentPrice: 156.234,
    pnl: 277.50,
    swap: 1.25,
    openTime: "2024-08-03 08:30:00"
  },
  {
    id: "1003",
    symbol: "XAUUSD",
    type: "BUY",
    volume: 0.02,
    openPrice: 2385.67,
    currentPrice: 2372.45,
    pnl: -264.40,
    swap: -3.80,
    openTime: "2024-08-02 15:45:00"
  },
  {
    id: "1004",
    symbol: "USDJPY",
    type: "BUY",
    volume: 0.15,
    openPrice: 148.256,
    currentPrice: 148.891,
    pnl: 635.25,
    swap: -5.60,
    openTime: "2024-08-01 12:20:00"
  },
  {
    id: "1005",
    symbol: "BTCUSD",
    type: "SELL",
    volume: 0.01,
    openPrice: 67890.50,
    currentPrice: 68456.25,
    pnl: -565.75,
    swap: 0.00,
    openTime: "2024-08-03 07:10:00"
  }
];

export const PositionsTable = () => {
  const [positions] = useState<Position[]>(mockPositions);
  const [selectedPositions, setSelectedPositions] = useState<string[]>([]);

  const formatCurrency = (amount: number) => {
    const isNegative = amount < 0;
    const formatted = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(Math.abs(amount));
    
    return isNegative ? `-${formatted}` : `${formatted}`;
  };

  const formatPrice = (price: number, symbol: string) => {
    // Different symbols have different decimal places
    const decimals = symbol.includes('JPY') ? 3 : 5;
    return price.toFixed(decimals);
  };

  const formatTime = (timeString: string) => {
    return new Date(timeString).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getPnLColor = (pnl: number) => {
    return pnl >= 0 ? 'text-profit' : 'text-loss';
  };

  const getTotalPnL = () => {
    return positions.reduce((total, pos) => total + pos.pnl + pos.swap, 0);
  };

  const handleClosePosition = (positionId: string) => {
    // In real app, this would call MT5 API to close position
    console.log('Closing position:', positionId);
  };

  const totalPnL = getTotalPnL();

  return (
    <Card className="bg-card/50 backdrop-blur-sm border-border/50">
      <CardHeader>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <CardTitle className="text-lg font-semibold text-foreground">
              Open Positions
            </CardTitle>
            <div className="flex items-center gap-4">
              <span className="text-sm text-muted-foreground">
                {positions.length} positions
              </span>
              <div className="flex items-center gap-1">
                <span className="text-sm text-muted-foreground">Total P&L:</span>
                <span className={`text-sm font-medium ${getPnLColor(totalPnL)}`}>
                  {formatCurrency(totalPnL)}
                </span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {selectedPositions.length > 0 && (
              <Button variant="destructive" size="sm">
                Close Selected ({selectedPositions.length})
              </Button>
            )}
            <Button variant="trading" size="sm">
              New Position
            </Button>
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="rounded-md border border-border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/30">
                <TableHead className="w-[100px] text-xs font-medium">Symbol</TableHead>
                <TableHead className="text-xs font-medium">Type</TableHead>
                <TableHead className="text-xs font-medium">Volume</TableHead>
                <TableHead className="text-xs font-medium">Open Price</TableHead>
                <TableHead className="text-xs font-medium">Current Price</TableHead>
                <TableHead className="text-xs font-medium">P&L</TableHead>
                <TableHead className="text-xs font-medium">Swap</TableHead>
                <TableHead className="text-xs font-medium">Open Time</TableHead>
                <TableHead className="text-xs font-medium text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {positions.map((position) => (
                <TableRow 
                  key={position.id} 
                  className="hover:bg-hover-accent/10 transition-colors duration-150"
                >
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      <div className="text-sm font-semibold">{position.symbol}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge 
                      variant={position.type === 'BUY' ? 'default' : 'secondary'}
                      className="text-xs"
                    >
                      {position.type === 'BUY' ? (
                        <TrendingUp className="w-3 h-3 mr-1" />
                      ) : (
                        <TrendingDown className="w-3 h-3 mr-1" />
                      )}
                      {position.type}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm">{position.volume}</TableCell>
                  <TableCell className="text-sm font-mono">
                    {formatPrice(position.openPrice, position.symbol)}
                  </TableCell>
                  <TableCell className="text-sm font-mono">
                    {formatPrice(position.currentPrice, position.symbol)}
                  </TableCell>
                  <TableCell className={`text-sm font-medium ${getPnLColor(position.pnl)}`}>
                    {formatCurrency(position.pnl)}
                  </TableCell>
                  <TableCell className={`text-sm ${getPnLColor(position.swap)}`}>
                    {formatCurrency(position.swap)}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {formatTime(position.openTime)}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="xs">
                        <Eye className="w-3 h-3" />
                      </Button>
                      <Button variant="ghost" size="xs">
                        <Edit className="w-3 h-3" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="xs"
                        onClick={() => handleClosePosition(position.id)}
                        className="text-destructive hover:text-destructive-foreground hover:bg-destructive/90"
                      >
                        <X className="w-3 h-3" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
};