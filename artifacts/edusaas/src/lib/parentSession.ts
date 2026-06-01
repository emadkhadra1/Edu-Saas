import { useEffect } from "react";
import { useLocation } from "wouter";
import { useSyncExternalStore } from "react";
import { setExtraHeaders } from "@workspace/api-client-react";

const STORAGE_KEY = "edusaas.parent";
const EVENT = "edusaas:parent-session";

export interface ParentSession {
  id: string;
  name: string;
  email: string;
  childrenIds: string[];
  selectedChildId: string | null;
}

let cachedRaw: string | null = null;
let cachedValue: ParentSession | null = null;

function parse(raw: string | null): ParentSession | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as ParentSession;
    if (parsed && typeof parsed.id === "string" && parsed.id.length > 0) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function getParentSession(): ParentSession | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (raw === cachedRaw) return cachedValue;
  cachedRaw = raw;
  cachedValue = parse(raw);
  return cachedValue;
}

export function setParentSession(session: ParentSession): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  setExtraHeaders({ "x-parent-id": session.id });
  window.dispatchEvent(new Event(EVENT));
}

export function clearParentSession(): void {
  window.localStorage.removeItem(STORAGE_KEY);
  setExtraHeaders({});
  window.dispatchEvent(new Event(EVENT));
}

export function updateSelectedChild(childId: string): void {
  const session = getParentSession();
  if (!session) return;
  setParentSession({ ...session, selectedChildId: childId });
}

function subscribe(callback: () => void): () => void {
  window.addEventListener(EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

export function useParentSession(): ParentSession | null {
  return useSyncExternalStore(subscribe, getParentSession, () => null);
}

// Restore x-parent-id header on page load/refresh if a session already exists in storage
if (typeof window !== "undefined") {
  const existing = parse(window.localStorage.getItem(STORAGE_KEY));
  if (existing) {
    setExtraHeaders({ "x-parent-id": existing.id });
  }
}

export function useRequireParentSession(): ParentSession | null {
  const session = useParentSession();
  const [location, setLocation] = useLocation();

  useEffect(() => {
    if (!session) {
      const next = encodeURIComponent(location || "/parent");
      setLocation(`/login?next=${next}`, { replace: true });
    }
  }, [session, location, setLocation]);

  return session;
}
