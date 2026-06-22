import { BookOpenIcon, GlobeIcon, TagIcon } from 'lucide-react';
import type { BaseLayoutProps, LinkItemType } from 'fumadocs-ui/layouts/shared';
import { NameDocsIcon } from '@/app/layout.client';
import { NavUser } from '@/components/auth/nav-user';

export const linkItems: LinkItemType[] = [
  {
    icon: <GlobeIcon />,
    text: 'Languages',
    url: '/languages',
    active: 'nested-url',
  },
  {
    icon: <TagIcon />,
    text: 'Categories',
    url: '/categories',
    active: 'nested-url',
  },
  {
    icon: <BookOpenIcon />,
    text: 'Articles',
    url: '/articles',
    active: 'nested-url',
  },
  {
    type: 'custom',
    secondary: true,
    on: 'nav',
    children: <NavUser />,
  },
];

export const logo = (
  <>
    <NameDocsIcon className="size-5" />
    <span className="font-medium">NameDocs</span>
  </>
);

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: logo,
    },
  };
}
