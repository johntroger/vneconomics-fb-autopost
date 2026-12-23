import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from '../../core/i18n/index.ts';
import { ArrowUpRight, TrendingDown, TrendingUp } from 'lucide-react';
import {
  FALLBACK_MARKET_BUNDLE,
  fetchMarketBundle,
  getCachedMarketBundle,
  subscribeBinanceRealtime,
  type MarketBundle,
} from '../market/marketFeedService.ts';
import { MARKET_MENU_ITEMS } from '../market/marketPages.ts';
import { tx } from '../../core/i18n/i18nService.ts';

export function useHomeLiveMarket() {
  const [bundle, setBundle] = useState<MarketBundle>(() => getCachedMarketBundle());
  const [wsConnected, setWsConnected] = useState(false);

  useEffect(() => {
    let mounted = true;
    void fetchMarketBundle(false).then((next) => {
      if (mounted) setBundle(next);
    });

    const unsub = subscribeBinanceRealtime(
      ['BTCUSDT', 'ETHUSDT', 'ADAUSDT', 'PAXGUSDT'],
      (symbol, price, changePercent24h) => {
        if (!mounted) return;
        setWsConnected(true);
        setBundle((prev) => {
          const fallbackTicker =
            prev.crypto.tickers[symbol] || FALLBACK_MARKET_BUNDLE.crypto.tickers[symbol];
          const nextTickers = {
            ...prev.crypto.tickers,
            [symbol]: {
              ...fallbackTicker,
              symbol,
              price,
              changePercent24h,
            },
          };
          let nextGold = prev.gold;
          if (symbol === 'PAXGUSDT') {
            const usdVnd = prev.forex.usdVnd || 25450;
            const globalVndPerTael = Math.round(price * 1.20565303 * usdVnd);
            const sjcSell =
              prev.gold.vnGoldItems.length > 0
                ? prev.gold.sjcReferenceSellVnd
                : Math.round(globalVndPerTael * 1.042);
            nextGold = {
              ...prev.gold,
              xauUsd: price,
              xauChange24h: changePercent24h,
              globalVndPerTael,
              sjcReferenceSellVnd: sjcSell,
              spreadVnd: sjcSell - globalVndPerTael,
            };
          }
          return {
            ...prev,
            crypto: { ...prev.crypto, tickers: nextTickers },
            gold: nextGold,
          };
        });
      },
    );

    return () => {
      mounted = false;
      unsub();
    };
  }, []);

  return { bundle, wsConnected };
}

export const HomeLiveMarketBar: React.FC<{
  bundle: MarketBundle;
  wsConnected: boolean;
  isEn: boolean;
  label: string;
}> = ({ bundle, wsConnected, isEn, label }) => {
  const { lang } = useTranslation();
  const isZh = lang === 'zh';
  const items = useMemo(() => {
    const btc = bundle.crypto.tickers.BTCUSDT;
    const ada = bundle.crypto.tickers.ADAUSDT;
    const sjcMillion = (bundle.gold.sjcReferenceSellVnd || 86500000) / 1_000_000;
    const topBankRate =
      bundle.rates.banks.length > 0
        ? Math.max(...bundle.rates.banks.map((b) => b.online?.m12 || b.m12 || 0))
        : 6.1;
    const defiBillion = (bundle.defi.totalDefiTvlUsd || 118_000_000_000) / 1e9;

    return [
      {
        path: '/gia-vang/',
        name: tx({ vi: "Vàng SJC", en: "SJC Gold", zh: "SJC 金条" }),
        value: isZh ? `${sjcMillion.toFixed(1)}M VND` : isEn ? `${sjcMillion.toFixed(1)}M VND` : `${sjcMillion.toFixed(2)} tr/lượng`,
        delta: bundle.gold.xauChange24h,
      },
      {
        path: '/gia-crypto/',
        name: 'BTC/USD',
        value: `$${Math.round(btc?.price || 95000).toLocaleString('en-US')}`,
        delta: btc?.changePercent24h ?? 0,
      },
      {
        path: '/gia-crypto/',
        name: 'ADA/USD',
        value: `$${(ada?.price || 0.98).toFixed(4)}`,
        delta: ada?.changePercent24h ?? 0,
      },
      {
        path: '/ty-gia-ngoai-te/',
        name: 'USD/VND',
        value: Math.round(bundle.forex.usdVnd || 25450).toLocaleString('en-US'),
        delta: null as number | null,
      },
      {
        path: '/lai-suat-ngan-hang/',
        name: tx({ vi: "Lãi TK 12T", en: "Top 12M Rate", zh: "12个月存款利率" }),
        value: `${topBankRate.toFixed(2)}%${tx({ vi: '/năm', en: '/yr', zh: '/年' })}`,
        delta: null as number | null,
      },
      {
        path: '/thi-truong/defi-onchain/',
        name: 'DeFi TVL',
        value: `$${defiBillion.toFixed(1)}B`,
        delta: null as number | null,
      },
    ];
  }, [bundle, isEn, isZh]);

  return (
    <section
      aria-label={label}
      className="border-b border-paper-300 dark:border-ink-800 bg-paper-50/90 dark:bg-ink-900/90 backdrop-blur-sm"
    >
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center gap-3 overflow-x-auto text-xs">
        <Link
          to="/thi-truong/"
          className="inline-flex items-center gap-1.5 font-semibold text-ink-900 dark:text-paper-100 shrink-0 pr-3 border-r border-paper-300 dark:border-ink-700 hover:text-editorial-teal transition-colors"
        >
          <span
            className={`w-2 h-2 rounded-full ${
              wsConnected ? 'bg-emerald-500 animate-pulse' : 'bg-editorial-teal'
            }`}
          />
          <span>{label}</span>
        </Link>

        <div className="flex items-center gap-1.5 sm:gap-3 flex-1 min-w-max">
          {items.map((item) => {
            const isPos = (item.delta ?? 0) >= 0;
            return (
              <Link
                key={item.name}
                to={item.path}
                className="group inline-flex items-center gap-2 px-2.5 py-1 rounded-lg hover:bg-paper-200/80 dark:hover:bg-ink-800 transition-colors"
              >
                <span className="font-medium text-ink-500 dark:text-ink-400 group-hover:text-ink-900 dark:group-hover:text-paper-100 transition-colors">
                  {item.name}
                </span>
                <span className="font-mono font-semibold text-ink-950 dark:text-paper-50 tabular-nums">
                  {item.value}
                </span>
                {item.delta !== null && Number.isFinite(item.delta) && (
                  <span
                    className={`inline-flex items-center gap-0.5 font-mono text-[11px] font-semibold tabular-nums ${
                      isPos ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {isPos ? (
                      <TrendingUp className="w-3 h-3" />
                    ) : (
                      <TrendingDown className="w-3 h-3" />
                    )}
                    {isPos ? '+' : ''}
                    {item.delta.toFixed(2)}%
                  </span>
                )}
              </Link>
            );
          })}
        </div>

        <Link
          to="/thi-truong/"
          className="hidden xl:inline-flex items-center gap-1 font-semibold text-editorial-teal hover:underline shrink-0 pl-2"
        >
          <span>{tx({ vi: `${MARKET_MENU_ITEMS.length} bảng dữ liệu`, en: `All ${MARKET_MENU_ITEMS.length} boards`, zh: `全部 ${MARKET_MENU_ITEMS.length} 个数据面板` })}</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </section>
  );
};
