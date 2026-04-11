import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import AdminLayout from "@/components/AdminLayout";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

export default function AdminAnalytics() {
  // Mock analytics data
  const weeklyData = [
    { day: "Mon", orders: 12, revenue: 1200, customers: 8 },
    { day: "Tue", orders: 15, revenue: 1500, customers: 10 },
    { day: "Wed", orders: 18, revenue: 1800, customers: 12 },
    { day: "Thu", orders: 22, revenue: 2200, customers: 15 },
    { day: "Fri", orders: 25, revenue: 2500, customers: 18 },
    { day: "Sat", orders: 28, revenue: 2800, customers: 20 },
    { day: "Sun", orders: 20, revenue: 2000, customers: 14 },
  ];

  const productData = [
    { name: "T-Shirts", value: 45, color: "#9B4D96" },
    { name: "Hoodies", value: 25, color: "#D4AF37" },
    { name: "Hats", value: 20, color: "#000000" },
    { name: "Other", value: 10, color: "#888888" },
  ];

  const topProducts = [
    { name: "Classic T-Shirt", sales: 150, revenue: 3750 },
    { name: "Premium Hoodie", sales: 85, revenue: 2550 },
    { name: "Vintage Hat", sales: 62, revenue: 930 },
    { name: "Custom Design Tee", sales: 48, revenue: 1440 },
  ];

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold mb-2">Analytics</h1>
          <p className="text-muted-foreground">Store performance and insights</p>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold">$12,450</div>
              <p className="text-xs text-muted-foreground">Weekly Revenue</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold">140</div>
              <p className="text-xs text-muted-foreground">Weekly Orders</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold">97</div>
              <p className="text-xs text-muted-foreground">New Customers</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold">$89</div>
              <p className="text-xs text-muted-foreground">Avg Order Value</p>
            </CardContent>
          </Card>
        </div>

        {/* Weekly Trends */}
        <Card>
          <CardHeader>
            <CardTitle>Weekly Trends</CardTitle>
            <CardDescription>Orders and revenue by day</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="orders" stroke="#9B4D96" strokeWidth={2} />
                <Line type="monotone" dataKey="revenue" stroke="#D4AF37" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Product Sales Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>Product Sales Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={productData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {productData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Top Products */}
          <Card>
            <CardHeader>
              <CardTitle>Top Products</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {topProducts.map((product, idx) => (
                  <div key={idx} className="flex items-center justify-between pb-4 border-b last:border-0">
                    <div>
                      <p className="font-semibold">{product.name}</p>
                      <p className="text-sm text-muted-foreground">{product.sales} sales</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">${product.revenue.toFixed(2)}</p>
                      <div className="w-24 h-2 bg-muted rounded-full mt-1 overflow-hidden">
                        <div
                          className="h-full bg-primary"
                          style={{ width: `${(product.sales / 150) * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Customer Insights */}
        <Card>
          <CardHeader>
            <CardTitle>Customer Insights</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <p className="text-sm text-muted-foreground mb-2">Repeat Customers</p>
                <div className="text-3xl font-bold">34%</div>
                <p className="text-xs text-green-600 mt-1">↑ 5% from last week</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-2">Customer Retention</p>
                <div className="text-3xl font-bold">78%</div>
                <p className="text-xs text-green-600 mt-1">↑ 3% from last week</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-2">Avg Customer Lifetime Value</p>
                <div className="text-3xl font-bold">$342</div>
                <p className="text-xs text-green-600 mt-1">↑ 12% from last week</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
