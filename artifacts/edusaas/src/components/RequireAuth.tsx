import { useEffect, useState, type ReactNode } from "react";
import { Redirect } from "wouter";
import { useUser } from "@clerk/react";
import { Loader2 } from "lucide-react";
import { getRoleFromUser, roleHome, type AppRole } from "@/lib/roles";
import { ensureLegacySession } from "@/lib/authBridge";

function AuthLoading() {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-slate-50 dark:bg-slate-950">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  );
}

export function RequireAuth({
  allow,
  children,
}: {
  allow?: AppRole[];
  children: ReactNode;
}) {
  const { isLoaded, isSignedIn, user } = useUser();
  const role = getRoleFromUser(user);
  const [bridged, setBridged] = useState(false);

  useEffect(() => {
    let active = true;
    if (isSignedIn && role) {
      ensureLegacySession(role, user?.primaryEmailAddress?.emailAddress)
        .catch(() => undefined)
        .finally(() => {
          if (active) setBridged(true);
        });
    }
    return () => {
      active = false;
    };
  }, [isSignedIn, role, user]);

  if (!isLoaded) return <AuthLoading />;
  if (!isSignedIn) return <Redirect to="/sign-in" />;
  if (!role) return <Redirect to="/select-role" />;
  if (allow && !allow.includes(role)) return <Redirect to={roleHome(role)} />;
  if ((role === "student" || role === "parent") && !bridged) return <AuthLoading />;

  return <>{children}</>;
}
