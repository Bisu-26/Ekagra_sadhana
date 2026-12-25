import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';

export const AUTH_COOKIE_NAME = 'ekagra_token';
const TOKEN_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

interface AuthTokenPayload {
  userId: string;
  email: string;
}

function getJwtSecret(): string {
  return (
    process.env.JWT_SECRET ||
    'ekagra-sadhana-fallback-dev-secret-replace-in-env-file'
  );
}

export function signAuthToken(payload: AuthTokenPayload): string {
  return jwt.sign(payload, getJwtSecret(), {
    expiresIn: TOKEN_MAX_AGE_SECONDS,
  });
}

export function verifyAuthToken(token: string): AuthTokenPayload | null {
  try {
    const decoded = jwt.verify(token, getJwtSecret());
    if (
      typeof decoded === 'object' &&
      decoded !== null &&
      'userId' in decoded &&
      typeof decoded.userId === 'string'
    ) {
      return {
        userId: decoded.userId,
        email: typeof decoded.email === 'string' ? decoded.email : '',
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function attachAuthCookie(res: NextResponse, token: string): void {
  res.cookies.set(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: TOKEN_MAX_AGE_SECONDS,
  });
}

export function clearAuthCookie(res: NextResponse): void {
  res.cookies.set(AUTH_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
}

export async function getAuthUserId(req?: NextRequest): Promise<string | null> {
  // Check Bearer token first if provided
  if (req) {
    const authHeader = req.headers.get('authorization');
    if (authHeader?.startsWith('Bearer ')) {
      const token = authHeader.slice(7).trim();
      const verified = verifyAuthToken(token);
      if (verified && mongoose.Types.ObjectId.isValid(verified.userId)) {
        return verified.userId;
      }
    }

    const reqCookie = req.cookies.get(AUTH_COOKIE_NAME)?.value;
    if (reqCookie) {
      const verified = verifyAuthToken(reqCookie);
      if (verified && mongoose.Types.ObjectId.isValid(verified.userId)) {
        return verified.userId;
      }
    }
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return null;

  const verified = verifyAuthToken(token);
  if (!verified || !mongoose.Types.ObjectId.isValid(verified.userId)) {
    return null;
  }
  return verified.userId;
}

export function unauthorizedResponse(message = 'Authentication required'): NextResponse {
  return NextResponse.json({ error: message }, { status: 401 });
}
