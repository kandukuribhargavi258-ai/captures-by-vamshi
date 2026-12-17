import { Router } from 'express';
import { AUTH_COOKIE_NAME, requireAdmin, signAuthToken, type AuthenticatedRequest } from '../auth.ts';
import { db, hashPassword, verifyPassword } from '../db.ts';
import { loginSchema, passwordChangeSchema, profileUpdateSchema } from '../validators.ts';

export const authRouter = Router();

authRouter.post('/login', (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid login credentials.' });
    return;
  }

  const email = parsed.data.email.toLowerCase();
  const admin = db
    .prepare('SELECT id, full_name, email, password_hash, role, avatar_url, bio FROM admin_profiles WHERE LOWER(email) = ?')
    .get(email) as
    | {
        id: string;
        full_name: string;
        email: string;
        password_hash: string;
        role: 'admin' | 'super_admin';
        avatar_url: string;
        bio: string;
      }
    | undefined;

  if (!admin || !verifyPassword(parsed.data.password, admin.password_hash)) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  const token = signAuthToken({
    id: admin.id,
    email: admin.email,
    fullName: admin.full_name,
    role: admin.role,
  });

  res.cookie(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });

  res.json({
    token,
    user: {
      id: admin.id,
      fullName: admin.full_name,
      email: admin.email,
      role: admin.role,
      avatarUrl: admin.avatar_url,
      bio: admin.bio,
    },
  });
});

authRouter.post('/logout', (_req, res) => {
  res.clearCookie(AUTH_COOKIE_NAME, { path: '/' });
  res.json({ message: 'Signed out successfully.' });
});

authRouter.get('/me', requireAdmin, (req: AuthenticatedRequest, res) => {
  const admin = db
    .prepare('SELECT id, full_name, email, role, avatar_url, bio, created_at FROM admin_profiles WHERE id = ?')
    .get(req.user!.id) as
    | {
        id: string;
        full_name: string;
        email: string;
        role: string;
        avatar_url: string;
        bio: string;
        created_at: string;
      }
    | undefined;

  if (!admin) {
    res.status(404).json({ error: 'Admin profile not found.' });
    return;
  }

  res.json({
    user: {
      id: admin.id,
      fullName: admin.full_name,
      email: admin.email,
      role: admin.role,
      avatarUrl: admin.avatar_url,
      bio: admin.bio,
      createdAt: admin.created_at,
    },
  });
});

authRouter.put('/profile', requireAdmin, (req: AuthenticatedRequest, res) => {
  const parsed = profileUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid profile data.' });
    return;
  }

  const { fullName, email, bio, avatarUrl } = parsed.data;
  const normalizedEmail = email.toLowerCase();

  const existingEmail = db
    .prepare('SELECT id FROM admin_profiles WHERE LOWER(email) = ? AND id != ?')
    .get(normalizedEmail, req.user!.id);

  if (existingEmail) {
    res.status(409).json({ error: 'Another administrator already uses this email address.' });
    return;
  }

  db.prepare(`
    UPDATE admin_profiles
    SET full_name = ?, email = ?, bio = ?, avatar_url = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(fullName, normalizedEmail, bio || '', avatarUrl || '', req.user!.id);

  const token = signAuthToken({
    id: req.user!.id,
    email: normalizedEmail,
    fullName,
    role: req.user!.role,
  });

  res.cookie(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });

  res.json({
    message: 'Admin profile updated.',
    user: {
      id: req.user!.id,
      fullName,
      email: normalizedEmail,
      role: req.user!.role,
      bio: bio || '',
      avatarUrl: avatarUrl || '',
    },
  });
});

authRouter.put('/password', requireAdmin, (req: AuthenticatedRequest, res) => {
  const parsed = passwordChangeSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid password payload.' });
    return;
  }

  const admin = db
    .prepare('SELECT id, password_hash FROM admin_profiles WHERE id = ?')
    .get(req.user!.id) as { id: string; password_hash: string } | undefined;

  if (!admin || !verifyPassword(parsed.data.currentPassword, admin.password_hash)) {
    res.status(400).json({ error: 'Current password is incorrect.' });
    return;
  }

  db.prepare(`UPDATE admin_profiles SET password_hash = ?, updated_at = datetime('now') WHERE id = ?`).run(
    hashPassword(parsed.data.newPassword),
    req.user!.id
  );

  res.json({ message: 'Password updated successfully.' });
});
