import type { ReactNode } from 'react';
import type * as PageTree from 'fumadocs-core/page-tree';
import type { TOCItemType } from 'fumadocs-core/toc';
import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import { DocsPage, DocsBody } from 'fumadocs-ui/layouts/docs/page';
import { baseOptions, linkItems } from '@/components/layouts/shared';
import { Breadcrumbs, type Crumb } from '@/components/entity/breadcrumbs';

export interface EntityShellProps {
  tree: PageTree.Root;
  toc?: TOCItemType[];
  breadcrumb: Crumb[];
  children: ReactNode;
}

/**
 * Universal renderer for every DB-backed entity page. Reuses the vendored UI
 * docs layout (sidebar + TOC + prose) but is fed a scoped page tree and a custom
 * knowledge-graph breadcrumb instead of the MDX loader output.
 */
export function EntityShell({ tree, toc, breadcrumb, children }: EntityShellProps) {
  return (
    <DocsLayout
      {...baseOptions()}
      tree={tree}
      links={linkItems}
      sidebar={{ tabs: false }}
    >
      <DocsPage toc={toc ?? []} breadcrumb={{ enabled: false }}>
        <Breadcrumbs items={breadcrumb} />
        <DocsBody>{children}</DocsBody>
      </DocsPage>
    </DocsLayout>
  );
}
