import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/contexts/LanguageContext";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { MpesaPaymentModal } from "@/components/MpesaPaymentModal";
import { UssdMockup } from "@/components/UssdMockup";
import { ShoppingCart, Package, TrendingUp, Search, ArrowUpDown } from "lucide-react";
import type { FeedProduct, Order } from "@shared/schema";
import feedBagImage from "@assets/generated_images/Animal_feed_bags_product_photo_217a5ba8.png";

export default function FarmerDashboard() {
  const { t } = useLanguage();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [orderAmount, setOrderAmount] = useState(0);

  const { data: products = [], isLoading: productsLoading } = useQuery<FeedProduct[]>({
    queryKey: ["/api/feeds"],
  });

  const { data: orders = [], isLoading: ordersLoading } = useQuery<Order[]>({
    queryKey: ["/api/orders/my-orders"],
  });

  const stats = [
    {
      title: t("totalSpent"),
      value: `KES ${orders.reduce((sum, o) => sum + Number(o.totalAmount), 0).toLocaleString()}`,
      icon: TrendingUp,
      color: "text-primary",
    },
    {
      title: t("activeOrders"),
      value: orders.filter(o => !["delivered", "cancelled"].includes(o.status)).length,
      icon: Package,
      color: "text-blue-600",
    },
    {
      title: t("completedOrders"),
      value: orders.filter(o => o.status === "delivered").length,
      icon: ShoppingCart,
      color: "text-green-600",
    },
  ];

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const toggleProductSelection = (productId: string) => {
    setSelectedProducts(prev =>
      prev.includes(productId)
        ? prev.filter(id => id !== productId)
        : prev.length < 3
        ? [...prev, productId]
        : prev
    );
  };

  const handleQuickOrder = (product: FeedProduct) => {
    setOrderAmount(Number(product.price));
    setPaymentModalOpen(true);
  };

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
          <h1 className="text-3xl font-bold mb-2">{t("myDashboard")}</h1>
          <p className="text-muted-foreground">{t("browseFeeds")}</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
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

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Feed Catalog */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between gap-4">
                  <CardTitle>{t("feedCatalog")}</CardTitle>
                  <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      placeholder={t("search") + "..."}
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-9"
                      data-testid="input-search-feeds"
                    />
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                {productsLoading ? (
                  <div className="space-y-4">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="h-32 bg-muted animate-pulse rounded-lg" />
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredProducts.map((product) => (
                      <Card key={product.id} className="hover-elevate" data-testid={`card-product-${product.id}`}>
                        <CardContent className="p-4">
                          <div className="flex gap-4">
                            <img
                              src={feedBagImage}
                              alt={product.name}
                              className="w-20 h-20 object-cover rounded-lg"
                            />
                            <div className="flex-1 min-w-0">
                              <h3 className="font-semibold truncate">{product.name}</h3>
                              <p className="text-sm text-muted-foreground">{product.category}</p>
                              <div className="flex items-center gap-2 mt-2">
                                <span className="text-lg font-bold text-primary">
                                  KES {Number(product.price).toLocaleString()}
                                </span>
                                <span className="text-xs text-muted-foreground">/{product.unit}</span>
                              </div>
                            </div>
                          </div>
                          <div className="flex gap-2 mt-4">
                            <Button
                              size="sm"
                              variant={selectedProducts.includes(product.id) ? "default" : "outline"}
                              className="flex-1"
                              onClick={() => toggleProductSelection(product.id)}
                              disabled={selectedProducts.length >= 3 && !selectedProducts.includes(product.id)}
                              data-testid={`button-compare-${product.id}`}
                            >
                              <ArrowUpDown className="h-3 w-3 mr-1" />
                              {selectedProducts.includes(product.id) ? t("selectedOutOfThree") : t("compareNow")}
                            </Button>
                            <Button
                              size="sm"
                              onClick={() => handleQuickOrder(product)}
                              data-testid={`button-order-${product.id}`}
                            >
                              {t("orderFeed")}
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}

                {!productsLoading && filteredProducts.length === 0 && (
                  <div className="text-center py-12 text-muted-foreground">
                    {t("noFeedsFound")}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Recent Orders */}
            <Card>
              <CardHeader>
                <CardTitle>{t("myOrders")}</CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                {ordersLoading ? (
                  <div className="space-y-3">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="h-16 bg-muted animate-pulse rounded-lg" />
                    ))}
                  </div>
                ) : orders.length > 0 ? (
                  <div className="space-y-3">
                    {orders.slice(0, 5).map((order) => (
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
                          <div className="font-semibold">KES {Number(order.totalAmount).toLocaleString()}</div>
                        </div>
                        <Badge className={getStatusColor(order.status)}>
                          {t(order.status)}
                        </Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 text-muted-foreground">
                    {t("noOrdersYet")}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Comparison Panel */}
            {selectedProducts.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>{t("compareFeeds")} ({selectedProducts.length}/3)</CardTitle>
                </CardHeader>
                <CardContent className="p-4">
                  <div className="space-y-3">
                    {selectedProducts.map(productId => {
                      const product = products.find(p => p.id === productId);
                      if (!product) return null;
                      return (
                        <div key={product.id} className="p-3 rounded-lg border border-border">
                          <div className="font-medium text-sm">{product.name}</div>
                          <div className="text-xs text-muted-foreground">{product.category}</div>
                          <div className="text-primary font-bold mt-1">
                            KES {Number(product.price).toLocaleString()}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <Button
                    className="w-full mt-4"
                    variant="outline"
                    onClick={() => setSelectedProducts([])}
                  >
                    {t("clearSelection")}
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* USSD Mockup */}
            <UssdMockup />
          </div>
        </div>
      </div>

      <MpesaPaymentModal
        open={paymentModalOpen}
        onOpenChange={setPaymentModalOpen}
        amount={orderAmount}
        onPaymentComplete={() => {
          // Refresh orders after payment
        }}
      />
    </div>
  );
}
