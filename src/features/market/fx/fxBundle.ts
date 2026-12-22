import type { MarketBundle } from '../marketFeedService.ts';
import type { FxBank } from './fxModel.ts';

/** Bảng Vietcombank trong gói thị trường chung, dùng khi nguồn so sánh ngân hàng chưa tải xong. */
export function vcbBankFromBundle(bundle: MarketBundle): FxBank | null {
  const rows = bundle.forex?.vcbRates || [];
  if (!rows.length) return null;
  return {
    id: 'vcb',
    name: 'Vietcombank',
    updatedAt: bundle.forex.vcbDate || '',
    rates: Object.fromEntries(rows.map((r) => [r.code, { buyCash: r.buyCash, buyTransfer: r.buyTransfer, sell: r.sell }])),
  };
}
