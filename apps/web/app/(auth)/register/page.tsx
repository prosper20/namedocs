'use client';

import { signIn } from 'next-auth/react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { registerAction } from '@/lib/actions/auth';
import { buttonVariants } from '@/components/ui/button';
import { PasswordInput } from '@/components/ui/password-input';
import { cn } from '@/lib/cn';

export default function RegisterPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setPending(true);
    const form = new FormData(e.currentTarget);
    const result = await registerAction({}, form);
    if (result.error) {
      setError(result.error);
      setPending(false);
      return;
    }
    // Auto sign-in after successful registration.
    await signIn('credentials', {
      email: form.get('email'),
      password: form.get('password'),
      redirect: false,
    });
    router.push('/');
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-xl font-semibold">Create your account</h1>
        <p className="text-sm text-fd-muted-foreground">Save names and build your collections.</p>
      </div>

      <button
        onClick={() => signIn('google', { redirectTo: '/' })}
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
          name="name"
          type="text"
          required
          placeholder="Name"
          className="rounded-md border bg-fd-background px-3 py-2 text-sm"
        />
        <input
          name="email"
          type="email"
          required
          placeholder="Email"
          className="rounded-md border bg-fd-background px-3 py-2 text-sm"
        />
        <PasswordInput
          name="password"
          required
          placeholder="Password (min 8 characters)"
          autoComplete="new-password"
        />
        {error && <p className="text-sm text-fd-destructive">{error}</p>}
        <button
          type="submit"
          disabled={pending}
          className={cn(buttonVariants({ variant: 'default' }), 'w-full')}
        >
          {pending ? 'Creating account...' : 'Create account'}
        </button>
      </form>

      <p className="text-center text-sm text-fd-muted-foreground">
        Already have an account?{' '}
        <Link href="/login" className="text-fd-primary hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
