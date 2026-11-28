import type { Request, Response, NextFunction } from "express";
import { getAuth } from "@clerk/express";

export type AppRole = "admin" | "teacher" | "student" | "parent";

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      authUserId?: string;
      authRole?: AppRole;
    }
  }
}

function isAppRole(value: unknown): value is AppRole {
  return (
    value === "admin" ||
    value === "teacher" ||
    value === "student" ||
    value === "parent"
  );
}

/**
 * Read the role from the Clerk session. We check publicMetadata (server-trusted,
 * Level 2) first, then unsafeMetadata (client-writable, used in Level 1 where the
 * role is chosen in the browser right after sign-up).
 */
function readRole(auth: ReturnType<typeof getAuth>): AppRole | undefined {
  const claims = auth.sessionClaims as
    | {
        metadata?: { role?: unknown };
        publicMetadata?: { role?: unknown };
        unsafeMetadata?: { role?: unknown };
      }
    | undefined;
  const candidates = [
    claims?.metadata?.role,
    claims?.publicMetadata?.role,
    claims?.unsafeMetadata?.role,
  ];
  for (const c of candidates) {
    if (isAppRole(c)) return c;
  }
  return undefined;
}

/**
 * Reject requests that do not carry a valid Clerk session. On success it stashes
 * the user id and (best-effort) role on the request for downstream handlers.
 */
export function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const auth = getAuth(req);
  if (!auth.userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  req.authUserId = auth.userId;
  req.authRole = readRole(auth);
  next();
}
