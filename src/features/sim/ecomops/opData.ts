/**
 * Số liệu viết tay của Phòng Vận hành Thương mại điện tử. Cập nhật khi hãng vận chuyển đổi giá:
 * ZONE_FEES, ZONE_DAYS và OP_UPDATED.
 */
import type { Sku } from './opModels.ts';

export interface Tri {
  vi: string;
  en: string;
  zh: string;
}
export const T = (vi: string, en: string, zh: string): Tri => ({ vi, en, zh });

export const OP_UPDATED = '22/12/2026';

export type HubId = 'hn' | 'hcm';
export type AreaId = 'hn' | 'north' | 'central' | 'hcm' | 'south';
export type ZoneId = 'local' | 'region' | 'near' | 'far' | 'special';

/**
 * Bảng giá Express của GHTK cho hàng gửi từ Hà Nội và TP.HCM, áp dụng từ 18/12/2026, đã gồm VAT.
 * Trang gốc không ghi tên vùng trên từng cột; thứ tự cột suy từ nhãn và mức cân kèm theo.
 */
export const ZONE_FEES: Record<ZoneId, { ward: number; commune: number; baseKg: number; step: number }> = {
  local: { ward: 22000, commune: 30000, baseKg: 3, step: 2500 },
  region: { ward: 30000, commune: 35000, baseKg: 0.5, step: 2500 },
  near: { ward: 30000, commune: 37000, baseKg: 0.5, step: 5000 },
  far: { ward: 32000, commune: 40000, baseKg: 0.5, step: 5000 },
  special: { ward: 30000, commune: 40000, baseKg: 0.5, step: 5000 },
};

/** Điểm giữa khoảng thời gian giao GHTK công bố (ngày). */
export const ZONE_DAYS: Record<ZoneId, number> = { local: 2, region: 3, near: 5, far: 5, special: 3.5 };

export const ZONE_NAMES: Record<ZoneId, Tri> = {
  local: T('Nội tỉnh', 'Same city', '同城'),
  region: T('Nội miền', 'Same region', '区域内'),
  near: T('Liên miền gần', 'Nearby region', '邻近大区'),
  far: T('Liên miền xa', 'Distant region', '远距大区'),
  special: T('Hà Nội – TP.HCM', 'Hanoi – HCMC', '河内—胡志明市'),
};
export const AREA_NAMES: Record<AreaId, Tri> = {
  hn: T('Hà Nội', 'Hanoi', '河内'),
  north: T('Miền Bắc còn lại', 'Rest of the North', '北部其他地区'),
  central: T('Miền Trung', 'Central Vietnam', '中部'),
  hcm: T('TP.HCM', 'Ho Chi Minh City', '胡志明市'),
  south: T('Miền Nam còn lại', 'Rest of the South', '南部其他地区'),
};
export const HUB_NAMES: Record<HubId, Tri> = {
  hn: T('Kho Hà Nội', 'Hanoi warehouse', '河内仓'),
  hcm: T('Kho TP.HCM', 'HCMC warehouse', '胡志明市仓'),
};

