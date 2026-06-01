import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useClerk } from "@clerk/react";
import { clearLegacySessions } from "@/lib/authBridge";
import { 
  LayoutDashboard, 
  Users, 
  GraduationCap, 
  Building2, 
  CreditCard, 
  BarChart3, 
  BookOpen, 
  FileText, 
  Video, 
  ClipboardList, 
  Sparkles,
  Trophy,
  Menu,
  Bell,
  Search,
  Settings,
  Wallet,
  LogOut
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";

type Role = "admin" | "teacher" | "student" | "center" | "parent";

const getNavItems = (role: Role) => {
  switch (role) {
    case "admin":
      return [
        { title: "لوحة التحكم", href: "/admin", icon: LayoutDashboard },
        { title: "المعلمين", href: "/admin/teachers", icon: Users },
        { title: "الطلاب", href: "/admin/students", icon: GraduationCap },
        { title: "المراكز", href: "/admin/centers", icon: Building2 },
        { title: "الاشتراكات", href: "/admin/subscriptions", icon: CreditCard },
        { title: "التحليلات", href: "/admin/analytics", icon: BarChart3 },
        { title: "الإعدادات", href: "/admin/settings", icon: Settings },
      ];
    case "teacher":
      return [
        { title: "الرئيسية", href: "/teacher", icon: LayoutDashboard },
        { title: "المجموعات", href: "/teacher/groups", icon: Users },
        { title: "طلابي", href: "/teacher/students", icon: GraduationCap },
        { title: "الدروس", href: "/teacher/lessons", icon: BookOpen },
        { title: "الامتحانات", href: "/teacher/exams", icon: FileText },
        { title: "البث المباشر", href: "/teacher/live", icon: Video },
        { title: "الواجبات", href: "/teacher/assignments", icon: ClipboardList },
        { title: "محفظة المستحقات", href: "/teacher/earnings", icon: Wallet },
        { title: "التحليلات", href: "/teacher/analytics", icon: BarChart3 },
        { title: "المساعد الذكي", href: "/teacher/ai", icon: Sparkles },
      ];
    case "student":
      return [
        { title: "الرئيسية", href: "/student", icon: LayoutDashboard },
        { title: "مجموعاتي", href: "/student/groups", icon: Users },
        { title: "دروسي", href: "/student/lessons", icon: BookOpen },
        { title: "امتحاناتي", href: "/student/exams", icon: FileText },
        { title: "مدفوعاتي", href: "/student/payments", icon: CreditCard },
        { title: "تقدمي", href: "/student/progress", icon: Trophy },
      ];
    case "parent":
      return [
        { title: "الرئيسية", href: "/parent", icon: LayoutDashboard },
        { title: "الحضور", href: "/parent/attendance", icon: Users },
        { title: "الدرجات", href: "/parent/grades", icon: Trophy },
        { title: "المدفوعات", href: "/parent/payments", icon: CreditCard },
        { title: "الإشعارات", href: "/parent/notifications", icon: Bell },
      ];
    default:
      return [];
  }
};

export function DashboardLayout({ children, role }: { children: React.ReactNode; role: Role }) {
  const [location, setLocation] = useLocation();
  const { signOut } = useClerk();
  const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");
  const navItems = getNavItems(role);

  return (
    <div className="flex min-h-screen w-full bg-slate-50 dark:bg-slate-950">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 flex-col border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 md:flex">
        <div className="flex h-16 items-center border-b px-6 border-slate-200 dark:border-slate-800">
          <Link href="/" className="flex items-center gap-2 font-bold text-xl text-primary">
            <GraduationCap className="h-6 w-6" />
            <span>EduSaaS</span>
          </Link>
        </div>
        <div className="flex-1 overflow-auto py-4">
          <nav className="grid gap-1 px-4">
            {navItems.map((item) => {
              const isActive = location === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive 
                      ? "bg-primary text-primary-foreground" 
                      : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-50"
                  }`}
                >
                  <item.icon className="h-4 w-4" />
                  {item.title}
                </Link>
              );
            })}
          </nav>
        </div>
        <div className="border-t p-4 border-slate-200 dark:border-slate-800 space-y-2">
          <div className="flex items-center gap-3 rounded-lg bg-slate-100 dark:bg-slate-800 p-3">
            <Avatar className="h-9 w-9">
              <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${role}`} />
              <AvatarFallback>{role.charAt(0).toUpperCase()}</AvatarFallback>
            </Avatar>
            <div className="flex flex-col">
              <span className="text-sm font-semibold">حساب {role === "admin" ? "المدير" : role === "teacher" ? "المعلم" : role === "student" ? "الطالب" : role === "parent" ? "ولي الأمر" : "المركز"}</span>
              <span className="text-xs text-slate-500 dark:text-slate-400">{role}@edusaas.com</span>
            </div>
          </div>
          <Button
            variant="ghost"
            className="w-full justify-start gap-2 text-slate-600 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400"
            onClick={() => {
              clearLegacySessions();
              signOut({ redirectUrl: basePath || "/" });
            }}
            data-testid="button-logout"
          >
            <LogOut className="h-4 w-4" />
            تسجيل الخروج
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex flex-1 flex-col overflow-hidden">
        <header className="flex h-16 items-center justify-between border-b bg-white dark:bg-slate-900 px-4 md:px-6 border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-4">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-64 p-0">
                <div className="flex h-16 items-center border-b px-6 border-slate-200 dark:border-slate-800">
                  <Link href="/" className="flex items-center gap-2 font-bold text-xl text-primary">
                    <GraduationCap className="h-6 w-6" />
                    <span>EduSaaS</span>
                  </Link>
                </div>
                <div className="flex-1 overflow-auto py-4">
                  <nav className="grid gap-1 px-4">
                    {navItems.map((item) => {
                      const isActive = location === item.href;
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                            isActive 
                              ? "bg-primary text-primary-foreground" 
                              : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                          }`}
                        >
                          <item.icon className="h-4 w-4" />
                          {item.title}
                        </Link>
                      );
                    })}
                  </nav>
                </div>
              </SheetContent>
            </Sheet>
            <form className="hidden sm:block relative w-96">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-500" />
              <Input
                type="search"
                placeholder="ابحث في كل حاجة..."
                className="w-full bg-slate-100 dark:bg-slate-800 pl-9 border-none focus-visible:ring-1 focus-visible:ring-primary"
              />
            </form>
          </div>
          <div className="flex items-center gap-4">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="gap-2 hidden md:flex">
                  الحساب: <span className="font-bold">{role === "admin" ? "مدير" : role === "teacher" ? "معلم" : role === "student" ? "طالب" : role === "parent" ? "ولي أمر" : "مركز"}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setLocation("/admin")}>المدير العام</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setLocation("/teacher")}>معلم</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setLocation("/student")}>طالب</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setLocation("/parent")}>ولي أمر</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="h-5 w-5" />
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-red-500" />
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-8 w-8 rounded-full md:hidden">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${role}`} />
                    <AvatarFallback>{role.charAt(0).toUpperCase()}</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <div className="flex flex-col space-y-1 p-2">
                  <p className="text-sm font-medium leading-none">حساب {role === "admin" ? "المدير" : role === "teacher" ? "المعلم" : role === "student" ? "الطالب" : role === "parent" ? "ولي الأمر" : "المركز"}</p>
                  <p className="text-xs leading-none text-muted-foreground">{role}@edusaas.com</p>
                </div>
                <div className="border-t p-2">
                  <p className="px-2 text-xs font-semibold text-muted-foreground mb-1">تبديل الحساب</p>
                  <DropdownMenuItem onClick={() => setLocation("/admin")}>المدير العام</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setLocation("/teacher")}>معلم</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setLocation("/student")}>طالب</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setLocation("/parent")}>ولي أمر</DropdownMenuItem>
                </div>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>
        <div className="flex-1 overflow-auto p-4 md:p-6 lg:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
