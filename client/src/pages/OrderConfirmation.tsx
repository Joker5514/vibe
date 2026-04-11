import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useRoute, useLocation } from "wouter";
import { CheckCircle, Download, Share2 } from "lucide-react";

export default function OrderConfirmation() {
  const [match, params] = useRoute("/order-confirmation/:id");
  const [, navigate] = useLocation();
  const orderId = params?.id;

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-2xl mx-auto">
          {/* Success Message */}
          <div className="text-center mb-12">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h1 className="text-4xl font-bold mb-2">Order Confirmed!</h1>
            <p className="text-xl text-muted-foreground mb-2">
              Thank you for your purchase
            </p>
            <p className="text-sm text-muted-foreground">
              Order ID: <span className="font-mono font-semibold">#{orderId}</span>
            </p>
          </div>

          {/* Order Details */}
          <Card className="p-8 mb-6">
            <h2 className="text-2xl font-bold mb-6">What's Next?</h2>
            <div className="space-y-4">
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center font-bold">
                  1
                </div>
                <div>
                  <h3 className="font-semibold mb-1">Order Processing</h3>
                  <p className="text-sm text-muted-foreground">
                    We're preparing your custom shirts for production. You'll receive a confirmation email shortly.
                  </p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center font-bold">
                  2
                </div>
                <div>
                  <h3 className="font-semibold mb-1">Production</h3>
                  <p className="text-sm text-muted-foreground">
                    Your designs are being printed and quality checked. This typically takes 2-3 business days.
                  </p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center font-bold">
                  3
                </div>
                <div>
                  <h3 className="font-semibold mb-1">Shipping</h3>
                  <p className="text-sm text-muted-foreground">
                    Once shipped, you'll receive tracking information. Standard shipping takes 5-7 business days.
                  </p>
                </div>
              </div>
            </div>
          </Card>

          {/* Actions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button
              variant="outline"
              className="w-full"
              onClick={() => navigate(`/orders/${orderId}`)}
            >
              View Order Details
            </Button>
            <Button
              variant="outline"
              className="w-full"
              onClick={() => {}}
            >
              <Download className="w-4 h-4 mr-2" />
              Download Invoice
            </Button>
            <Button
              variant="outline"
              className="w-full"
              onClick={() => {}}
            >
              <Share2 className="w-4 h-4 mr-2" />
              Share Order
            </Button>
          </div>

          {/* Continue Shopping */}
          <div className="text-center mt-12">
            <p className="text-muted-foreground mb-4">Ready to create more?</p>
            <Button onClick={() => navigate("/products")}>
              Continue Shopping
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
