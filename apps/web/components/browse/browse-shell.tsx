import type { ReactNode } from 'react';
import { HomeLayout } from 'fumadocs-ui/layouts/home';
import { baseOptions, linkItems } from '@/components/layouts/shared';
import { Breadcrumbs, type Crumb } from '@/components/entity/breadcrumbs';

export interface BrowseShellProps {
  title: string;
  description?: string;
  breadcrumb?: Crumb[];
  children: ReactNode;
}

/** Layout for index / listing pages (no sidebar) - reuses the marketing nav. */
export function BrowseShell({ title, description, breadcrumb, children }: BrowseShellProps) {
  return (
    <HomeLayout {...baseOptions()} links={linkItems}>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10">
        {breadcrumb && <Breadcrumbs items={breadcrumb} />}
        <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
        {description && <p className="mt-2 text-fd-muted-foreground">{description}</p>}
        <div className="mt-8">{children}</div>
      </main>
    </HomeLayout>
  );
}
