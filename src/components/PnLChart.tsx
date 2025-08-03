import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { Calendar, TrendingUp } from "lucide-react";
import { useState } from "react";

// Mock data for PnL chart
const generateMockData = () => {
  const data = [];
  const baseValue = 50000;
  let currentValue = baseValue;
  
  for (let i = 30; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    
    // Random walk with slight upward bias
    const change = (Math.random() - 0.45) * 500;
    currentValue += change;
    
    data.push({
      date: date.toISOString().split('T')[0],
      balance: parseFloat(currentValue.toFixed(2)),
      pnl: parseFloat((currentValue - baseValue).toFixed(2)),
      formattedDate: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    });
  }
  
  return data;
};

export const PnLChart = () => {
  const [timeframe, setTimeframe] = useState('30D');
  const [chartData] = useState(generateMockData());

  const timeframes = ['1D', '7D', '30D', '90D', '1Y'];

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(value);
  };

  const formatPnL = (value: number) => {
    const formatted = formatCurrency(Math.abs(value));
    return value >= 0 ? `+${formatted}` : `-${formatted}`;
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-card border border-border rounded-lg p-3 shadow-lg">
          <p className="text-sm text-muted-foreground mb-1">{label}</p>
          <p className="text-sm font-medium">
            Balance: <span className="text-foreground">{formatCurrency(data.balance)}</span>
          </p>
          <p className="text-sm font-medium">
            PnL: <span className={data.pnl >= 0 ? 'text-profit' : 'text-loss'}>
              {formatPnL(data.pnl)}
            </span>
          </p>
        </div>
      );
    }
    return null;
  };

  const currentPnL = chartData[chartData.length - 1]?.pnl || 0;
  const pnlPercentage = ((currentPnL / 50000) * 100).toFixed(2);

  return (
    <Card className="bg-card/50 backdrop-blur-sm border-border/50">
      <CardHeader>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <CardTitle className="text-lg font-semibold text-foreground">
              Portfolio Performance
            </CardTitle>
            <div className="flex items-center gap-2">
              <TrendingUp className={`w-4 h-4 ${currentPnL >= 0 ? 'text-profit' : 'text-loss'}`} />
              <span className={`text-sm font-medium ${currentPnL >= 0 ? 'text-profit' : 'text-loss'}`}>
                {formatPnL(currentPnL)} ({currentPnL >= 0 ? '+' : ''}{pnlPercentage}%)
              </span>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-muted-foreground" />
            <div className="flex gap-1">
              {timeframes.map((tf) => (
                <Button
                  key={tf}
                  variant={timeframe === tf ? "default" : "ghost"}
                  size="xs"
                  onClick={() => setTimeframe(tf)}
                  className="h-7 px-2"
                >
                  {tf}
                </Button>
              ))}
            </div>
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
              <defs>
                <linearGradient id="pnlGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop 
                    offset="5%" 
                    stopColor={currentPnL >= 0 ? "hsl(var(--profit))" : "hsl(var(--loss))"} 
                    stopOpacity={0.3}
                  />
                  <stop 
                    offset="95%" 
                    stopColor={currentPnL >= 0 ? "hsl(var(--profit))" : "hsl(var(--loss))"} 
                    stopOpacity={0.05}
                  />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--chart-grid))" />
              <XAxis 
                dataKey="formattedDate" 
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
                tick={{ fill: 'hsl(var(--muted-foreground))' }}
              />
              <YAxis 
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
                tick={{ fill: 'hsl(var(--muted-foreground))' }}
                tickFormatter={formatCurrency}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="balance"
                stroke={currentPnL >= 0 ? "hsl(var(--profit))" : "hsl(var(--loss))"}
                strokeWidth={2}
                fill="url(#pnlGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
};