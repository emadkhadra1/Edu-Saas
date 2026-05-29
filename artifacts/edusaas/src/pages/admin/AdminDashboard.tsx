import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useGetDashboardStats, useGetRevenueAnalytics, useGetTopTeachers } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Building2, CreditCard, TrendingUp } from "lucide-react";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function AdminDashboard() {
  const { data: stats, isLoading: statsLoading } = useGetDashboardStats();
  const { data: analytics, isLoading: analyticsLoading } = useGetRevenueAnalytics();
  const { data: topTeachers, isLoading: topTeachersLoading } = useGetTopTeachers();

  return (
    <DashboardLayout role="admin">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Super Admin Dashboard</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Platform overview and key metrics / نظرة عامة على المنصة والمقاييس الرئيسية</p>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-500">Total Teachers</CardTitle>
              <Users className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalTeachers?.toLocaleString() ?? "-"}</div>
              <p className="text-xs text-emerald-500 font-medium mt-1">+12% from last month</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-500">Total Students</CardTitle>
              <Users className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalStudents?.toLocaleString() ?? "-"}</div>
              <p className="text-xs text-emerald-500 font-medium mt-1">+8% from last month</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-500">Active Centers</CardTitle>
              <Building2 className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalCenters?.toLocaleString() ?? "-"}</div>
              <p className="text-xs text-emerald-500 font-medium mt-1">+2% from last month</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-500">Monthly Recurring Revenue (MRR)</CardTitle>
              <CreditCard className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${stats?.mrr?.toLocaleString() ?? "-"}</div>
              <p className="text-xs text-emerald-500 font-medium mt-1">+24% from last month</p>
            </CardContent>
          </Card>
        </div>

        {/* Charts & Lists Grid */}
        <div className="grid gap-6 lg:grid-cols-7">
          {/* Revenue Chart */}
          <Card className="col-span-1 lg:col-span-4">
            <CardHeader>
              <CardTitle>Revenue Analytics / تحليلات الإيرادات</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] w-full">
                {analyticsLoading ? (
                  <div className="w-full h-full bg-slate-100 dark:bg-slate-800 animate-pulse rounded-md" />
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={analytics?.chartData ?? []}>
                      <defs>
                        <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="date" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                      <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}`} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: 'hsl(var(--background))', borderRadius: '8px', border: '1px solid hsl(var(--border))' }}
                        itemStyle={{ color: 'hsl(var(--foreground))' }}
                      />
                      <Area type="monotone" dataKey="revenue" stroke="hsl(var(--primary))" strokeWidth={2} fillOpacity={1} fill="url(#colorRevenue)" />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Top Teachers */}
          <Card className="col-span-1 lg:col-span-3">
            <CardHeader>
              <CardTitle>Top Performing Teachers / أفضل المعلمين</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {topTeachersLoading ? (
                  [1, 2, 3, 4].map(i => <div key={i} className="h-12 w-full bg-slate-100 dark:bg-slate-800 animate-pulse rounded-md" />)
                ) : (
                  topTeachers?.map((teacher) => (
                    <div key={teacher.id} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Avatar>
                          <AvatarImage src={teacher.avatar} />
                          <AvatarFallback>{teacher.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-sm font-medium leading-none">{teacher.name}</p>
                          <p className="text-xs text-slate-500 mt-1">{teacher.subject}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold">${teacher.revenue.toLocaleString()}</p>
                        <p className="text-xs text-emerald-500 flex items-center justify-end gap-1 mt-1">
                          <TrendingUp className="h-3 w-3" />
                          {teacher.growth}%
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
