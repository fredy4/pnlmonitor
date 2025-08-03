import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, TrendingDown, DollarSign, PieChart, Target, Wallet } from "lucide-react";

interface AccountSummaryProps {
  data: {
    accountBalance: number;
    equity: number;
    totalPnL: number;
    todayPnL: number;
    openPositions: number;
    margin: number;
    freeMargin: number;
  };
}

export const AccountSummary = ({ data }: AccountSummaryProps) => {
  const formatCurrency = (amount: number) => {
    const isNegative = amount < 0;
    const formatted = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(Math.abs(amount));
    
    return isNegative ? `-${formatted}` : formatted;
  };

  const getPnLColor = (pnl: number) => {
    return pnl >= 0 ? 'text-profit' : 'text-loss';
  };

  const getPnLIcon = (pnl: number) => {
    return pnl >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />;
  };

  const summaryCards = [
    {
      title: "Account Balance",
      value: formatCurrency(data.accountBalance),
      icon: <Wallet className="w-4 h-4" />,
      description: "Base account balance"
    },
    {
      title: "Current Equity",
      value: formatCurrency(data.equity),
      icon: <DollarSign className="w-4 h-4" />,
      description: "Balance + floating PnL"
    },
    {
      title: "Total PnL",
      value: formatCurrency(data.totalPnL),
      icon: getPnLIcon(data.totalPnL),
      description: "All-time profit/loss",
      valueColor: getPnLColor(data.totalPnL)
    },
    {
      title: "Today's PnL",
      value: formatCurrency(data.todayPnL),
      icon: getPnLIcon(data.todayPnL),
      description: "Today's performance",
      valueColor: getPnLColor(data.todayPnL)
    },
    {
      title: "Open Positions",
      value: data.openPositions.toString(),
      icon: <Target className="w-4 h-4" />,
      description: "Active trades"
    },
    {
      title: "Free Margin",
      value: formatCurrency(data.freeMargin),
      icon: <PieChart className="w-4 h-4" />,
      description: "Available for trading"
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
      {summaryCards.map((card, index) => (
        <Card 
          key={index} 
          className="bg-card/50 backdrop-blur-sm border-border/50 hover:bg-hover-accent/10 transition-colors duration-200"
        >
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {card.title}
              </CardTitle>
              <div className="text-muted-foreground">
                {card.icon}
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-1">
              <div className={`text-lg font-bold tracking-tight ${card.valueColor || 'text-foreground'}`}>
                {card.value}
              </div>
              <p className="text-xs text-muted-foreground">
                {card.description}
              </p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};