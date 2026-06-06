import { cookies } from 'next/headers';
import crypto from 'crypto';

export const ADMIN_COOKIE = 'tiv_admin_session';
const SESSION_MAX_AGE = 60 * 60 * 24;

function sessionSecret() {
  return process.env.ADMIN_API_KEY?.trim() || process.env.ADMIN_PASSWORD?.trim() || '';
}

export function adminPasswordConfigured() {
  return Boolean(process.env.ADMIN_PASSWORD?.trim());
}

export function verifyAdminPassword(password) {
  const expected = process.env.ADMIN_PASSWORD?.trim();
  if (!expected) return false;
  return password === expected;
}

export function createSessionToken() {
  const secret = sessionSecret();
  if (!secret) return null;
  const payload = String(Date.now());
  const sig = crypto.createHmac('sha256', secret).update(payload).digest('hex');
  return `${payload}.${sig}`;
}

export function verifySessionToken(token) {
  const secret = sessionSecret();
  if (!secret || !token) return false;

  const [payload, sig] = token.split('.');
  if (!payload || !sig) return false;

  const expected = crypto.createHmac('sha256', secret).update(payload).digest('hex');
  if (sig !== expected) return false;

  const age = Date.now() - Number(payload);
  return age >= 0 && age < SESSION_MAX_AGE * 1000;
}

export async function isAdminAuthenticated() {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE)?.value;
  return verifySessionToken(token);
}

export function sessionCookieOptions(token) {
  return {
    name: ADMIN_COOKIE,
    value: token,
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_MAX_AGE,
  };
}

export function clearSessionCookieOptions() {
  return {
    name: ADMIN_COOKIE,
    value: '',
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  };
}
