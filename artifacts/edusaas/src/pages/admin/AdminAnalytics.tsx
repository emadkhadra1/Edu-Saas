import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useGetRevenueAnalytics, useGetStudentAnalytics } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Area, AreaChart, Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import { GetRevenueAnalyticsPeriod, GetStudentAnalyticsPeriod } from "@workspace/api-client-react";

export default function AdminAnalytics() {
  const [period, setPeriod] = useState<"7d"|"30d"|"90d"|"1y">("30d");
  
  const { data: revenueData, isLoading: revenueLoading } = useGetRevenueAnalytics({ period: period as GetRevenueAnalyticsPeriod });
  const { data: studentData, isLoading: studentLoading } = useGetStudentAnalytics({ period: period as GetStudentAnalyticsPeriod });

  return (
    <DashboardLayout role="admin">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">Deep dive into platform metrics / تعمق في مقاييس المنصة</p>
          </div>
          <Select value={period} onValueChange={(v: any) => setPeriod(v)}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select period" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Last 7 Days</SelectItem>
              <SelectItem value="30d">Last 30 Days</SelectItem>
              <SelectItem value="90d">Last 90 Days</SelectItem>
              <SelectItem value="1y">Last Year</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Revenue Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Revenue Trend / اتجاه الإيرادات</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[350px] w-full">
                {revenueLoading ? (
                  <div className="w-full h-full bg-slate-100 dark:bg-slate-800 animate-pulse rounded-md" />
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={revenueData?.chartData ?? []}>
                      <defs>
                        <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="date" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                      <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}`} />
                      <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--background))' }} />
                      <Area type="monotone" dataKey="revenue" stroke="hsl(var(--primary))" strokeWidth={2} fillOpacity={1} fill="url(#colorRev)" />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Student Growth Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Student Growth / نمو الطلاب</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[350px] w-full">
                {studentLoading ? (
                  <div className="w-full h-full bg-slate-100 dark:bg-slate-800 animate-pulse rounded-md" />
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={studentData?.chartData ?? []}>
                      <XAxis dataKey="date" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                      <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                      <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--background))' }} />
                      <Bar dataKey="new" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Revenue Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle>Revenue Breakdown / تفصيل الإيرادات</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
                <p className="text-sm text-slate-500 mb-1">Teacher Plans</p>
                <p className="text-2xl font-bold">${revenueData?.breakdown?.teacherPlans?.toLocaleString() ?? 0}</p>
              </div>
              <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
                <p className="text-sm text-slate-500 mb-1">Center Plans</p>
                <p className="text-2xl font-bold">${revenueData?.breakdown?.centerPlans?.toLocaleString() ?? 0}</p>
              </div>
              <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
                <p className="text-sm text-slate-500 mb-1">Student Subs</p>
                <p className="text-2xl font-bold">${revenueData?.breakdown?.studentSubscriptions?.toLocaleString() ?? 0}</p>
              </div>
              <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
                <p className="text-sm text-slate-500 mb-1">AI Credits</p>
                <p className="text-2xl font-bold">${revenueData?.breakdown?.aiCredits?.toLocaleString() ?? 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
