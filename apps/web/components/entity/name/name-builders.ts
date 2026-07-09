import type * as PageTree from 'fumadocs-core/page-tree';
import type { TOCItemType } from 'fumadocs-core/toc';
import { urlFor } from '@/lib/links';
import type { Crumb } from '@/components/entity/breadcrumbs';
import type { NameWithGraph } from '@/lib/queries/name';

type Sibling = { slug: string; name: string };

/** Scoped sidebar tree: the name's language + sibling names + its meaning categories. */
export function buildNameTree(name: NameWithGraph, siblings: Sibling[]): PageTree.Root {
  const children: PageTree.Node[] = [];

  const siblingItems: PageTree.Item[] = siblings.map((s) => ({
    type: 'page',
    name: s.name,
    url: urlFor('name', s.slug),
  }));
  // Include the current name at the top.
  siblingItems.unshift({ type: 'page', name: name.name, url: urlFor('name', name.slug) });

  if (name.language) {
    children.push({
      type: 'folder',
      name: `${name.language.name} names`,
      defaultOpen: true,
      index: { type: 'page', name: name.language.name, url: urlFor('language', name.language.slug) },
      children: siblingItems,
    });
  } else {
    children.push(...siblingItems);
  }

  if (name.meaningCategories.length > 0) {
    children.push({
      type: 'folder',
      name: 'Meaning categories',
      children: name.meaningCategories.map((mc) => ({
        type: 'page',
        name: mc.category.name,
        url: urlFor('meaning', mc.category.slug),
      })),
    });
  }

  return {
    name: name.language ? name.language.name : 'Names',
    children,
  };
}

export function buildNameBreadcrumbs(name: NameWithGraph): Crumb[] {
  const crumbs: Crumb[] = [{ label: 'Home', href: '/' }];
  if (name.continent)
    crumbs.push({ label: name.continent.name, href: urlFor('continent', name.continent.slug) });
  if (name.country)
    crumbs.push({ label: name.country.name, href: urlFor('country', name.country.slug) });
  if (name.language)
    crumbs.push({ label: name.language.name, href: urlFor('language', name.language.slug) });
  crumbs.push({ label: name.name });
  return crumbs;
}

/** TOC entries for the sections that are actually present on the page. */
export function buildNameToc(name: NameWithGraph): TOCItemType[] {
  const toc: TOCItemType[] = [];
  const add = (title: string, id: string) => toc.push({ title, url: `#${id}`, depth: 2 });

  if (name.meaning || name.origin) add('Overview', 'overview');
  if (name.history) add('History', 'history');
  if (name.usage) add('Usage', 'usage');
  if (name.relationsFrom.length > 0) add('Related names', 'related-names');
  if (name.famousPeople.length > 0) add('Famous people', 'famous-people');
  if (name.faqs.length > 0) add('FAQ', 'faq');
  if (name.references.length > 0) add('References', 'references');
  add('Discussion', 'comments');
  return toc;
}
