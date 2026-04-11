import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function SpinnerWheelPage() {
  const { user, loading: authLoading } = useAuth();
  const [isSpinning, setIsSpinning] = useState(false);
  const [won, setWon] = useState<string | null>(null);

  const { data: wheel, isLoading } = trpc.spinner.getActiveWheel.useQuery(undefined, {
    enabled: !!user,
  });

  const spinMutation = trpc.spinner.spin.useMutation({
    onSuccess: (result) => {
      setWon(result.reward);
      toast.success(result.message);
      setIsSpinning(false);
    },
    onError: (error) => {
      toast.error("Failed to spin. Please try again.");
      setIsSpinning(false);
    },
  });

  const handleSpin = async () => {
    if (!wheel || isSpinning) return;
    setIsSpinning(true);
    setWon(null);
    await spinMutation.mutateAsync({ wheelId: wheel.id });
  };

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="p-8 text-center max-w-md">
          <h2 className="text-2xl font-bold mb-4">Sign In Required</h2>
          <p className="text-muted-foreground mb-6">
            Please sign in to spin the lucky wheel and win amazing rewards!
          </p>
          <Button className="w-full">Sign In</Button>
        </Card>
      </div>
    );
  }

  if (!wheel) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="p-8 text-center max-w-md">
          <p className="text-muted-foreground">No active spinner wheel available.</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-card p-4">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-2">Lucky Spin Wheel</h1>
          <p className="text-muted-foreground">
            Spin once and win amazing rewards! Limited to one spin per customer.
          </p>
        </div>

        <Card className="p-8 mb-8">
          <div className="flex justify-center mb-8">
            <div className="relative w-64 h-64">
              <svg
                viewBox="0 0 200 200"
                className="w-full h-full"
                style={{
                  filter: "drop-shadow(0 10px 20px rgba(0,0,0,0.2))",
                }}
              >
                {wheel.segments.map((segment, index) => {
                  const angle = (360 / wheel.segments.length) * index;
                  const startAngle = (angle * Math.PI) / 180;
                  const endAngle = ((angle + 360 / wheel.segments.length) * Math.PI) / 180;

                  const x1 = 100 + 90 * Math.cos(startAngle);
                  const y1 = 100 + 90 * Math.sin(startAngle);
                  const x2 = 100 + 90 * Math.cos(endAngle);
                  const y2 = 100 + 90 * Math.sin(endAngle);

                  const largeArc = 360 / wheel.segments.length > 180 ? 1 : 0;

                  return (
                    <g key={segment.id}>
                      <path
                        d={`M 100 100 L ${x1} ${y1} A 90 90 0 ${largeArc} 1 ${x2} ${y2} Z`}
                        fill={segment.color}
                        stroke="white"
                        strokeWidth="2"
                      />
                      <text
                        x={100 + 60 * Math.cos((startAngle + endAngle) / 2)}
                        y={100 + 60 * Math.sin((startAngle + endAngle) / 2)}
                        textAnchor="middle"
                        dy="0.3em"
                        className="text-xs font-bold fill-white"
                      >
                        {segment.label}
                      </text>
                    </g>
                  );
                })}
                <circle cx="100" cy="100" r="15" fill="white" stroke="black" strokeWidth="2" />
              </svg>

              <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-2">
                <div className="w-0 h-0 border-l-4 border-r-4 border-t-8 border-l-transparent border-r-transparent border-t-accent"></div>
              </div>
            </div>
          </div>

          {won && (
            <div className="mb-6 p-4 bg-accent/10 rounded-lg text-center">
              <p className="text-lg font-semibold text-accent">🎉 You won: {won}!</p>
              <p className="text-sm text-muted-foreground mt-2">
                Your reward has been added to your account. Check your dashboard to claim it.
              </p>
            </div>
          )}

          <div className="flex justify-center mb-6">
            <Button
              onClick={handleSpin}
              disabled={isSpinning || spinMutation.isPending}
              size="lg"
              className="bg-primary hover:bg-primary/90 text-lg px-8 py-6"
            >
              {isSpinning || spinMutation.isPending ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Spinning...
                </>
              ) : (
                "Spin Now"
              )}
            </Button>
          </div>

          <p className="text-sm text-muted-foreground text-center">
            Expires on {wheel.expiresAt.toLocaleDateString()}
          </p>
        </Card>

        <Card className="p-6 bg-muted/50">
          <h3 className="font-semibold mb-3">How It Works</h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>✓ Click "Spin Now" to spin the wheel</li>
            <li>✓ Win one of six amazing rewards</li>
            <li>✓ Rewards include discounts, free shipping, and exclusive items</li>
            <li>✓ Limited to one spin per customer</li>
            <li>✓ Rewards expire in 30 days</li>
          </ul>
        </Card>
      </div>
    </div>
  );
}
