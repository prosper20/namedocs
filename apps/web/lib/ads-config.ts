// AdSense configuration. Slot IDs are env-driven so they're easy to change.
// Ads only render in these predefined slots when both the client id and the
// slot id are configured - no random placement.

export const ADSENSE_CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT ?? '';

export type AdSlotName = 'header' | 'in-content' | 'sidebar' | 'footer';

export const AD_SLOTS: Record<AdSlotName, string> = {
  header: process.env.NEXT_PUBLIC_ADSENSE_SLOT_HEADER ?? '',
  'in-content': process.env.NEXT_PUBLIC_ADSENSE_SLOT_IN_CONTENT ?? '',
  sidebar: process.env.NEXT_PUBLIC_ADSENSE_SLOT_SIDEBAR ?? '',
  footer: process.env.NEXT_PUBLIC_ADSENSE_SLOT_FOOTER ?? '',
};
