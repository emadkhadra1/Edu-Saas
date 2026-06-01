import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useListParentNotifications, getListParentNotificationsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Bell, CreditCard, FileText, BookOpen, Settings, Check } from "lucide-react";
import { useRequireParentSession } from "@/lib/parentSession";

const typeConfig: Record<string, { icon: React.ElementType; label: string; color: string; bg: string }> = {
  payment: { icon: CreditCard, label: "مدفوعات", color: "text-emerald-600", bg: "bg-emerald-100 dark:bg-emerald-900/30" },
  exam: { icon: FileText, label: "امتحانات", color: "text-blue-600", bg: "bg-blue-100 dark:bg-blue-900/30" },
  lesson: { icon: BookOpen, label: "دروس", color: "text-violet-600", bg: "bg-violet-100 dark:bg-violet-900/30" },
  system: { icon: Settings, label: "نظام", color: "text-slate-600", bg: "bg-slate-100 dark:bg-slate-800" },
  assignment: { icon: Check, label: "واجبات", color: "text-amber-600", bg: "bg-amber-100 dark:bg-amber-900/30" },
};

export default function ParentNotifications() {
  const session = useRequireParentSession();
  const parentId = session?.id ?? "";

  const { data: notifications = [], isLoading } = useListParentNotifications(parentId, {
    query: { enabled: !!parentId, queryKey: getListParentNotificationsQueryKey(parentId) },
  });

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <DashboardLayout role="parent">
      <div className="space-y-6 max-w-3xl">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">الإشعارات</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">تابع آخر التحديثات والتنبيهات</p>
          </div>
          {unreadCount > 0 && (
            <Badge className="text-sm px-3 py-1">{unreadCount} غير مقروءة</Badge>
          )}
        </div>

        {isLoading ? (
          <div className="text-center py-12 text-slate-500">جاري التحميل...</div>
        ) : notifications.length === 0 ? (
          <Card>
            <CardContent className="py-16 flex flex-col items-center gap-4">
              <Bell className="h-12 w-12 text-slate-300 dark:text-slate-600" />
              <p className="text-slate-500 text-lg font-medium">مفيش إشعارات دلوقتي</p>
              <p className="text-slate-400 text-sm">هتظهر هنا لما تيجي إشعارات جديدة</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {notifications.map((notification) => {
              const config = typeConfig[notification.type] ?? typeConfig.system;
              const Icon = config.icon;
              return (
                <div
                  key={notification.id}
                  className={`flex items-start gap-4 p-4 rounded-xl border transition-colors ${
                    notification.read
                      ? "border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900"
                      : "border-primary/20 bg-primary/5 dark:bg-primary/10"
                  }`}
                >
                  <div className={`p-2.5 rounded-lg shrink-0 ${config.bg}`}>
                    <Icon className={`h-5 w-5 ${config.color}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-semibold text-sm">{notification.titleAr || notification.title}</p>
                      {!notification.read && (
                        <span className="h-2 w-2 rounded-full bg-primary shrink-0" />
                      )}
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {notification.messageAr || notification.message}
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <Badge variant="outline" className="text-xs">{config.label}</Badge>
                      <span className="text-xs text-slate-400">
                        {new Date(notification.createdAt).toLocaleDateString("ar-EG", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
