import type { NextAuthConfig } from 'next-auth';
import Google from 'next-auth/providers/google';

/**
 * Edge-safe auth config: providers that don't need Node APIs + callbacks used by
 * middleware. The Credentials provider (bcrypt + Prisma) and the Prisma adapter
 * live in `auth.ts`, which runs only in the Node runtime.
 */
export const authConfig = {
  trustHost: true,
  pages: {
    signIn: '/login',
  },
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
      allowDangerousEmailAccountLinking: true,
    }),
  ],
  callbacks: {
    // Used by middleware (matcher scoped to /admin) — JWT claims only, no DB.
    authorized({ auth, request: { nextUrl } }) {
      const isAdminRoute = nextUrl.pathname.startsWith('/admin');
      if (!isAdminRoute) return true;
      return auth?.user?.role === 'ADMIN';
    },
    jwt({ token, user }) {
      if (user) {
        token.role = user.role ?? 'USER';
        token.id = user.id;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = (token.role as 'USER' | 'ADMIN') ?? 'USER';
      }
      return session;
    },
  },
} satisfies NextAuthConfig;
