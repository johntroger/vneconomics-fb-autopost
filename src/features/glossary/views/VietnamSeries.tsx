/** Biểu đồ cột nhỏ: chỉ số IMF của Việt Nam trong 10 năm, dùng chung nguồn với trang Vĩ mô. */
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { tx } from '../../../core/i18n/i18nService.ts';
import { CARD, Heading } from '../../game/hub/hubUi.tsx';
import { fetchMacroVn, getCachedMacroVn } from '../../market/macro/macroService.ts';
import type { MacroVnData } from '../../market/macro/macroModel.ts';
import { VN_SERIES } from '../glossaryData.ts';
import { LINK } from './glossaryUi.tsx';

export const VietnamSeries: React.FC<{ slug: string; color: string }> = ({ slug, color }) => {
  const id = VN_SERIES[slug];
  const [data, setData] = useState<MacroVnData | null>(() => (id ? getCachedMacroVn() : null));
  useEffect(() => {
    if (!id) return;
    let on = true;
    fetchMacroVn()
      .then((d) => on && d && setData(d))
      .catch(() => {});
    return () => {
      on = false;
    };
  }, [id]);
  const row = id ? data?.imf?.[id]?.countries?.VNM : undefined;
  if (!row || !data) return null;
  const pts = Object.entries(row)
    .map(([y, v]) => ({ y: Number(y), v: Number(v) }))
    .filter((p) => Number.isFinite(p.v) && p.y > data.currentYear - 10 && p.y <= data.currentYear)
    .sort((a, b) => a.y - b.y);
  if (pts.length < 4) return null;
  const locale = tx({ vi: 'vi-VN', en: 'en-US', zh: 'zh-CN' });
  const big = Math.max(...pts.map((p) => Math.abs(p.v))) >= 100;
  const show = (v: number) => v.toLocaleString(locale, { maximumFractionDigits: big ? 0 : 1 });
  const unit = id === 'NGDPD' ? tx({ vi: 'tỷ USD', en: 'USD billion', zh: '十亿美元' }) : id === 'NGDPDPC' ? tx({ vi: 'USD mỗi người', en: 'USD per person', zh: '美元/人' }) : ['BCA_NGDPD', 'GGXWDG_NGDP', 'GGXCNL_NGDP'].includes(id) ? tx({ vi: '% GDP', en: '% of GDP', zh: '占 GDP %' }) : '%';
  const hi = Math.max(0, ...pts.map((p) => p.v));
  const lo = Math.min(0, ...pts.map((p) => p.v));
  const W = 640;
  const H = 190;
  const top = 22;
  const bottom = 24 + (lo < 0 ? 14 : 0);
  const y = (v: number) => top + ((hi - v) / (hi - lo || 1)) * (H - top - bottom);
  const step = W / pts.length;
  return (
    <section className={`${CARD} space-y-2`}>
      <Heading>{tx({ vi: 'Việt Nam 10 năm gần đây', en: 'Vietnam over the past 10 years', zh: '越南近十年数据' })}</Heading>
      <p className="text-sm text-ink-700 dark:text-ink-400">{unit}</p>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={pts.map((p) => `${p.y}: ${show(p.v)}`).join('; ')}>
        {pts.map((p, i) => (
          <g key={p.y}>
            <rect x={i * step + step * 0.16} width={step * 0.68} y={Math.min(y(p.v), y(0))} height={Math.max(1.5, Math.abs(y(p.v) - y(0)))} rx={3} fill={color} opacity={p.y === data.currentYear ? 0.55 : 1} />
            <text x={(i + 0.5) * step} y={p.v >= 0 ? y(p.v) - 6 : y(p.v) + 15} textAnchor="middle" className="fill-current" fontSize="14" fontWeight="600">
              {show(p.v)}
            </text>
            <text x={(i + 0.5) * step} y={H - 5} textAnchor="middle" className="fill-current" fontSize="13" opacity={0.75}>
              {p.y}
            </text>
          </g>
        ))}
        <line x1={0} x2={W} y1={y(0)} y2={y(0)} stroke="currentColor" opacity={0.35} />
      </svg>
      <p className="text-xs text-ink-500 dark:text-ink-400">
        {tx({ vi: `Nguồn: IMF, ${data.weo}. Cột nhạt (${data.currentYear}) là ước tính, các năm gần đây có thể được điều chỉnh.`, en: `Source: IMF, ${data.weo}. The lighter bar (${data.currentYear}) is an estimate; recent years may be revised.`, zh: `来源：IMF，${data.weo}。浅色柱（${data.currentYear}）为估计值，近年数据可能修订。` })}{' '}
        <Link to="/thi-truong/vi-mo-hang-hoa/" className={LINK}>
          {tx({ vi: 'Xem đầy đủ', en: 'Full data', zh: '完整数据' })}
        </Link>
      </p>
    </section>
  );
};
