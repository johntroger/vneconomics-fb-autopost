import { useCallback, useEffect, useMemo, useState } from 'react';
import type { AgriData, AgriLang } from './agriModel.ts';
import { agriSeoDescription, buildAgriFaq } from './agriContent.ts';
import { fetchAgri, getCachedAgri } from './agriService.ts';

/** Loads the farm-price feed while its page is open and derives the FAQ and SEO text from the same figures. */
export function useAgriPrices(active: boolean, lang: AgriLang, usdVnd: number, today: string, fallbackDesc: string) {
  const [data, setData] = useState<AgriData | null>(() => getCachedAgri());
  const [loading, setLoading] = useState(active);
  const load = useCallback(async (force: boolean) => {
    setLoading(true);
    const d = await fetchAgri(force);
    if (d) setData(d);
    setLoading(false);
  }, []);
  useEffect(() => {
    if (!active) return;
    void load(false);
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') void load(true);
    }, 15 * 60_000);
    return () => window.clearInterval(id);
  }, [active, load]);
  const faq = useMemo(() => buildAgriFaq(lang, data, usdVnd), [lang, data, usdVnd]);
  const seoDesc = useMemo(() => agriSeoDescription(lang, data, today, fallbackDesc), [lang, data, today, fallbackDesc]);
  return { data, loading, faq, seoDesc, refresh: () => void load(true) };
}
