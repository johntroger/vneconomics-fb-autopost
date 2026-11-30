import React, { useMemo } from 'react';
import { useTheme } from '../../core/context/ThemeContext.tsx';

export type SimplizeTickerType = 'stock' | 'index' | 'crypto';

export interface SimplizeTicker {
  ticker: string;
  type: SimplizeTickerType;
}

export type SimplizeTimeFrame = '1D' | '1W' | '1M' | '3M' | '1Y' | '3Y' | '5Y' | 'all';

const DEFAULT_TIME_FRAMES: SimplizeTimeFrame[] = ['1D', '1M', '3M', '1Y'];
const DEFAULT_FI_FIELDS = [
  'market_cap_vnd',
  'volume',
  'outstanding_shares',
  'pe_ratio',
  'pb_ratio',
  'eps',
];

interface SimplizeChartWidgetProps {
  tickers: SimplizeTicker[];
  chartType?: 'line' | 'candle';
  defaultTimeFrame?: SimplizeTimeFrame;
  timeFrames?: SimplizeTimeFrame[];
  chartHeight?: number;
  showPriceChart?: boolean;
  showFi?: boolean;
  fi?: string[];
  title?: string;
  className?: string;
}

/**
 * Embeds Simplize's Chart Overview widget via iframe, syncing light/dark theme
 * and dynamic ticker/chart configuration.
 */
export const SimplizeChartWidget: React.FC<SimplizeChartWidgetProps> = ({
  tickers,
  chartType = 'line',
  defaultTimeFrame = '1Y',
  timeFrames = DEFAULT_TIME_FRAMES,
  chartHeight = 220,
  showPriceChart = true,
  showFi = true,
  fi = DEFAULT_FI_FIELDS,
  title = 'Simplize Stock Chart',
  className = 'w-full h-[460px] rounded-xl border border-paper-200 dark:border-ink-800',
}) => {
  const { theme } = useTheme();

  const src = useMemo(() => {
    const isDark = theme === 'dark';
    const domain =
      typeof window !== 'undefined' && window.location?.origin
        ? `${window.location.origin}${window.location.pathname}`
        : 'https://vneconomics.com';

    const setting = {
      tickers,
      default_time_frame: defaultTimeFrame,
      time_frames: timeFrames,
      theme: isDark ? 'dark' : 'light',
      size: { width: '', height: '' },
      auto_size: true,
      font: 'Inter',
      text_color: isDark ? '#F4F4F5' : '#22313F',
      text_color_chart: isDark ? '#F4F4F5' : '#22313F',
      background_color: isDark ? '#191919' : '#FFFFFF',
      tab_colors: {
        active: '#006CEC',
        default: isDark ? '#252525' : '#F2F2F2',
      },
      chart_height: chartHeight,
      show_price_chart: showPriceChart,
      show_fi: showFi,
      chart_type: chartType,
      chart_line_color: '#EC8000',
      chart_candle_color: ['#25B770', '#E14040'],
      fi,
      domain,
    };

    return `https://simplize-widget-dev.vercel.app/chart-overview?setting=${encodeURIComponent(JSON.stringify(setting))}`;
  }, [
    tickers,
    defaultTimeFrame,
    timeFrames,
    theme,
    chartHeight,
    showPriceChart,
    showFi,
    chartType,
    fi,
  ]);

  return <iframe title={title} src={src} className={className} loading="lazy" />;
};
