import { useState } from "react";
import { Redirect, useLocation } from "wouter";
import { useUser } from "@clerk/react";
import { GraduationCap, Users, BookOpen, Loader2 } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  SIGNUP_ROLES,
  ROLE_LABELS,
  roleHome,
  getRoleFromUser,
  type AppRole,
} from "@/lib/roles";
import { ensureLegacySession } from "@/lib/authBridge";

const ROLE_ICON: Record<(typeof SIGNUP_ROLES)[number], typeof GraduationCap> = {
  student: GraduationCap,
  parent: Users,
  teacher: BookOpen,
};

const ROLE_HINT: Record<(typeof SIGNUP_ROLES)[number], string> = {
  student: "اشترك في الدروس وتابع تقدّمك ومدفوعاتك",
  parent: "تابع أبناءك ودرجاتهم وحضورهم ومدفوعاتهم",
  teacher: "أدِر كورساتك ومجموعاتك ومحفظة مستحقاتك",
};

export default function SelectRole() {
  const { user, isLoaded } = useUser();
  const [, setLocation] = useLocation();
  const [busy, setBusy] = useState<AppRole | null>(null);

  if (!isLoaded) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-slate-50 dark:bg-slate-950">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) return <Redirect to="/sign-in" />;

  const existingRole = getRoleFromUser(user);
  if (existingRole) return <Redirect to={roleHome(existingRole)} />;

  async function choose(role: AppRole) {
    if (!user || busy) return;
    setBusy(role);
    try {
      await user.update({
        unsafeMetadata: { ...(user.unsafeMetadata ?? {}), role },
      });
      await ensureLegacySession(
        role,
        user.primaryEmailAddress?.emailAddress,
      ).catch(() => undefined);
      setLocation(roleHome(role));
    } catch {
      setBusy(null);
    }
  }

  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 p-4">
      <div className="mb-8 flex items-center gap-2">
        <GraduationCap className="h-8 w-8 text-primary" />
        <span className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          EduSaaS
        </span>
      </div>

      <div className="w-full max-w-3xl text-center mb-6">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          اختر نوع حسابك
        </h1>
        <p className="mt-2 text-slate-500 dark:text-slate-400">
          عشان نجهّزلك لوحة التحكم المناسبة ليك
        </p>
      </div>

      <div className="grid w-full max-w-3xl gap-4 sm:grid-cols-3">
        {SIGNUP_ROLES.map((role) => {
          const Icon = ROLE_ICON[role];
          const loading = busy === role;
          return (
            <Card
              key={role}
              role="button"
              tabIndex={0}
              onClick={() => choose(role)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") choose(role);
              }}
              className={`cursor-pointer border-2 transition-all hover:border-primary hover:shadow-lg ${
                loading ? "border-primary opacity-70" : "border-transparent"
              }`}
              data-testid={`role-${role}`}
            >
              <CardHeader className="items-center text-center">
                <div className="mb-2 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
                  {loading ? (
                    <Loader2 className="h-7 w-7 animate-spin text-primary" />
                  ) : (
                    <Icon className="h-7 w-7 text-primary" />
                  )}
                </div>
                <CardTitle className="text-lg">{ROLE_LABELS[role]}</CardTitle>
                <CardDescription>{ROLE_HINT[role]}</CardDescription>
              </CardHeader>
              <CardContent />
            </Card>
          );
        })}
      </div>

      <p className="mt-8 max-w-md text-center text-xs text-slate-400">
        حساب مدير المنصة بيتفعّل يدويًا من الإدارة، مش من هنا.
      </p>
    </div>
  );
}
