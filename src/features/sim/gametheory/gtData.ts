/** Số liệu thật và ví dụ viết tay của Phòng Lý thuyết trò chơi & Đấu giá. Cập nhật thì sửa cả GT_UPDATED. */
import type { Matrix } from './gtModels.ts';

export interface Tri { vi: string; en: string; zh: string }
export const T = (vi: string, en: string, zh: string): Tri => ({ vi, en, zh });

export const GT_UPDATED = '22/12/2026';

/** Đấu giá đất Thanh Oai (Hà Nội) ngày 10/8/2024, triệu đồng/m². Tạp chí Công Thương 16/9/2024. */
export const THANH_OAI = { lots: 68, abandoned: 55, startLow: 8.6, startHigh: 12.5, topWin: 100.5, topPaid: 55 };

/** Đấu giá băng tần 5G năm 2024, tỷ đồng. Người Quan Sát 26/7/2024. */
export const SPECTRUM = { block: 'B1 2500–2600 MHz', start: 3900, win: 7533 };

/** Trung bình các thí nghiệm đoán 2/3 trung bình đã công bố. */
export const GUESS_STUDIES: { name: Tri; mean: number }[] = [
  { name: T('Sinh viên, Nagel 1995', 'Students, Nagel 1995', '学生，Nagel 1995'), mean: 36.73 },
  { name: T('Độc giả báo Expansión (3.696 người)', 'Expansión readers (3,696)', '《Expansión》读者（3,696 人）'), mean: 25.47 },
  { name: T('Độc giả Spektrum (2.728 người)', 'Spektrum readers (2,728)', '《Spektrum》读者（2,728 人）'), mean: 22.08 },
  { name: T('Độc giả Financial Times (1.476 người)', 'Financial Times readers (1,476)', '《金融时报》读者（1,476 人）'), mean: 18.91 },
];

export type PresetId = 'pd' | 'ads' | 'stag' | 'chicken' | 'standard' | 'pennies';
export interface Preset { id: PresetId; name: Tri; story: Tri; rows: [Tri, Tri]; cols: [Tri, Tri]; m: Matrix }

const same = (a: Tri, b: Tri) => ({ rows: [a, b] as [Tri, Tri], cols: [a, b] as [Tri, Tri] });

export const PRESETS: Preset[] = [
  {
    id: 'pd',
    name: T('Thế lưỡng nan của tù nhân', 'Prisoner’s dilemma', '囚徒困境'),
    story: T('Hai nghi phạm bị hỏi cung riêng. Cùng im lặng thì cả hai nhẹ tội, nhưng ai khai trước thì được khoan hồng.', 'Two suspects are questioned separately. If both stay silent both get light sentences, but the one who confesses walks free.', '两名嫌疑人被分开审讯。都沉默则都轻判，但坦白的一方可获宽大。'),
    ...same(T('Im lặng', 'Stay silent', '沉默'), T('Khai', 'Confess', '坦白')),
    m: [[[3, 3], [0, 5]], [[5, 0], [1, 1]]],
  },
  {
    id: 'ads',
    name: T('Hai quán đua quảng cáo', 'Two coffee shops and advertising', '两家店的广告战'),
    story: T('Hai quán cà phê cạnh nhau. Cùng chi quảng cáo thì khách chia đều như cũ mà mất tiền; một bên chi thì hút khách của bên kia.', 'Two neighbouring coffee shops. If both advertise they split customers as before but pay for ads; if one does, it takes the other’s customers.', '两家相邻的咖啡店。都打广告则客源照旧却白花钱；只有一家打广告就会抢走对方的客人。'),
    ...same(T('Không quảng cáo', 'No ads', '不打广告'), T('Quảng cáo', 'Advertise', '打广告')),
    m: [[[8, 8], [3, 10]], [[10, 3], [5, 5]]],
  },
  {
    id: 'stag',
    name: T('Săn hươu: cần tin nhau', 'Stag hunt: trust needed', '猎鹿博弈：需要信任'),
    story: T('Hai người góp vốn làm dự án lớn thì lời nhất, nhưng nếu người kia bỏ ngang thì mất trắng. Làm việc nhỏ một mình thì chắc ăn.', 'Joining forces on a big project pays most, but you lose everything if the other backs out. The small solo job is safe.', '合伙做大项目收益最高，但对方退出则血本无归。单独做小生意则稳妥。'),
    ...same(T('Góp vốn dự án lớn', 'Join the big project', '合伙大项目'), T('Làm nhỏ một mình', 'Small solo job', '单干小生意')),
    m: [[[5, 5], [0, 3]], [[3, 0], [3, 3]]],
  },
  {
    id: 'chicken',
    name: T('Ai nhường trước', 'Chicken: who yields?', '懦夫博弈：谁先让？'),
    story: T('Hai chuỗi cùng muốn mở cửa hàng ở một góc phố chỉ đủ khách cho một. Cùng mở thì cả hai lỗ nặng.', 'Two chains want the same corner, which has customers for only one. If both open, both lose heavily.', '两家连锁都看中同一街角，但客源只够一家。都开店则两败俱伤。'),
    ...same(T('Nhường', 'Yield', '让步'), T('Mở cửa hàng', 'Open', '开店')),
    m: [[[3, 3], [2, 5]], [[5, 2], [0, 0]]],
  },
  {
    id: 'standard',
    name: T('Chọn chung một chuẩn', 'Choosing one standard', '统一标准'),
    story: T('Hai công ty nên dùng chung một chuẩn mã QR để khách tiện, nhưng mỗi bên thích chuẩn của mình hơn.', 'Two firms should share one QR standard for customers’ sake, but each prefers its own.', '两家公司应共用一个二维码标准以方便顾客，但各自偏好自己的标准。'),
    ...same(T('Chuẩn A', 'Standard A', '标准 A'), T('Chuẩn B', 'Standard B', '标准 B')),
    m: [[[4, 2], [0, 0]], [[0, 0], [2, 4]]],
  },
  {
    id: 'pennies',
    name: T('Sút phạt đền', 'Penalty kick', '点球大战'),
    story: T('Người sút muốn khác hướng thủ môn, thủ môn muốn đoán trúng. Ai để lộ thói quen thì thua.', 'The kicker wants to go the other way from the keeper; the keeper wants to match. Whoever is predictable loses.', '射手想避开门将，门将想猜中方向。谁有规律谁就输。'),
    ...same(T('Trái', 'Left', '左'), T('Phải', 'Right', '右')),
    m: [[[0, 1], [1, 0]], [[1, 0], [0, 1]]],
  },
];

