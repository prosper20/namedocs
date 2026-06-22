'use client';

import { signIn } from 'next-auth/react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { buttonVariants } from '@/components/ui/button';
import { PasswordInput } from '@/components/ui/password-input';
import { cn } from '@/lib/cn';

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get('next') ?? params.get('callbackUrl') ?? '/';
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setPending(true);
    const form = new FormData(e.currentTarget);
    const res = await signIn('credentials', {
      email: form.get('email'),
      password: form.get('password'),
      redirect: false,
    });
    setPending(false);
    if (res?.error) {
      setError('Invalid email or password');
      return;
    }
    router.push(next);
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-xl font-semibold">Welcome back</h1>
        <p className="text-sm text-fd-muted-foreground">Sign in to your NameDocs account.</p>
      </div>

      <button
        onClick={() => signIn('google', { redirectTo: next })}
        className={cn(buttonVariants({ variant: 'outline' }), 'w-full')}
      >
        Continue with Google
      </button>

      <div className="flex items-center gap-3 text-xs text-fd-muted-foreground">
        <span className="h-px flex-1 bg-fd-border" />
        or
        <span className="h-px flex-1 bg-fd-border" />
      </div>

      <form onSubmit={onSubmit} className="flex flex-col gap-3">
        <input
          name="email"
          type="email"
          required
          placeholder="Email"
          className="rounded-md border bg-fd-background px-3 py-2 text-sm"
        />
        <PasswordInput name="password" required placeholder="Password" autoComplete="current-password" />
        {error && <p className="text-sm text-fd-destructive">{error}</p>}
        <button
          type="submit"
          disabled={pending}
          className={cn(buttonVariants({ variant: 'default' }), 'w-full')}
        >
          {pending ? 'Signing in...' : 'Sign in'}
        </button>
      </form>

      <p className="text-center text-sm text-fd-muted-foreground">
        No account?{' '}
        <Link href="/register" className="text-fd-primary hover:underline">
          Create one
        </Link>
      </p>
    </div>
  );
}
