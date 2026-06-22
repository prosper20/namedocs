import Link from 'next/link';
import type { ReactNode } from 'react';
import { NameDocsIcon } from '@/app/layout.client';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="flex min-h-screen flex-1 flex-col items-center justify-center px-4 py-16">
      <Link href="/" className="mb-8 inline-flex items-center gap-2 font-medium">
        <NameDocsIcon className="size-6" />
        NameDocs
      </Link>
      <div className="w-full max-w-sm rounded-xl border bg-fd-card p-6 shadow-sm">{children}</div>
    </main>
  );
}
