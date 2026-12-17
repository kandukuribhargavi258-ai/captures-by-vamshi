import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { db } from './db.ts';

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  role: 'admin' | 'super_admin';
}

export interface AuthenticatedRequest extends Request {
  user?: AuthUser;
}

const JWT_SECRET = process.env.JWT_SECRET || 'cbv-dev-fallback-secret-change-me';
export const AUTH_COOKIE_NAME = 'cbv_admin_token';

export function signAuthToken(user: AuthUser): string {
  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

export function verifyAuthToken(token: string): AuthUser | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as {
      sub: string;
      email: string;
      fullName: string;
      role: 'admin' | 'super_admin';
    };
    return {
      id: decoded.sub,
      email: decoded.email,
      fullName: decoded.fullName,
      role: decoded.role,
    };
  } catch {
    return null;
  }
}

export function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const cookieToken = req.cookies?.[AUTH_COOKIE_NAME] as string | undefined;
  const authHeader = req.headers.authorization;
  const bearerToken = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : undefined;
  const token = cookieToken || bearerToken;

  if (!token) {
    res.status(401).json({ error: 'Authentication required. Please sign in.' });
    return;
  }

  const decoded = verifyAuthToken(token);
  if (!decoded) {
    res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    return;
  }

  const adminRow = db
    .prepare('SELECT id, email, full_name, role FROM admin_profiles WHERE id = ?')
    .get(decoded.id) as { id: string; email: string; full_name: string; role: 'admin' | 'super_admin' } | undefined;

  if (!adminRow || !['admin', 'super_admin'].includes(adminRow.role)) {
    res.status(403).json({ error: 'Insufficient permissions for administrator access.' });
    return;
  }

  req.user = {
    id: adminRow.id,
    email: adminRow.email,
    fullName: adminRow.full_name,
    role: adminRow.role,
  };
  next();
}
