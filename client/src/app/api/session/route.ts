import { NextResponse } from 'next/server';

import { KEYS } from '@/paths';

export async function POST() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(KEYS.COOKIES.USER_SESSIONS, 'true', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 24, // one day
    path: '/',
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(KEYS.COOKIES.USER_SESSIONS);
  return res;
}
