// Thin analytics helpers. All no-op when GA is absent (e.g. local dev).

type GtagWindow = Window & { gtag?: (...args: unknown[]) => void };

function gtag(...args: unknown[]) {
  if (typeof window === 'undefined') return;
  const w = window as GtagWindow;
  w.gtag?.(...args);
}

export function trackSearch(term: string, resultCount: number) {
  gtag('event', 'search', { search_term: term, result_count: resultCount });
}

export function trackOutbound(url: string) {
  gtag('event', 'click_outbound', { link_url: url });
}

export function trackInternalSearchSelect(url: string) {
  gtag('event', 'internal_search_select', { result_url: url });
}
