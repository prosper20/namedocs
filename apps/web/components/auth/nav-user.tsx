'use client';

import { signOut, useSession } from 'next-auth/react';
import Link from 'next/link';
import Image from 'next/image';
import { Popover, PopoverContent, PopoverTrigger } from '@radix-ui/react-popover';
import { BookmarkIcon, LayoutDashboardIcon, LogOutIcon } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/cn';

export function NavUser() {
  const { data: session, status } = useSession();

  if (status === 'loading') {
    return <div className="size-8 animate-pulse rounded-full bg-fd-muted" aria-hidden />;
  }

  if (!session?.user) {
    return (
      <Link href="/login" className={cn(buttonVariants({ variant: 'secondary', size: 'sm' }))}>
        Login
      </Link>
    );
  }

  const { name, email, image, role } = session.user;
  const initials = (name ?? email ?? '?').slice(0, 1).toUpperCase();

  return (
    <Popover>
      <PopoverTrigger
        className="flex size-8 items-center justify-center overflow-hidden rounded-full border bg-fd-muted text-sm font-medium"
        aria-label="Account menu"
      >
        {image ? (
          <Image src={image} alt={name ?? 'User'} width={32} height={32} className="size-full object-cover" />
        ) : (
          initials
        )}
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={8}
        className="z-50 flex w-56 flex-col gap-1 rounded-xl border bg-fd-popover p-1.5 text-sm text-fd-popover-foreground shadow-lg"
      >
        <div className="px-2 py-1.5">
          <p className="truncate font-medium">{name ?? 'Account'}</p>
          {email && <p className="truncate text-xs text-fd-muted-foreground">{email}</p>}
        </div>
        <div className="h-px bg-fd-border" />
        <Link
          href="/saved"
          className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-fd-accent hover:text-fd-accent-foreground"
        >
          <BookmarkIcon className="size-4" /> Saved names
        </Link>
        {role === 'ADMIN' && (
          <Link
            href="/admin"
            className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-fd-accent hover:text-fd-accent-foreground"
          >
            <LayoutDashboardIcon className="size-4" /> Admin
          </Link>
        )}
        <button
          onClick={() => signOut({ redirectTo: '/' })}
          className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-left hover:bg-fd-accent hover:text-fd-accent-foreground"
        >
          <LogOutIcon className="size-4" /> Sign out
        </button>
      </PopoverContent>
    </Popover>
  );
}
