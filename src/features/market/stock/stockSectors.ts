/**
 * Ngành của các mã vốn hóa lớn và thanh khoản cao trên HOSE/HNX, dùng cho bản đồ nhiệt.
 * Mã không có trong bảng được xếp vào nhóm "Khác".
 */

export type SectorId =
  | 'bank'
  | 'securities'
  | 'realestate'
  | 'materials'
  | 'energy'
  | 'retail'
  | 'tech'
  | 'consumer'
  | 'utilities'
  | 'industrial'
  | 'transport'
  | 'chemicals'
  | 'construction'
  | 'insurance'
  | 'agri'
  | 'other';

export const SECTOR_LABELS: Record<SectorId, { vi: string; en: string; zh: string }> = {
  bank: { vi: 'Ngân hàng', en: 'Banks', zh: '银行' },
  securities: { vi: 'Chứng khoán', en: 'Brokerages', zh: '证券' },
  realestate: { vi: 'Bất động sản', en: 'Real estate', zh: '房地产' },
  materials: { vi: 'Thép & vật liệu', en: 'Steel & materials', zh: '钢铁与材料' },
  energy: { vi: 'Dầu khí', en: 'Oil & gas', zh: '石油天然气' },
  retail: { vi: 'Bán lẻ', en: 'Retail', zh: '零售' },
  tech: { vi: 'Công nghệ & viễn thông', en: 'Tech & telecom', zh: '科技与电信' },
  consumer: { vi: 'Thực phẩm & tiêu dùng', en: 'Food & consumer', zh: '食品与消费' },
  utilities: { vi: 'Điện, nước', en: 'Utilities', zh: '电力与水务' },
  industrial: { vi: 'Khu công nghiệp', en: 'Industrial parks', zh: '工业园区' },
  transport: { vi: 'Vận tải & hàng không', en: 'Transport & aviation', zh: '运输与航空' },
  chemicals: { vi: 'Hóa chất & phân bón', en: 'Chemicals & fertiliser', zh: '化工与化肥' },
  construction: { vi: 'Xây dựng', en: 'Construction', zh: '建筑' },
  insurance: { vi: 'Bảo hiểm', en: 'Insurance', zh: '保险' },
  agri: { vi: 'Thủy sản & nông nghiệp', en: 'Seafood & agriculture', zh: '水产与农业' },
  other: { vi: 'Khác', en: 'Other', zh: '其他' },
};

const GROUPS: Record<Exclude<SectorId, 'other'>, string> = {
  bank: 'VCB BID CTG TCB MBB VPB ACB HDB STB VIB SHB LPB TPB SSB MSB OCB EIB NAB ABB BAB BVB KLB NVB SGB VAB PGB',
  securities: 'SSI VND HCM VCI SHS MBS VIX FTS BSI CTS VDS ORS AGR TVS TCX VCK DSE APS EVS BVS',
  realestate: 'VHM VIC VRE NVL KDH NLG DXG PDR DIG CEO HDG HDC TCH SCR KBC NTL QCG HQC IJC CRE DXS VPI AGG NBB LDG SJS TDH HAR KHG VPL',
  materials: 'HPG HSG NKG TLH SMC POM VGS HT1 BCC KSB VLB DHA PTB VCS TVN',
  energy: 'GAS PLX PVD PVS BSR OIL PVT PVC PVB CNG PSH PGC PVP',
  retail: 'MWG PNJ FRT DGW MSN PET HAX',
  tech: 'FPT CMG ELC VGI CTR FOX SAM ITD ICT VTP',
  consumer: 'VNM SAB MCH KDC QNS SBT LSS BHN MML DBC BAF MSR SBV',
  utilities: 'POW REE GEG PC1 NT2 QTP HND PPC BWE TDM GEX VSH SJD CHP KHP TTA',
  industrial: 'GVR IDC SZC BCM SIP PHR DPR TIP LHG NTC D2D',
  transport: 'VJC HVN ACV GMD HAH VSC SCS VOS VTO SGN TMS',
  chemicals: 'DGC DCM DPM CSV BFC LAS DDV',
  construction: 'CTD HHV VCG FCN CII LCG HBC C4G DPG PHC',
  insurance: 'BVH BMI MIG PVI PRE BIC',
  agri: 'VHC ANV IDI FMC CMX ASM HAG HNG TAR LTG PAN NAF',
};

const SECTOR_BY_SYMBOL: Record<string, SectorId> = (() => {
  const map: Record<string, SectorId> = {};
  for (const [sector, list] of Object.entries(GROUPS) as [SectorId, string][]) {
    for (const sym of list.split(/\s+/)) {
      if (sym && !map[sym]) map[sym] = sector;
    }
  }
  return map;
})();

export function sectorOf(symbol: string): SectorId {
  return SECTOR_BY_SYMBOL[symbol.toUpperCase()] || 'other';
}

/** Mã có ngành được gán (dùng làm vũ trụ bản đồ nhiệt). */
export function sectorSymbols(): string[] {
  return Object.keys(SECTOR_BY_SYMBOL);
}
