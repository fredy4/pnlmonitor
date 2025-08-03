import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Activity, Target, Percent, Clock, BarChart3, Shield } from "lucide-react";

interface MetricItem {
  label: string;
  value: string | number;
  subValue?: string;
  icon: React.ReactNode;
  progress?: number;
  color?: 'profit' | 'loss' | 'neutral';
}

export const TradingMetrics = () => {
  const metrics: MetricItem[] = [
    {
      label: "Win Rate",
      value: "67.8%",
      subValue: "156/230 trades",
      icon: <Target className="w-4 h-4" />,
      progress: 67.8,
      color: 'profit'
    },
    {
      label: "Profit Factor",
      value: "1.84",
      subValue: "Risk/Reward ratio",
      icon: <BarChart3 className="w-4 h-4" />,
      color: 'profit'
    },
    {
      label: "Max Drawdown",
      value: "8.2%",
      subValue: "-$4,100 lowest",
      icon: <Activity className="w-4 h-4" />,
      progress: 8.2,
      color: 'loss'
    },
    {
      label: "Daily Avg",
      value: "+$127",
      subValue: "Last 30 days",
      icon: <Clock className="w-4 h-4" />,
      color: 'profit'
    },
    {
      label: "Margin Level",
      value: "424.7%",
      subValue: "Safe level",
      icon: <Shield className="w-4 h-4" />,
      progress: 84.94, // Normalized to 100 scale
      color: 'profit'
    },
    {
      label: "Sharpe Ratio",
      value: "1.67",
      subValue: "Risk-adjusted",
      icon: <Percent className="w-4 h-4" />,
      color: 'profit'
    }
  ];

  const getProgressColor = (color?: 'profit' | 'loss' | 'neutral') => {
    switch (color) {
      case 'profit':
        return 'bg-profit';
      case 'loss':
        return 'bg-loss';
      default:
        return 'bg-primary';
    }
  };

  const getTextColor = (color?: 'profit' | 'loss' | 'neutral') => {
    switch (color) {
      case 'profit':
        return 'text-profit';
      case 'loss':
        return 'text-loss';
      default:
        return 'text-foreground';
    }
  };

  const riskLevel = () => {
    // Calculate risk level based on margin and drawdown
    const marginLevel = 424.7;
    const drawdown = 8.2;
    
    if (marginLevel > 300 && drawdown < 10) return { level: 'Low', color: 'profit' };
    if (marginLevel > 150 && drawdown < 20) return { level: 'Medium', color: 'neutral' };
    return { level: 'High', color: 'loss' };
  };

  const risk = riskLevel();

  return (
    <div className="space-y-6">
      {/* Risk Assessment Card */}
      <Card className="bg-card/50 backdrop-blur-sm border-border/50">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-semibold text-foreground">
              Risk Assessment
            </CardTitle>
            <Badge 
              variant={risk.color === 'profit' ? 'default' : risk.color === 'loss' ? 'destructive' : 'secondary'}
              className="text-xs"
            >
              {risk.level} Risk
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4 text-center">
            <div className="space-y-1">
              <div className="text-2xl font-bold text-profit">424%</div>
              <div className="text-xs text-muted-foreground">Margin Level</div>
            </div>
            <div className="space-y-1">
              <div className="text-2xl font-bold text-loss">8.2%</div>
              <div className="text-xs text-muted-foreground">Max Drawdown</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Trading Metrics Card */}
      <Card className="bg-card/50 backdrop-blur-sm border-border/50">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-semibold text-foreground">
            Performance Metrics
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {metrics.map((metric, index) => (
            <div key={index} className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="text-muted-foreground">{metric.icon}</div>
                  <span className="text-sm font-medium text-foreground">
                    {metric.label}
                  </span>
                </div>
                <div className="text-right">
                  <div className={`text-sm font-bold ${getTextColor(metric.color)}`}>
                    {metric.value}
                  </div>
                  {metric.subValue && (
                    <div className="text-xs text-muted-foreground">
                      {metric.subValue}
                    </div>
                  )}
                </div>
              </div>
              
              {metric.progress !== undefined && (
                <div className="space-y-1">
                  <Progress 
                    value={metric.progress} 
                    className="h-2 bg-muted/30"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>0%</span>
                    <span>100%</span>
                  </div>
                </div>
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Quick Stats Card */}
      <Card className="bg-card/50 backdrop-blur-sm border-border/50">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-semibold text-foreground">
            Quick Stats
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="text-center p-3 bg-trading-panel rounded-lg border border-border/30">
              <div className="text-lg font-bold text-foreground">156</div>
              <div className="text-xs text-muted-foreground">Winning Trades</div>
            </div>
            <div className="text-center p-3 bg-trading-panel rounded-lg border border-border/30">
              <div className="text-lg font-bold text-foreground">74</div>
              <div className="text-xs text-muted-foreground">Losing Trades</div>
            </div>
            <div className="text-center p-3 bg-trading-panel rounded-lg border border-border/30">
              <div className="text-lg font-bold text-profit">$387</div>
              <div className="text-xs text-muted-foreground">Avg Win</div>
            </div>
            <div className="text-center p-3 bg-trading-panel rounded-lg border border-border/30">
              <div className="text-lg font-bold text-loss">-$210</div>
              <div className="text-xs text-muted-foreground">Avg Loss</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};