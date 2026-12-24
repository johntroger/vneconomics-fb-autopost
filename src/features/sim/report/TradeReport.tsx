/** Khung "Phân tích và báo cáo" cho 5 sàn giao dịch mô phỏng. */
import React, { useEffect, useState } from 'react';
import { getLanguage, tx } from '../../../core/i18n/i18nService.ts';
import type { ExchangeKind, SimExchangePosition, SimTradeSettlement } from '../simExchangeService.ts';
import { SIM_MENU_ITEMS } from '../simLabsService.ts';
import { ReportPanel, t3, type Result } from './ReportPanel.tsx';
import type { ReportLang } from './reportTypes.ts';
import { buildTradeReport } from './tradeEngine.ts';

const SLUG: Record<ExchangeKind, string> = { crypto: 'san-crypto', stock: 'san-chung-khoan', commodity: 'san-hang-hoa', forex: 'san-ngoai-hoi', carbon: 'san-tin-chi-carbon' };

export const TradeReport: React.FC<{ kind: ExchangeKind; history: SimTradeSettlement[]; positions: SimExchangePosition[]; marks: Record<string, number> }> = ({ kind, history, positions, marks }) => {
  const [result, setResult] = useState<Result | null>(null);
  const [key, setKey] = useState('');
  const now = `${history[0]?.id ?? ''}|${history.length}|${positions.map((p) => `${p.id}${p.stopLossVne ?? ''}`).join()}`;
  const empty = !history.length && !positions.length;
  useEffect(() => {
    if (empty) setResult(null);
  }, [empty]);

  const run = () => {
    const m = SIM_MENU_ITEMS.find((x) => x.slug === SLUG[kind]);
    const input = {
      lang: getLanguage() as ReportLang,
      marketName: m ? tx({ vi: m.titleVi, en: m.titleEn, zh: m.titleZh }) : SLUG[kind],
      url: window.location.href.split(/[?#]/)[0],
      at: new Date(),
      history: [...history],
      positions: [...positions],
      marks: { ...marks },
    };
    setResult({ findings: buildTradeReport(input).findings, build: (x) => buildTradeReport({ ...input, ...x }).doc });
    setKey(now);
  };

  return (
    <ReportPanel
      fileName={`bao-cao-${SLUG[kind]}`}
      intro={t3(
        'Thuật toán có sẵn đọc nhật ký lệnh của bạn: tỷ lệ thắng cần để hòa vốn, sụt giảm tối đa, may rủi hay kỹ năng, thói quen gỡ lỗ. Không cần key AI, không gửi dữ liệu đi đâu.',
        'A built-in algorithm reads your trade log: break-even win rate, maximum drawdown, luck or skill, loss-chasing habits. No AI key needed and nothing leaves your device.',
        '内置算法分析你的交易记录：保本胜率、最大回撤、运气还是水平、翻本习惯。无需 AI 密钥，数据不会离开你的设备。',
      )}
      buttonLabel={t3('Phân tích giao dịch của tôi', 'Analyse my trades', '分析我的交易')}
      busy={null}
      result={result}
      stale={Boolean(result) && key !== now}
      onRun={run}
      disabledReason={empty ? t3('Đặt ít nhất một lệnh để có dữ liệu phân tích.', 'Place at least one trade to have something to analyse.', '至少下一笔单才有数据可分析。') : undefined}
      ownAi
    />
  );
};
