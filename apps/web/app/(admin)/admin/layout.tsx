import type { ReactNode } from 'react';
import Link from 'next/link';
import { requireAdmin } from '@/lib/admin/guard';
import { ENTITIES } from '@/lib/admin/registry';
import { NameDocsIcon } from '@/app/layout.client';

export default async function AdminLayout({ children }: { children: ReactNode }) {
  await requireAdmin();

  return (
    <div className="flex min-h-screen">
      <aside className="flex w-60 shrink-0 flex-col gap-0.5 border-r bg-fd-card p-4 text-sm">
        <Link href="/" className="mb-4 inline-flex items-center gap-2 font-medium">
          <NameDocsIcon className="size-5" /> NameDocs Admin
        </Link>
        <NavLink href="/admin">Dashboard</NavLink>
        <NavLink href="/admin/names">Names</NavLink>
        <NavLink href="/admin/articles">Articles</NavLink>
        <NavLink href="/admin/media">Media</NavLink>
        <NavLink href="/admin/imports">Imports</NavLink>
        <p className="mt-4 mb-1 px-2 text-xs font-medium uppercase tracking-wide text-fd-muted-foreground">
          Taxonomy
        </p>
        {ENTITIES.map((e) => (
          <NavLink key={e.key} href={`/admin/${e.key}`}>
            {e.labelPlural}
          </NavLink>
        ))}
      </aside>
      <main className="flex-1 p-8">{children}</main>
    </div>
  );
}

function NavLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="rounded-lg px-2 py-1.5 text-fd-muted-foreground transition-colors hover:bg-fd-accent hover:text-fd-foreground"
    >
      {children}
    </Link>
  );
}