/** Cửa hàng mẫu bán đồ gia dụng nhỏ: 16 mặt hàng, số bán 6 tháng. Số giả định. */
export const DEMO_SKUS: (Omit<Sku, 'name'> & { name: Tri })[] = [
  { name: T('Bình giữ nhiệt 500 ml', 'Thermos bottle 500 ml', '保温杯 500 毫升'), cost: 85e3, price: 189e3, stock: 420, months: [610, 640, 625, 660, 690, 720] },
  { name: T('Hộp cơm điện', 'Electric lunch box', '电热饭盒'), cost: 210e3, price: 399e3, stock: 95, months: [240, 255, 250, 270, 265, 290] },
  { name: T('Máy xay cầm tay', 'Portable blender', '便携榨汁机'), cost: 190e3, price: 349e3, stock: 380, months: [180, 150, 210, 170, 260, 310] },
  { name: T('Đèn bàn LED', 'LED desk lamp', 'LED 台灯'), cost: 120e3, price: 259e3, stock: 160, months: [150, 230, 310, 240, 170, 160] },
  { name: T('Kệ gia vị', 'Spice rack', '调料架'), cost: 70e3, price: 159e3, stock: 210, months: [200, 210, 195, 205, 215, 220] },
  { name: T('Quạt mini', 'Mini fan', '迷你风扇'), cost: 60e3, price: 129e3, stock: 890, months: [520, 430, 260, 120, 60, 30] },
  { name: T('Chăn lông', 'Fleece blanket', '绒毯'), cost: 140e3, price: 289e3, stock: 60, months: [5, 8, 20, 70, 190, 280] },
  { name: T('Bộ dao nhà bếp', 'Kitchen knife set', '厨房刀具套装'), cost: 130e3, price: 249e3, stock: 140, months: [80, 85, 78, 90, 88, 95] },
  { name: T('Cân nhà bếp', 'Kitchen scale', '厨房秤'), cost: 65e3, price: 139e3, stock: 120, months: [90, 95, 100, 92, 98, 104] },
  { name: T('Khăn tắm', 'Bath towel', '浴巾'), cost: 45e3, price: 99e3, stock: 340, months: [130, 125, 140, 135, 128, 150] },
  { name: T('Máy đuổi muỗi', 'Mosquito repeller', '驱蚊器'), cost: 95e3, price: 179e3, stock: 260, months: [110, 90, 60, 35, 20, 12] },
  { name: T('Giá đỡ điện thoại', 'Phone stand', '手机支架'), cost: 18e3, price: 49e3, stock: 500, months: [210, 190, 220, 205, 215, 230] },
  { name: T('Túi giặt', 'Laundry bag', '洗衣袋'), cost: 12e3, price: 35e3, stock: 300, months: [160, 170, 150, 165, 175, 168] },
  { name: T('Móc treo tường', 'Wall hooks', '墙壁挂钩'), cost: 8e3, price: 25e3, stock: 650, months: [180, 60, 140, 40, 200, 90] },
  { name: T('Đồng hồ treo tường', 'Wall clock', '挂钟'), cost: 110e3, price: 199e3, stock: 145, months: [12, 9, 14, 8, 10, 11] },
  { name: T('Khung ảnh gỗ', 'Wooden photo frame', '木质相框'), cost: 55e3, price: 99e3, stock: 230, months: [6, 0, 4, 2, 0, 3] },
];

export const OP_SOURCES: { name: Tri; url: string }[] = [
  { name: T('Bảng giá GHTK từ 18/12/2026', 'GHTK price list from 18 Dec 2026', 'GHTK 价目表（2026-12-18 起）'), url: 'https://ghtk.vn/dich-vu-giao-hang/bang-gia-dich-vu-ghtk/' },
  { name: T('Quy định cước GHN', 'GHN pricing rules', 'GHN 计价规则'), url: 'https://ghn.vn/pages/bang-gia-moi-sieu-tiet-kiem' },
  { name: T('Ecomobi: Double Day 2026', 'Ecomobi: Double Day 2026', 'Ecomobi：Double Day 2026'), url: 'https://advertisingvietnam.com/article/giai-ma-double-day-2026-ngay-sale-lon-nhat-chua-chac-la-ngay-ban-chay-nhat-tren-tiktok-shop' },
  { name: T('VnEconomy 16/12/2026 về hoàn hàng', 'VnEconomy on returns, 16 Dec 2026', 'VnEconomy 2026-12-16 退货报道'), url: 'https://vneconomy.vn/doanh-nghiep-ban-hang-tren-san-thuong-mai-dien-tu-doi-mat-ty-le-hoan-cao.htm' },
  { name: T('Thương Trường về logistics', 'Thuong Truong on logistics', 'Thương Trường 物流报道'), url: 'https://thuongtruong.com.vn/news/cuoc-dua-ship-nhanh-va-cai-gia-cua-logistics-thuong-mai-dien-tu-160090.html' },
  { name: T('Luật Bảo vệ quyền lợi người tiêu dùng 2023', 'Consumer Protection Law 2023', '2023 年消费者权益保护法'), url: 'https://luatvietnam.vn/thuong-mai/luat-bao-ve-quyen-loi-nguoi-tieu-dung-2023-so-19-2023-qh15-259732-d1.html' },
];
