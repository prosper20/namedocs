import { redirect } from 'next/navigation';
import { auth } from '@/auth';

/** Ensures the current request is an authenticated ADMIN. Use in admin pages & actions. */
export async function requireAdmin() {
  const session = await auth();
  if (!session?.user) redirect('/login?next=/admin');
  if (session.user.role !== 'ADMIN') redirect('/');
  return session.user;
}
