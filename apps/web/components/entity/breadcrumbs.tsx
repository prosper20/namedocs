import Link from 'next/link';
import { Fragment } from 'react';
import { ChevronRightIcon } from 'lucide-react';

export interface Crumb {
  label: string;
  href?: string;
}

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-1.5 text-sm text-fd-muted-foreground">
      {items.map((item, i) => (
        <Fragment key={`${item.label}-${i}`}>
          {i > 0 && <ChevronRightIcon className="size-3.5 opacity-60" />}
          {item.href ? (
            <Link href={item.href} className="transition-colors hover:text-fd-foreground">
              {item.label}
            </Link>
          ) : (
            <span className="text-fd-foreground">{item.label}</span>
          )}
        </Fragment>
      ))}
    </nav>
  );
}
