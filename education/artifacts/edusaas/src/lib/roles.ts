export type AppRole = "admin" | "teacher" | "student" | "parent";

export const ROLE_LABELS: Record<AppRole, string> = {
  admin: "مدير المنصة",
  teacher: "معلّم",
  student: "طالب",
  parent: "ولي أمر",
};

export const SIGNUP_ROLES: Exclude<AppRole, "admin">[] = [
  "student",
  "parent",
  "teacher",
];

export function roleHome(role: AppRole): string {
  switch (role) {
    case "admin":
      return "/admin";
    case "teacher":
      return "/teacher";
    case "student":
      return "/student";
    case "parent":
      return "/parent";
  }
}

export function isAppRole(value: unknown): value is AppRole {
  return (
    value === "admin" ||
    value === "teacher" ||
    value === "student" ||
    value === "parent"
  );
}

export function getRoleFromUser(user: {
  unsafeMetadata?: Record<string, unknown> | null;
  publicMetadata?: Record<string, unknown> | null;
} | null | undefined): AppRole | null {
  if (!user) return null;
  const fromPublic = user.publicMetadata?.role;
  if (isAppRole(fromPublic)) return fromPublic;
  const fromUnsafe = user.unsafeMetadata?.role;
  if (isAppRole(fromUnsafe)) return fromUnsafe;
  return null;
}
