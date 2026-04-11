import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import AIAssistant from "./pages/AIAssistant";
import ProductCustomizer from "./pages/ProductCustomizer";
import DesignGenerator from "./pages/DesignGenerator";
import LoyaltyDashboard from "./pages/LoyaltyDashboard";
import AdminLayout from "./components/AdminLayout";
import AdminDashboard from "./pages/admin/Dashboard";
import AdminOrders from "./pages/admin/Orders";
import AdminCustomers from "./pages/admin/Customers";
import AdminFulfillment from "./pages/admin/Fulfillment";
import AdminAnalytics from "./pages/admin/Analytics";
import AdminAuditLogs from "./pages/admin/AuditLogs";
import AdminMarketplace from "./pages/admin/Marketplace";
import Products from "./pages/Products";
import Cart from "./pages/Cart";

function Router() {
  // make sure to consider if you need authentication for certain routes
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/ai-assistant"} component={AIAssistant} />
      <Route path={"/design-generator"} component={DesignGenerator} />
      <Route path={"/customize/:productId"} component={ProductCustomizer} />
      <Route path={"/customize"} component={ProductCustomizer} />
      <Route path={"/loyalty"} component={LoyaltyDashboard} />
      <Route path={"/admin"} component={AdminDashboard} />
      <Route path={"/admin/orders"} component={AdminOrders} />
      <Route path={"/admin/customers"} component={AdminCustomers} />
      <Route path={"/admin/fulfillment"} component={AdminFulfillment} />
      <Route path={"/admin/analytics"} component={AdminAnalytics} />
      <Route path={"/admin/audit-logs"} component={AdminAuditLogs} />
      <Route path={"/admin/marketplace"} component={AdminMarketplace} />
      <Route path={"/products"} component={Products} />
      <Route path={"/cart"} component={Cart} />
      <Route path={"/404"} component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

// NOTE: About Theme
// - First choose a default theme according to your design style (dark or light bg), than change color palette in index.css
//   to keep consistent foreground/background color across components
// - If you want to make theme switchable, pass `switchable` ThemeProvider and use `useTheme` hook

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="light"
        // switchable
      >
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
