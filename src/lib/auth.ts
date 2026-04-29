import { cookies } from 'next/headers';
import { getIronSession } from 'iron-session';
import bcrypt from 'bcryptjs';
import { queryOne, execute } from './db';
import type { SessionData } from '@/types';

const SESSION_TIMEOUT_SECONDS = Number(process.env.SESSION_TIMEOUT_SECONDS) || 3600;

const sessionOptions = {
  password: process.env.SESSION_SECRET || 'at-least-32-character-long-password-for-security',
  cookieName: 'session',
  ttl: SESSION_TIMEOUT_SECONDS,
  cookieOptions: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    sameSite: 'lax' as const,
  },
};

export async function getSession() {
  const cookieStore = await cookies();
  const session = await getIronSession<SessionData>(cookieStore, sessionOptions);
  return session;
}

export async function requireAuth() {
  const session = await getSession();
  if (!session.authenticated) return null;

  const elapsed = Date.now() - (session.createdAt || 0);
  if (elapsed > SESSION_TIMEOUT_SECONDS * 1000) {
    await session.destroy();
    return null;
  }

  // Touch session: refresh expiry on every authenticated request
  session.createdAt = Date.now();
  await session.save();
  return session;
}

export async function hashPassword(password: string): Promise<{ hash: string; salt: string }> {
  const salt = bcrypt.genSaltSync(12);
  const hash = await bcrypt.hash(password, salt);
  return { hash, salt };
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function isFirstRun(): Promise<boolean> {
  const auth = await queryOne<{ id: number }>('SELECT id FROM auth LIMIT 1');
  return !auth;
}

export async function setupAuth(password: string): Promise<string[]> {
  const { hash, salt } = await hashPassword(password);
  const bip39 = await import('bip39');
  const mnemonic = bip39.generateMnemonic(128);
  const words = mnemonic.split(' ');

  const { hash: keyHash, salt: keySalt } = await hashPassword(mnemonic);

  await execute('DELETE FROM auth');
  await execute('DELETE FROM recovery');
  await execute('INSERT INTO auth (password_hash, salt) VALUES ($1, $2)', [hash, salt]);
  await execute('INSERT INTO recovery (key_hash, salt) VALUES ($1, $2)', [keyHash, keySalt]);

  return words;
}

export async function verifyRecoveryKey(recoveryKey: string): Promise<boolean> {
  const recovery = await queryOne<{ key_hash: string; salt: string }>('SELECT key_hash, salt FROM recovery LIMIT 1');
  if (!recovery) return false;
  return verifyPassword(recoveryKey, recovery.key_hash);
}

export async function changePassword(currentPassword: string, newPassword: string): Promise<boolean> {
  const auth = await queryOne<{ password_hash: string }>('SELECT password_hash FROM auth LIMIT 1');
  if (!auth) return false;
  const valid = await verifyPassword(currentPassword, auth.password_hash);
  if (!valid) return false;
  const { hash, salt } = await hashPassword(newPassword);
  await execute('UPDATE auth SET password_hash = $1, salt = $2, updated_at = NOW()', [hash, salt]);
  return true;
}

export async function resetPassword(recoveryKey: string, newPassword: string): Promise<boolean> {
  const valid = await verifyRecoveryKey(recoveryKey);
  if (!valid) return false;
  const { hash, salt } = await hashPassword(newPassword);
  await execute('UPDATE auth SET password_hash = $1, salt = $2, updated_at = NOW()', [hash, salt]);
  return true;
}
