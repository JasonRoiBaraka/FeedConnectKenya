import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/contexts/LanguageContext";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { Truck, Package, MapPin, Clock } from "lucide-react";
import type { Delivery } from "@shared/schema";

export default function DeliveryDashboard() {
  const { t } = useLanguage();

  const { data: deliveries = [] } = useQuery<Delivery[]>({
    queryKey: ["/api/deliveries/assigned"],
  });

  const stats = [
    {
      title: t("assignedDeliveries"),
      value: deliveries.filter(d => d.status === "assigned").length,
      icon: Package,
      color: "text-yellow-600",
    },
    {
      title: t("inTransit"),
      value: deliveries.filter(d => d.status === "in_transit" || d.status === "picked_up").length,
      icon: Truck,
      color: "text-blue-600",
    },
    {
      title: t("delivered"),
      value: deliveries.filter(d => d.status === "delivered").length,
      icon: Clock,
      color: "text-green-600",
    },
  ];

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      assigned: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
      picked_up: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
      in_transit: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200",
      delivered: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
      failed: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
    };
    return colors[status] || colors.assigned;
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
          <h1 className="text-3xl font-bold mb-2">{t("assignedDeliveries")}</h1>
          <p className="text-muted-foreground">{t("updateStatus")}</p>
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
          {/* Deliveries List */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>{t("assignedDeliveries")}</CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-4">
                  {deliveries.map((delivery) => (
                    <Card
                      key={delivery.id}
                      className="hover-elevate"
                      data-testid={`delivery-item-${delivery.id}`}
                    >
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <span className="font-semibold">#{delivery.orderId.slice(0, 8)}</span>
                              <Badge className={getStatusColor(delivery.status)}>
                                {t(delivery.status)}
                              </Badge>
                            </div>
                            <div className="space-y-2 text-sm">
                              <div className="flex items-start gap-2">
                                <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                                <div>
                                  <div className="font-medium">Pickup</div>
                                  <div className="text-muted-foreground">
                                    {delivery.pickupAddress || "Supplier location"}
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-start gap-2">
                                <MapPin className="h-4 w-4 text-primary mt-0.5" />
                                <div>
                                  <div className="font-medium">Delivery</div>
                                  <div className="text-muted-foreground">
                                    {delivery.deliveryAddress}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="flex gap-2">
                          {delivery.status === "assigned" && (
                            <Button
                              size="sm"
                              className="flex-1"
                              data-testid={`button-pickup-${delivery.id}`}
                            >
                              {t("markAsPickedUp")}
                            </Button>
                          )}
                          {(delivery.status === "picked_up" || delivery.status === "in_transit") && (
                            <Button
                              size="sm"
                              className="flex-1"
                              data-testid={`button-deliver-${delivery.id}`}
                            >
                              {t("markAsDelivered")}
                            </Button>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}

                  {deliveries.length === 0 && (
                    <div className="text-center py-12 text-muted-foreground">
                      {t("noDeliveriesAssigned")}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Map Mockup */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle>{t("deliveryRoute")}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="aspect-square bg-muted rounded-lg flex items-center justify-center">
                  <div className="text-center text-muted-foreground">
                    <MapPin className="h-12 w-12 mx-auto mb-2 text-primary" />
                    <p className="text-sm">{t("mapView")}</p>
                    <p className="text-xs">{t("routeOptimization")}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="mt-6">
              <CardHeader>
                <CardTitle>{t("deliveryHistory")}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {deliveries
                    .filter(d => d.status === "delivered")
                    .slice(0, 5)
                    .map((delivery) => (
                      <div
                        key={delivery.id}
                        className="p-3 rounded-lg border border-border"
                      >
                        <div className="text-sm font-medium">#{delivery.orderId.slice(0, 8)}</div>
                        <div className="text-xs text-muted-foreground">
                          {delivery.actualDeliveryDate &&
                            new Date(delivery.actualDeliveryDate).toLocaleDateString()}
                        </div>
                      </div>
                    ))}
                  {deliveries.filter(d => d.status === "delivered").length === 0 && (
                    <div className="text-center py-6 text-sm text-muted-foreground">
                      {t("noCompletedDeliveries")}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
