import AsyncStorage from "@react-native-async-storage/async-storage";
import { setExtraHeaders } from "@workspace/api-client-react";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export type Role = "student" | "teacher" | "parent";

export interface Session {
  role: Role;
  userId: string;
  name: string;
  childrenIds?: string[];
  selectedChildId?: string | null;
}

interface SessionContextValue {
  session: Session | null;
  ready: boolean;
  login: (s: Session) => Promise<void>;
  logout: () => Promise<void>;
  selectChild: (childId: string) => Promise<void>;
}

const STORAGE_KEY = "edusaas.session.v1";

const SessionContext = createContext<SessionContextValue | undefined>(undefined);

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const s = JSON.parse(raw) as Session;
          setSession(s);
          if (s.role === "parent") {
            setExtraHeaders({ "x-parent-id": s.userId });
          }
        }
      } catch {
        // ignore corrupt storage
      } finally {
        setReady(true);
      }
    })();
  }, []);

  const login = async (s: Session) => {
    setSession(s);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(s));
    if (s.role === "parent") {
      setExtraHeaders({ "x-parent-id": s.userId });
    }
  };

  const logout = async () => {
    setSession(null);
    setExtraHeaders({});
    await AsyncStorage.removeItem(STORAGE_KEY);
  };

  const selectChild = async (childId: string) => {
    if (!session) return;
    const updated = { ...session, selectedChildId: childId };
    setSession(updated);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  };

  const value = useMemo(
    () => ({ session, ready, login, logout, selectChild }),
    [session, ready],
  );

  return (
    <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
  );
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession must be used within SessionProvider");
  return ctx;
}
