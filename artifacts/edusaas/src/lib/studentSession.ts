import { useEffect } from "react";
import { useLocation } from "wouter";
import { useSyncExternalStore } from "react";
import { getStudents, createStudent } from "@workspace/api-client-react";

const STORAGE_KEY = "edusaas.student";
const EVENT = "edusaas:student-session";

export interface StudentSession {
  id: string;
  name: string;
  email: string;
}

let cachedRaw: string | null = null;
let cachedValue: StudentSession | null = null;

function parse(raw: string | null): StudentSession | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as StudentSession;
    if (parsed && typeof parsed.id === "string" && parsed.id.length > 0) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function getStudentSession(): StudentSession | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (raw === cachedRaw) return cachedValue;
  cachedRaw = raw;
  cachedValue = parse(raw);
  return cachedValue;
}

export function setStudentSession(session: StudentSession): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  window.dispatchEvent(new Event(EVENT));
}

export function clearStudentSession(): void {
  window.localStorage.removeItem(STORAGE_KEY);
  window.dispatchEvent(new Event(EVENT));
}

function deriveName(email: string): string {
  const local = email.split("@")[0] ?? "طالب";
  return local.trim() || "طالب";
}

/**
 * Resolve the logged-in student from their email: reuse the existing account
 * when one matches, otherwise create a new student. The result is persisted
 * as the current session.
 */
export async function loginStudent(email: string): Promise<StudentSession> {
  const normalized = email.trim().toLowerCase();
  const matches = await getStudents({ search: normalized });
  const existing = matches.find((s) => s.email.toLowerCase() === normalized);

  const student =
    existing ??
    (await createStudent({
      name: deriveName(email),
      email: email.trim(),
      grade: "",
    }));

  const session: StudentSession = {
    id: student.id,
    name: student.nameAr || student.name,
    email: student.email,
  };
  setStudentSession(session);
  return session;
}

function subscribe(callback: () => void): () => void {
  window.addEventListener(EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

export function useStudentSession(): StudentSession | null {
  return useSyncExternalStore(subscribe, getStudentSession, () => null);
}

/**
 * Returns the current student id, redirecting to the login page (preserving the
 * intended destination) when there is no active student session.
 */
export function useRequireStudentId(): string | null {
  const session = useStudentSession();
  const [location, setLocation] = useLocation();

  useEffect(() => {
    if (!session) {
      const next = encodeURIComponent(location || "/student");
      setLocation(`/login?next=${next}`, { replace: true });
    }
  }, [session, location, setLocation]);

  return session?.id ?? null;
}
