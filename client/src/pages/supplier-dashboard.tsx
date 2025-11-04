import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/contexts/LanguageContext";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { Package, ShoppingBag, TrendingUp, DollarSign } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts";
import type { FeedProduct, Order } from "@shared/schema";

export default function SupplierDashboard() {
  const { t } = useLanguage();

  const { data: products = [] } = useQuery<FeedProduct[]>({
    queryKey: ["/api/feeds/my-products"],
  });

  const { data: orders = [] } = useQuery<Order[]>({
    queryKey: ["/api/orders/supplier-orders"],
  });

  const totalSales = orders
    .filter(o => o.status !== "cancelled")
    .reduce((sum, o) => sum + Number(o.totalAmount), 0);

  const stats = [
    {
      title: t("totalSales"),
      value: `KES ${totalSales.toLocaleString()}`,
      icon: DollarSign,
      color: "text-primary",
    },
    {
      title: t("pendingOrders"),
      value: orders.filter(o => o.status === "pending" || o.status === "confirmed").length,
      icon: ShoppingBag,
      color: "text-yellow-600",
    },
    {
      title: t("productsListed"),
      value: products.filter(p => p.isActive).length,
      icon: Package,
      color: "text-blue-600",
    },
    {
      title: t("completedOrders"),
      value: orders.filter(o => o.status === "delivered").length,
      icon: TrendingUp,
      color: "text-green-600",
    },
  ];

  // Mock sales data for charts
  const salesData = [
    { month: "Jan", sales: 12000 },
    { month: "Feb", sales: 19000 },
    { month: "Mar", sales: 15000 },
    { month: "Apr", sales: 25000 },
    { month: "May", sales: 22000 },
    { month: "Jun", sales: 30000 },
  ];

  const productPerformance = products.slice(0, 5).map(p => ({
    name: p.name.substring(0, 15),
    orders: Math.floor(Math.random() * 50) + 10,
  }));

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
      confirmed: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
      processing: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
      shipped: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200",
      in_transit: "bg-cyan-100 text-cyan-800 dark:bg-cyan-900 dark:text-cyan-200",
      delivered: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
      cancelled: "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200",
    };
    return colors[status] || colors.pending;
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-sm">FC</span>
              </div>
              <span className="text-xl font-semibold">FeedConnect</span>
            </div>
            <div className="flex items-center gap-4">
              <LanguageSwitcher />
              <Button variant="ghost" asChild data-testid="button-logout">
                <a href="/api/logout">{t("logout")}</a>
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">{t("productManagement")}</h1>
          <p className="text-muted-foreground">{t("salesAnalytics")}</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <Card key={idx} data-testid={`card-stat-${idx}`}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                      <p className="text-2xl font-bold mt-1">{stat.value}</p>
                    </div>
                    <div className={`h-12 w-12 rounded-lg bg-muted flex items-center justify-center ${stat.color}`}>
                      <Icon className="h-6 w-6" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Sales Trend */}
          <Card>
            <CardHeader>
              <CardTitle>{t("salesTrend")}</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={salesData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="sales" stroke="hsl(var(--primary))" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Product Performance */}
          <Card>
            <CardHeader>
              <CardTitle>{t("productPerformance")}</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={productPerformance}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="orders" fill="hsl(var(--primary))" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Products and Orders */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Products */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-4">
              <CardTitle>{t("myProducts")}</CardTitle>
              <Button size="sm" data-testid="button-add-product">
                {t("addProduct")}
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {products.slice(0, 6).map((product) => (
                  <div
                    key={product.id}
                    className="flex items-center justify-between p-4 rounded-lg border border-border hover-elevate"
                    data-testid={`product-item-${product.id}`}
                  >
                    <div className="flex-1">
                      <div className="font-medium">{product.name}</div>
                      <div className="text-sm text-muted-foreground">{product.category}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold text-primary">
                        KES {Number(product.price).toLocaleString()}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Stock: {product.stockQuantity}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Recent Orders */}
          <Card>
            <CardHeader>
              <CardTitle>{t("orderManagement")}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {orders.slice(0, 6).map((order) => (
                  <div
                    key={order.id}
                    className="flex items-center justify-between p-4 rounded-lg border border-border hover-elevate"
                    data-testid={`order-item-${order.id}`}
                  >
                    <div className="flex-1">
                      <div className="font-medium">#{order.id.slice(0, 8)}</div>
                      <div className="text-sm text-muted-foreground">
                        {new Date(order.createdAt!).toLocaleDateString()}
                      </div>
                    </div>
                    <div className="text-right mr-4">
                      <div className="font-semibold">
                        KES {Number(order.totalAmount).toLocaleString()}
                      </div>
                    </div>
                    <Badge className={getStatusColor(order.status)}>
                      {t(order.status)}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
