import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import AdminLayout from "@/components/AdminLayout";
import { CheckCircle, Clock, AlertCircle, Truck } from "lucide-react";

export default function AdminFulfillment() {
  const [selectedTab, setSelectedTab] = useState("pending");

  // Mock fulfillment data
  const mockFulfillment = {
    pending: [
      { id: 1001, customer: "John Doe", items: 2, weight: "0.5 lbs", address: "123 Main St, NY", createdAt: "2024-04-10" },
      { id: 1002, customer: "Jane Smith", items: 1, weight: "0.3 lbs", address: "456 Oak Ave, CA", createdAt: "2024-04-11" },
    ],
    inProgress: [
      { id: 1003, customer: "Bob Johnson", items: 3, weight: "1.2 lbs", address: "789 Pine Rd, IL", createdAt: "2024-04-09" },
      { id: 1004, customer: "Alice Williams", items: 1, weight: "0.4 lbs", address: "321 Elm St, TX", createdAt: "2024-04-08" },
    ],
    readyToShip: [
      { id: 1005, customer: "Charlie Brown", items: 2, weight: "0.6 lbs", address: "654 Maple Dr, FL", createdAt: "2024-04-07" },
      { id: 1006, customer: "Diana Prince", items: 1, weight: "0.3 lbs", address: "987 Cedar Ln, WA", createdAt: "2024-04-06" },
    ],
  };

  const currentItems = mockFulfillment[selectedTab as keyof typeof mockFulfillment] || [];

  const stats = {
    pending: mockFulfillment.pending.length,
    inProgress: mockFulfillment.inProgress.length,
    readyToShip: mockFulfillment.readyToShip.length,
    totalItems: Object.values(mockFulfillment).reduce((sum, arr) => sum + arr.length, 0),
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold mb-2">Fulfillment Queue</h1>
          <p className="text-muted-foreground">Manage order fulfillment and shipping</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold text-orange-600">{stats.pending}</div>
              <p className="text-xs text-muted-foreground">Pending</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold text-blue-600">{stats.inProgress}</div>
              <p className="text-xs text-muted-foreground">In Progress</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold text-green-600">{stats.readyToShip}</div>
              <p className="text-xs text-muted-foreground">Ready to Ship</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold">{stats.totalItems}</div>
              <p className="text-xs text-muted-foreground">Total Orders</p>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b">
          <button
            onClick={() => setSelectedTab("pending")}
            className={`px-4 py-2 font-medium border-b-2 transition-all ${
              selectedTab === "pending"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <Clock className="w-4 h-4 inline mr-2" />
            Pending ({stats.pending})
          </button>
          <button
            onClick={() => setSelectedTab("inProgress")}
            className={`px-4 py-2 font-medium border-b-2 transition-all ${
              selectedTab === "inProgress"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <AlertCircle className="w-4 h-4 inline mr-2" />
            In Progress ({stats.inProgress})
          </button>
          <button
            onClick={() => setSelectedTab("readyToShip")}
            className={`px-4 py-2 font-medium border-b-2 transition-all ${
              selectedTab === "readyToShip"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <CheckCircle className="w-4 h-4 inline mr-2" />
            Ready to Ship ({stats.readyToShip})
          </button>
        </div>

        {/* Fulfillment Items */}
        <div className="space-y-4">
          {currentItems.length === 0 ? (
            <Card>
              <CardContent className="pt-6 text-center">
                <p className="text-muted-foreground">No items in this queue</p>
              </CardContent>
            </Card>
          ) : (
            currentItems.map((item: any) => (
              <Card key={item.id}>
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <h3 className="text-lg font-semibold">Order #{item.id}</h3>
                        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary">
                          {item.items} items
                        </span>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <p className="text-muted-foreground">Customer</p>
                          <p className="font-medium">{item.customer}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Weight</p>
                          <p className="font-medium">{item.weight}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Address</p>
                          <p className="font-medium">{item.address}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Created</p>
                          <p className="font-medium">{item.createdAt}</p>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2 ml-4">
                      {selectedTab === "pending" && (
                        <>
                          <Button size="sm" variant="outline">Skip</Button>
                          <Button size="sm">Start Packing</Button>
                        </>
                      )}
                      {selectedTab === "inProgress" && (
                        <>
                          <Button size="sm" variant="outline">Resume</Button>
                          <Button size="sm">Mark Ready</Button>
                        </>
                      )}
                      {selectedTab === "readyToShip" && (
                        <>
                          <Button size="sm" variant="outline">Print Label</Button>
                          <Button size="sm">
                            <Truck className="w-4 h-4 mr-2" />
                            Ship
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
