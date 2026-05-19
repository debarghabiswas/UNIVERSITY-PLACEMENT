import { Card, CardContent } from "@/components/ui/card";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { Stat } from "@/data/stats";

interface StatsCardProps {
  stat: Stat;
}

const StatsCard = ({ stat }: StatsCardProps) => {
  const TrendIcon = 
    stat.trend === "up" ? TrendingUp : 
    stat.trend === "down" ? TrendingDown : 
    Minus;

  const trendColor = 
    stat.trend === "up" ? "text-green-600" : 
    stat.trend === "down" ? "text-destructive" : 
    "text-muted-foreground";

  return (
    <Card className="transition-smooth hover:shadow-lg">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground">
              {stat.label}
            </p>
            <h3 className="text-3xl font-bold text-foreground mt-2">
              {stat.value}
            </h3>
            <div className={`flex items-center gap-1 mt-2 text-sm ${trendColor}`}>
              <TrendIcon className="h-4 w-4" />
              <span>{stat.change}</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default StatsCard;
