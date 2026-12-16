import type { Request, RequestHandler } from "express";
import { fromNodeHeaders } from "better-auth/node";
import { auth } from "../../lib/auth";
import { AppError } from "../utils/app-error";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: string;
  image: string | null;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

async function getSessionUser(req: Request): Promise<AuthUser | null> {
  const session = await auth.api.getSession({
    headers: fromNodeHeaders(req.headers),
  });

  if (!session) return null;

  return {
    id: session.user.id,
    email: session.user.email,
    name: session.user.name,
    role: (session.user as { role?: string }).role ?? "user",
    image: session.user.image ?? null,
  };
}

/**
 * Attaches `req.user` when a valid session exists; never rejects.
 * Used on public routes that personalize responses (e.g. likedByMe).
 */
export const optionalAuth: RequestHandler = async (req, _res, next) => {
  try {
    req.user = (await getSessionUser(req)) ?? undefined;
  } catch {
    req.user = undefined;
  }

  next();
};

/**
 * Requires a valid Better Auth session. Throws 401 otherwise.
 * Attaches the user to `req.user` for downstream handlers.
 */
export const requireAuth: RequestHandler = async (req, _res, next) => {
  try {
    const user = await getSessionUser(req);

    if (!user) {
      throw new AppError("Authentication required", 401);
    }

    req.user = user;
    next();
  } catch (error) {
    if (error instanceof AppError) {
      next(error);
      return;
    }
    next(new AppError("Authentication required", 401));
  }
};

/**
 * Requires the authenticated user to have the "admin" role.
 * Must run after `requireAuth`.
 */
export const requireAdmin: RequestHandler = (req, _res, next) => {
  if (!req.user) {
    next(new AppError("Authentication required", 401));
    return;
  }

  if (req.user.role !== "admin") {
    next(new AppError("Admin access required", 403));
    return;
  }

  next();
};