export const GT_SOURCES: { name: Tri; url: string }[] = [
  { name: T('Nagel (1995), trò chơi đoán số', 'Nagel (1995), guessing games', 'Nagel（1995）猜数博弈'), url: 'https://extranet.parisschoolofeconomics.eu/docs/guesnerie-roger/nagel95.pdf' },
  { name: T('Bosch-Domènech và cộng sự (2002), thí nghiệm trên báo', 'Bosch-Domènech et al. (2002), newspaper experiments', 'Bosch-Domènech 等（2002）报纸实验'), url: 'https://econ-papers.upf.edu/papers/438.pdf' },
  { name: T('Oosterbeek và cộng sự (2004), phân tích gộp tối hậu thư', 'Oosterbeek et al. (2004), ultimatum meta-analysis', 'Oosterbeek 等（2004）最后通牒元分析'), url: 'https://econpapers.repec.org/RePEc:kap:expeco:v:7:y:2004:i:2:p:171-188' },
  { name: T('Tạp chí Công Thương: đấu giá đất Thanh Oai', 'Industry and Trade Magazine: Thanh Oai land auction', '《工商杂志》：青威土地拍卖'), url: 'https://tapchicongthuong.vn/ha-noi--hon-80--so-lo-dat-dau-gia-tai-thanh-oai-bi-bo-coc-126732.htm' },
  { name: T('CafeF: mức đặt trước mới khi đấu giá đất ở', 'CafeF: new deposit rule for residential land', 'CafeF：住宅用地拍卖保证金新规'), url: 'https://cafef.vn/dau-gia-dat-o-chinh-thuc-chot-muc-tien-dat-truoc-len-toi-50-188261120100432896.chn' },
  { name: T('Người Quan Sát: đấu giá băng tần 5G', 'Nguoi Quan Sat: 5G spectrum auction', 'Nguoi Quan Sat：5G 频段拍卖'), url: 'https://nguoiquansat.vn/viettel-vnpt-va-mobifone-dau-gia-thanh-cong-bang-tan-5g-don-vi-nao-chi-ra-nhieu-tien-nhat-147259.html' },
  { name: T('Tạp chí Công Thương: thỏa thuận bị cấm theo Luật Cạnh tranh', 'Industry and Trade Magazine: agreements banned by the Competition Law', '《工商杂志》：竞争法禁止的协议'), url: 'https://tapchicongthuong.vn/cac-thoa-thuan-han-che-canh-tranh-bi-cam-theo-luat-canh-tranh-2018-108275.htm' },
];
