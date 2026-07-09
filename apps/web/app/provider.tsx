'use client';

import { RootProvider } from 'fumadocs-ui/provider/base';
import { SessionProvider } from 'next-auth/react';
import dynamic from 'next/dynamic';
import type { ReactNode } from 'react';
import { TooltipProvider } from '@radix-ui/react-tooltip';
import { Toaster } from 'sonner';

const SearchDialog = dynamic(() => import('@/components/layouts/search'), {
  ssr: false,
});

export function Provider({ children }: { children: ReactNode }) {
  return (
    <SessionProvider>
      <RootProvider
        search={{
          SearchDialog,
        }}
      >
        <TooltipProvider>{children}</TooltipProvider>
        <Toaster richColors position="top-center" />
      </RootProvider>
    </SessionProvider>
  );
}
