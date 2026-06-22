'use client';

import { useEffect } from 'react';
import { ADSENSE_CLIENT, AD_SLOTS, type AdSlotName } from '@/lib/ads-config';

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

export function AdSlot({ slot, className }: { slot: AdSlotName; className?: string }) {
  const slotId = AD_SLOTS[slot];
  const enabled = Boolean(ADSENSE_CLIENT && slotId);

  useEffect(() => {
    if (!enabled) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      /* AdSense not ready yet */
    }
  }, [enabled]);

  // Only render in predefined slots that are configured.
  if (!enabled) return null;

  return (
    <ins
      className={`adsbygoogle block ${className ?? ''}`}
      style={{ display: 'block' }}
      data-ad-client={ADSENSE_CLIENT}
      data-ad-slot={slotId}
      data-ad-format="auto"
      data-full-width-responsive="true"
    />
  );
}
