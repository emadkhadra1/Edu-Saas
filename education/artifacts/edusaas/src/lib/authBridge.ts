import { getParents } from "@workspace/api-client-react";
import type { AppRole } from "@/lib/roles";
import {
  getStudentSession,
  loginStudent,
  clearStudentSession,
} from "@/lib/studentSession";
import {
  getParentSession,
  setParentSession,
  clearParentSession,
} from "@/lib/parentSession";

/**
 * Bridge a real (Clerk) authenticated user onto the legacy demo session model
 * so existing student/parent dashboards keep working while the data layer is
 * still in-memory demo data (Level 1 auth). Teacher/center/admin pages use
 * hardcoded demo ids, so they need no bridge.
 */
export async function ensureLegacySession(
  role: AppRole,
  email: string | null | undefined,
): Promise<void> {
  if (role === "student") {
    if (getStudentSession()) return;
    await loginStudent(email && email.includes("@") ? email : "student@edusaas.com");
    return;
  }

  if (role === "parent") {
    if (getParentSession()) return;
    const parents = await getParents({});
    const normalized = email?.trim().toLowerCase();
    const parent =
      (normalized && parents.find((p) => p.email.toLowerCase() === normalized)) ||
      parents[0];
    if (!parent) return;
    setParentSession({
      id: parent.id,
      name: parent.nameAr,
      email: parent.email,
      childrenIds: parent.childrenIds,
      selectedChildId: parent.childrenIds[0] ?? null,
    });
  }
}

export function clearLegacySessions(): void {
  clearStudentSession();
  clearParentSession();
}
