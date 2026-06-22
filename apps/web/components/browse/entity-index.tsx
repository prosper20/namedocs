import Link from 'next/link';

export interface IndexItem {
  label: string;
  href: string;
  meta?: string;
}

export function EntityIndexList({ items }: { items: IndexItem[] }) {
  if (items.length === 0) return <p className="text-fd-muted-foreground">Nothing here yet.</p>;
  return (
    <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <li key={item.href}>
          <Link
            href={item.href}
            className="flex items-center justify-between rounded-lg border bg-fd-card p-4 transition-colors hover:bg-fd-accent"
          >
            <span className="font-medium">{item.label}</span>
            {item.meta && <span className="text-sm text-fd-muted-foreground">{item.meta}</span>}
          </Link>
        </li>
      ))}
    </ul>
  );
}
