import { useState } from "react";
import { Link, useLocation } from "wouter";
import { GraduationCap, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const ROLE_LABELS: Record<"admin" | "teacher" | "student", string> = {
  admin: "مدير",
  teacher: "معلم",
  student: "طالب",
};

function getNextParam(): string | null {
  if (typeof window === "undefined") return null;
  const next = new URLSearchParams(window.location.search).get("next");
  if (!next || !next.startsWith("/")) return null;
  return next;
}

export default function Login() {
  const [, setLocation] = useLocation();
  const next = getNextParam();
  const [role, setRole] = useState<"admin" | "teacher" | "student">(
    next?.startsWith("/student") ? "student" : "teacher",
  );

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (next) {
      setLocation(next);
      return;
    }
    if (role === "admin") setLocation("/admin");
    if (role === "teacher") setLocation("/teacher");
    if (role === "student") setLocation("/student");
  };

  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 p-4">
      <Link href="/" className="flex items-center gap-2 mb-8">
        <GraduationCap className="h-8 w-8 text-primary" />
        <span className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">EduSaaS</span>
      </Link>
      
      <Card className="w-full max-w-md shadow-xl border-slate-200 dark:border-slate-800">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold text-center">أهلًا بعودتك</CardTitle>
          <CardDescription className="text-center">
            اختر نوع حسابك للمتابعة
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-2 mb-6">
            {(["student", "teacher", "admin"] as const).map((r) => (
              <Button
                key={r}
                variant={role === r ? "default" : "outline"}
                onClick={() => setRole(r)}
              >
                {ROLE_LABELS[r]}
              </Button>
            ))}
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">البريد الإلكتروني</Label>
              <Input id="email" type="email" placeholder="m@example.com" required defaultValue={`demo@${role}.com`} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">كلمة المرور</Label>
              <Input id="password" type="password" required defaultValue="password123" />
            </div>
            <Button type="submit" className="w-full">
              الدخول إلى لوحة التحكم
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
