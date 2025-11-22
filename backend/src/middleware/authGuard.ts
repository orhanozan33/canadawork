import type { NextFunction, Request, Response } from "express";
import { verifyAccessToken } from "../modules/auth/token.service";

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    role: string;
  };
}

export function authGuard(requiredRoles?: string[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Missing authorization header" });
    }

    const token = authHeader.split(" ")[1];

    try {
      const payload = verifyAccessToken(token);
      req.user = { id: payload.sub, role: payload.role };

      if (requiredRoles && !requiredRoles.includes(payload.role)) {
        return res.status(403).json({ message: "Forbidden" });
      }

      return next();
    } catch {
      return res.status(401).json({ message: "Invalid token" });
    }
  };
}

