import { redirect } from 'next/navigation';
import { auth } from '@/auth';

/**
 * Ensures the current request is authenticated (any role). Use in pages that
 * require a signed-in user (e.g. the public "add a name" form). Redirects to
 * login with a `next` return path when there is no session.
 *
 * Server actions should instead soft-check `auth()` and return an
 * `{ unauthenticated: true }` flag (see `lib/actions/saved.ts`) so the client
 * can toast + redirect rather than hard-redirecting mid-form-submission.
 */
export async function requireUser(next = '/') {
  const session = await auth();
  if (!session?.user) redirect(`/login?next=${encodeURIComponent(next)}`);
  return session.user;
}
