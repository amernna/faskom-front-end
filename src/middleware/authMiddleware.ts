import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export interface AuthRequest extends Request {
  user?: {
    id: number;
    phone: string;
    role: "ADMIN" | "APPROVED";
  };
}

export function authenticateToken(req: AuthRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1]; 
  if (!token) {
    return res.status(401).json({ error: "Access denied, token missing" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as AuthRequest["user"];
    req.user = decoded as { id: number; phone: string; role: "ADMIN" | "APPROVED" };

    next();
  } catch (err) {
    console.error("❌ JWT verification error:", err);
    return res.status(403).json({ error: "Invalid or expired token" });
  }
}

export function authorizeRole(...allowedRoles: ("ADMIN" | "APPROVED")[]) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: "Forbidden, insufficient role" });
    }

    next();
  };
}
