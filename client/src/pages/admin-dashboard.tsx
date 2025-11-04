import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLanguage } from "@/contexts/LanguageContext";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { Users, DollarSign, Package, TrendingUp, CheckCircle, XCircle } from "lucide-react";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import type { User, Order } from "@shared/schema";

export default function AdminDashboard() {
  const { t } = useLanguage();

  const { data: users = [] } = useQuery<User[]>({
    queryKey: ["/api/admin/users"],
  });

  const { data: orders = [] } = useQuery<Order[]>({
    queryKey: ["/api/admin/orders"],
  });

  const pendingUsers = users.filter(u => u.approvalStatus === "pending");
  const totalTransactions = orders.length;
  const totalRevenue = orders
    .filter(o => o.status !== "cancelled")
    .reduce((sum, o) => sum + Number(o.totalAmount), 0);

  const stats = [
    {
      title: t("totalUsers"),
      value: users.length,
      icon: Users,
      color: "text-blue-600",
    },
    {
      title: t("pendingApprovals"),
      value: pendingUsers.length,
      icon: CheckCircle,
      color: "text-yellow-600",
    },
    {
      title: t("totalTransactions"),
      value: totalTransactions,
      icon: Package,
      color: "text-purple-600",
    },
    {
      title: t("platformRevenue"),
      value: `KES ${totalRevenue.toLocaleString()}`,
      icon: DollarSign,
      color: "text-green-600",
    },
  ];

  const roleDistribution = [
    { name: "Farmers", value: users.filter(u => u.role === "farmer").length, color: "hsl(var(--chart-1))" },
    { name: "Suppliers", value: users.filter(u => u.role === "supplier").length, color: "hsl(var(--chart-2))" },
    { name: "Delivery", value: users.filter(u => u.role === "delivery_partner").length, color: "hsl(var(--chart-3))" },
    { name: "Admins", value: users.filter(u => u.role === "admin").length, color: "hsl(var(--chart-4))" },
  ];

  const monthlyOrders = [
    { month: "Jan", orders: 45 },
    { month: "Feb", orders: 52 },
    { month: "Mar", orders: 48 },
    { month: "Apr", orders: 61 },
    { month: "May", orders: 55 },
    { month: "Jun", orders: 67 },
  ];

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
              <span className="text-xl font-semibold">FeedConnect Admin</span>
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
          <h1 className="text-3xl font-bold mb-2">{t("platformAnalytics")}</h1>
          <p className="text-muted-foreground">{t("userManagement")} & {t("systemReports")}</p>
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
          {/* User Role Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>{t("userManagement")}</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={roleDistribution}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {roleDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Monthly Orders */}
          <Card>
            <CardHeader>
              <CardTitle>{t("platformAnalytics")}</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={monthlyOrders}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="orders" fill="hsl(var(--primary))" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Tabs for User Management and Reports */}
        <Tabs defaultValue="users" className="space-y-6">
          <TabsList>
            <TabsTrigger value="users" data-testid="tab-users">{t("userManagement")}</TabsTrigger>
            <TabsTrigger value="approvals" data-testid="tab-approvals">{t("pendingApprovals")}</TabsTrigger>
            <TabsTrigger value="reports" data-testid="tab-reports">{t("systemReports")}</TabsTrigger>
          </TabsList>

          <TabsContent value="users">
            <Card>
              <CardHeader>
                <CardTitle>{t("totalUsers")}: {users.length}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="border-b border-border">
                      <tr className="text-left text-sm text-muted-foreground">
                        <th className="pb-3 font-medium">Name</th>
                        <th className="pb-3 font-medium">Email</th>
                        <th className="pb-3 font-medium">Role</th>
                        <th className="pb-3 font-medium">Status</th>
                        <th className="pb-3 font-medium">Joined</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {users.map((user) => (
                        <tr key={user.id} className="text-sm" data-testid={`user-row-${user.id}`}>
                          <td className="py-3">
                            {user.firstName} {user.lastName}
                          </td>
                          <td className="py-3 text-muted-foreground">{user.email}</td>
                          <td className="py-3">
                            <Badge variant="outline">{user.role}</Badge>
                          </td>
                          <td className="py-3">
                            <Badge
                              className={
                                user.approvalStatus === "approved"
                                  ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                                  : user.approvalStatus === "pending"
                                  ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
                                  : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
                              }
                            >
                              {user.approvalStatus}
                            </Badge>
                          </td>
                          <td className="py-3 text-muted-foreground">
                            {user.createdAt && new Date(user.createdAt).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="approvals">
            <Card>
              <CardHeader>
                <CardTitle>{t("pendingApprovals")}: {pendingUsers.length}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {pendingUsers.map((user) => (
                    <Card key={user.id} className="hover-elevate" data-testid={`pending-user-${user.id}`}>
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="font-semibold">
                              {user.firstName} {user.lastName}
                            </div>
                            <div className="text-sm text-muted-foreground">{user.email}</div>
                            <div className="mt-2">
                              <Badge>{user.role}</Badge>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              data-testid={`button-approve-${user.id}`}
                            >
                              <CheckCircle className="h-4 w-4 mr-1" />
                              {t("approveUser")}
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              data-testid={`button-reject-${user.id}`}
                            >
                              <XCircle className="h-4 w-4 mr-1" />
                              {t("rejectUser")}
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                  {pendingUsers.length === 0 && (
                    <div className="text-center py-12 text-muted-foreground">
                      {t("noPendingApprovals")}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="reports">
            <Card>
              <CardHeader>
                <CardTitle>{t("systemReports")}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-6 rounded-lg border border-border">
                    <h3 className="font-semibold mb-2">{t("platformSummary")}</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <div className="text-muted-foreground">{t("totalUsers")}</div>
                        <div className="text-2xl font-bold">{users.length}</div>
                      </div>
                      <div>
                        <div className="text-muted-foreground">{t("totalTransactions")}</div>
                        <div className="text-2xl font-bold">{orders.length}</div>
                      </div>
                      <div>
                        <div className="text-muted-foreground">{t("successRate")}</div>
                        <div className="text-2xl font-bold">
                          {orders.length > 0
                            ? Math.round(
                                (orders.filter(o => o.status === "delivered").length / orders.length) * 100
                              )
                            : 0}
                          %
                        </div>
                      </div>
                      <div>
                        <div className="text-muted-foreground">{t("revenue")}</div>
                        <div className="text-2xl font-bold">KES {(totalRevenue / 1000).toFixed(0)}K</div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
