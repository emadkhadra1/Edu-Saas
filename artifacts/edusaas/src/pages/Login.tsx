import { useState } from "react";
import { Link, useLocation } from "wouter";
import { GraduationCap, ArrowRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { loginStudent } from "@/lib/studentSession";

type Role = "admin" | "teacher" | "student";

const ROLE_LABELS: Record<Role, string> = {
  admin: "مدير",
  teacher: "معلم",
  student: "طالب",
};

function demoEmail(role: Role): string {
  return role === "student" ? "mohammed@student.com" : `demo@${role}.com`;
}

function getNextParam(): string | null {
  if (typeof window === "undefined") return null;
  const next = new URLSearchParams(window.location.search).get("next");
  if (!next || !next.startsWith("/")) return null;
  return next;
}

export default function Login() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const next = getNextParam();
  const initialRole: Role = next?.startsWith("/student") ? "student" : "teacher";
  const [role, setRole] = useState<Role>(initialRole);
  const [email, setEmail] = useState(demoEmail(initialRole));
  const [submitting, setSubmitting] = useState(false);

  function selectRole(r: Role) {
    setRole(r);
    setEmail(demoEmail(r));
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      if (role === "student") {
        await loginStudent(email);
      }

      if (next) {
        setLocation(next);
        return;
      }
      if (role === "admin") setLocation("/admin");
      if (role === "teacher") setLocation("/teacher");
      if (role === "student") setLocation("/student");
    } catch {
      toast({
        title: "تعذّر تسجيل الدخول",
        description: "حصلت مشكلة وإحنا بنجهّز حسابك. جرّب تاني.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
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
                type="button"
                variant={role === r ? "default" : "outline"}
                onClick={() => selectRole(r)}
              >
                {ROLE_LABELS[r]}
              </Button>
            ))}
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">البريد الإلكتروني</Label>
              <Input
                id="email"
                type="email"
                placeholder="m@example.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">كلمة المرور</Label>
              <Input id="password" type="password" required defaultValue="password123" />
            </div>
            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? (
                <>
                  جاري الدخول
                  <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                </>
              ) : (
                <>
                  الدخول إلى لوحة التحكم
                  <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
