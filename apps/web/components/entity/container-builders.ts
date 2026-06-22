import type * as PageTree from 'fumadocs-core/page-tree';
import { urlFor } from '@/lib/links';

export interface TreeFolder {
  label: string;
  items: { label: string; href: string }[];
}

/** Generic scoped sidebar tree for a container entity (language, country, …). */
export function buildContainerTree(opts: {
  rootLabel: string;
  names: { slug: string; name: string }[];
  folders?: TreeFolder[];
}): PageTree.Root {
  const children: PageTree.Node[] = [];

  if (opts.names.length > 0) {
    children.push({
      type: 'folder',
      name: 'Names',
      defaultOpen: true,
      children: opts.names.slice(0, 30).map((n) => ({
        type: 'page',
        name: n.name,
        url: urlFor('name', n.slug),
      })),
    });
  }

  for (const folder of opts.folders ?? []) {
    if (folder.items.length === 0) continue;
    children.push({
      type: 'folder',
      name: folder.label,
      children: folder.items.map((i) => ({ type: 'page', name: i.label, url: i.href })),
    });
  }

  return { name: opts.rootLabel, children };
}
