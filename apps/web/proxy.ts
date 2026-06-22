import NextAuth from 'next-auth';
import { authConfig } from '@/auth.config';

// Next.js 16 "proxy" convention (formerly middleware). Edge-safe: JWT-only config,
// no Prisma adapter / bcrypt. The `authorized` callback in auth.config gates /admin.
const { auth } = NextAuth(authConfig);

export default auth;

export const config = {
  matcher: ['/admin/:path*'],
};
