import Link from 'next/link';
import { NamesGrid, ChipLinks } from '@/components/entity/names-grid';

export interface RelatedGroup {
  label: string;
  links: { label: string; href: string }[];
}

export function ContainerView({
  title,
  subtitle,
  description,
  related,
  names,
  total,
  viewAllHref,
}: {
  title: string;
  subtitle?: string;
  description?: string | null;
  related?: RelatedGroup[];
  names: { slug: string; name: string; meaning: string | null }[];
  total: number;
  viewAllHref?: string;
}) {
  return (
    <article>
      <h1 className="mb-1">{title}</h1>
      {subtitle && <p className="text-fd-muted-foreground">{subtitle}</p>}
      {description && <p>{description}</p>}

      {related
        ?.filter((g) => g.links.length > 0)
        .map((g) => (
          <div key={g.label} className="my-5">
            <p className="mb-2 text-sm font-medium">{g.label}</p>
            <ChipLinks links={g.links} />
          </div>
        ))}

      <h2 id="names">Names ({total.toLocaleString()})</h2>
      <NamesGrid names={names} />
      {viewAllHref && total > names.length && (
        <p className="mt-6 not-prose">
          <Link href={viewAllHref} className="text-fd-primary hover:underline">
            View all {total.toLocaleString()} names →
          </Link>
        </p>
      )}
    </article>
  );
}
