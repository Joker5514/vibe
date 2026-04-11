import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Gift, ShoppingCart, TrendingUp, Award } from "lucide-react";

export default function LoyaltyDashboard() {
  const { data: loyalty } = trpc.loyalty.getAccount.useQuery();

  const tiers = [
    { name: "Bronze", minPoints: 0, color: "bg-amber-700" },
    { name: "Silver", minPoints: 500, color: "bg-gray-400" },
    { name: "Gold", minPoints: 1500, color: "bg-yellow-500" },
    { name: "Platinum", minPoints: 3000, color: "bg-purple-600" },
  ];

  const currentTier = tiers.find((t) => t.name === loyalty?.tier) || tiers[0];

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-12">
        <h1 className="text-4xl font-bold mb-2 text-foreground">Loyalty Rewards</h1>
        <p className="text-muted-foreground mb-8">Earn points with every purchase</p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Current Points</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">{loyalty?.currentPoints || 0}</div>
              <p className="text-xs text-muted-foreground mt-1">Points available</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Current Tier</CardTitle>
            </CardHeader>
            <CardContent>
              <div className={`inline-block px-3 py-1 rounded-full text-white font-semibold ${currentTier.color}`}>
                {currentTier.name}
              </div>
              <p className="text-xs text-muted-foreground mt-2">Tier benefits unlocked</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Next Milestone</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-secondary">
                {Math.max(0, (tiers.find((t) => t.minPoints > (loyalty?.currentPoints || 0))?.minPoints || 0) - (loyalty?.currentPoints || 0))}
              </div>
              <p className="text-xs text-muted-foreground mt-1">Points to next tier</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <h2 className="text-2xl font-bold mb-4 text-foreground">Tier Benefits</h2>
            <div className="space-y-3">
              {tiers.map((tier) => (
                <Card key={tier.name} className={loyalty?.tier === tier.name ? "border-primary border-2" : ""}>
                  <CardContent className="pt-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-foreground">{tier.name}</p>
                        <p className="text-sm text-muted-foreground">{tier.minPoints}+ points</p>
                      </div>
                      <Award className="h-6 w-6 text-primary" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-2xl font-bold mb-4 text-foreground">How to Earn Points</h2>
            <div className="space-y-3">
              <Card>
                <CardContent className="pt-4">
                  <div className="flex gap-3">
                    <ShoppingCart className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-foreground">1 point per $1 spent</p>
                      <p className="text-sm text-muted-foreground">On all purchases</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-4">
                  <div className="flex gap-3">
                    <Gift className="h-5 w-5 text-secondary flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-foreground">Bonus points</p>
                      <p className="text-sm text-muted-foreground">Birthday month & special events</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-4">
                  <div className="flex gap-3">
                    <TrendingUp className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-foreground">Tier multipliers</p>
                      <p className="text-sm text-muted-foreground">Higher tiers earn faster</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>

        <Card className="mt-8 bg-gradient-to-r from-primary/10 to-secondary/10 border-primary/20">
          <CardContent className="pt-6">
            <h3 className="text-lg font-semibold mb-2 text-foreground">Ready to redeem?</h3>
            <p className="text-muted-foreground mb-4">Use your points for discounts, free items, and exclusive rewards</p>
            <Button>Browse Rewards</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
