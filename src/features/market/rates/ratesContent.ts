/**
 * Trilingual FAQ for /lai-suat-ngan-hang/. Answers embed live numbers so the visible FAQ and
 * the FAQPage JSON-LD always say the same thing. Legal facts checked on 18/12/2026:
 *  - SBV ceilings: 0.5%/yr for demand and < 1 month, 4.75%/yr for 1 to < 6 months; refinancing 4.5%, rediscount 3.0% (1123/QĐ-NHNN).
 *  - Deposit insurance payout limit 350 million VND per person per bank from 13/07/2026.
 *  - Interest on deposits at credit institutions is exempt from personal income tax (Law 109/2025/QH15).
 *  - Early withdrawal earns the lowest demand-deposit rate (Circular 48/2018/TT-NHNN, amended by 04/2022/TT-NHNN).
 */
import {
  type RatesLang,
  CAP_SHORT_TERM,
  DEFAULT_LOAN_MARGIN,
  depositInterest,
  formatRatePct,
  formatVnd,
} from './ratesModel.ts';

export interface RatesFaqInput {
  updatedLabel: string;
  bankCount: number;
  best12Bank: string;
  best12Rate: number;
  best12OnlineBank: string;
  best12OnlineRate: number;
  avg12: number;
  big4Avg12: number;
  best6Bank: string;
  best6Rate: number;
  avgOnlineBonus12: number;
  capCount: number;
  interbankOn: number;
  interbankDate: string;
  refinancing: number;
  cpi: number;
}

export interface RatesFaqItem {
  q: string;
  a: string;
}

export function buildRatesFaq(lang: RatesLang, d: RatesFaqInput): RatesFaqItem[] {
  const p = (v: number) => formatRatePct(v, lang);
  const best = p(d.best12Rate);
  const bestOn = p(d.best12OnlineRate);
  const big4 = p(d.big4Avg12);
  const avg = p(d.avg12);
  const best6 = p(d.best6Rate);
  const cap = p(CAP_SHORT_TERM);
  const loanLo = p(d.big4Avg12 + DEFAULT_LOAN_MARGIN);
  const loanHi = p(d.avg12 + DEFAULT_LOAN_MARGIN);
  const ex = (r: number) => formatVnd(depositInterest(100_000_000, r, 12), lang);
  const bonus = d.avgOnlineBonus12 > 0 ? d.avgOnlineBonus12.toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US', { maximumFractionDigits: 2 }) : '';
  const ib = d.interbankOn > 0 ? p(d.interbankOn) : '';
  const hasBest = d.best12Rate > 0 && d.best12Bank;

  if (lang === 'en') {
    return [
      {
        q: 'Which bank pays the highest savings rate today?',
        a: hasBest
          ? `As of ${d.updatedLabel}, among the ${d.bankCount} Vietnamese banks tracked here, ${d.best12Bank} pays the most for a 12-month deposit at the counter (${best}/yr)${d.best12OnlineRate > 0 ? `, and ${d.best12OnlineBank} the most online (${bestOn}/yr)` : ''}. For 6 months the leader is ${d.best6Bank} at ${best6}. The market average for 12 months is ${avg}.`
          : 'The comparison table is loading. It lists counter and online rates for more than 30 Vietnamese banks from 1 to 36 months.',
      },
      {
        q: 'What are the 12-month rates at Vietcombank, BIDV, VietinBank and Agribank?',
        a: `The four state-owned banks (Big4) average ${big4}/yr for 12 months, below the market average of ${avg}. They pay less because they have the largest deposit base and are seen as the safest; private joint-stock banks pay more to attract money.`,
      },
      {
        q: 'Is saving online better than at the counter?',
        a: `Usually yes. Many banks add a bonus for deposits opened in their app or internet banking${bonus ? `; for 12 months the online table pays about ${bonus} percentage points more on average today` : ''}. An online deposit has the same legal protection and deposit insurance as one opened at a branch.`,
      },
      {
        q: `Why do so many banks pay exactly ${cap} for 1 to 5 months?`,
        a: `The State Bank of Vietnam caps VND deposit rates at ${cap}/yr for terms from 1 to under 6 months and at 0.5%/yr for demand deposits and terms under 1 month.${d.capCount > 0 ? ` Today ${d.capCount} banks already pay the ceiling for 3 months.` : ''} From 6 months up, banks set rates freely, which is where the real competition is.`,
      },
      {
        q: 'How much interest will 100 million VND earn in 12 months?',
        a: `Interest on a term deposit is simple interest paid at maturity: amount × rate × months / 12. At the best 12-month counter rate (${best}) you would earn about ${ex(d.best12Rate)}; at the Big4 average (${big4}) about ${ex(d.big4Avg12)}. Use the calculator on this page to compare every bank for your amount and term.`,
      },
      {
        q: 'Do I lose interest if I withdraw before maturity?',
        a: 'Mostly yes. Under SBV Circular 48/2018 (amended by Circular 04/2022), money withdrawn early earns at most the lowest demand-deposit rate (around 0.1–0.5%/yr) for the days it was held, unless your contract says otherwise. Some banks allow partial withdrawal, so check before you sign.',
      },
      {
        q: 'Are savings insured, and is the interest taxed?',
        a: 'From 13 July 2026 Deposit Insurance of Vietnam pays up to 350 million VND per person per bank if a bank fails, covering principal and interest. Interest on deposits at credit institutions is exempt from personal income tax under the Personal Income Tax Law 109/2025/QH15.',
      },
      {
        q: 'What are the policy rate and the interbank rate?',
        a: `The SBV refinancing rate (${p(d.refinancing)}) is what the central bank charges commercial banks and anchors the whole rate structure. The interbank rate is what banks charge each other${ib ? `; on ${d.interbankDate} the overnight rate averaged ${ib}` : ''}. When interbank rates stay high, banks usually raise deposit rates a few weeks later.`,
      },
      {
        q: 'How do deposit rates affect my mortgage?',
        a: `After the promotional period, most floating mortgage rates are reset to the bank's 12-month deposit rate plus a margin of about 3–4 points. With a ${DEFAULT_LOAN_MARGIN}-point margin today's deposit rates imply roughly ${loanLo} (Big4) to ${loanHi} (market average). The loan simulator below shows the monthly payment and stress tests.`,
      },
      {
        q: 'Is the real interest rate positive?',
        a: `With inflation of about ${d.cpi.toFixed(1)}%, a 12-month deposit at ${avg} gives a real yield of roughly ${(((1 + d.avg12 / 100) / (1 + d.cpi / 100) - 1) * 100).toFixed(2)}%/yr. A positive real rate means savings keep their purchasing power.`,
      },
    ];
  }

  if (lang === 'zh') {
    return [
      {
        q: '今天哪家银行存款利率最高？',
        a: hasBest
          ? `截至 ${d.updatedLabel}，在本页追踪的 ${d.bankCount} 家越南银行中，柜台 12 个月定期存款利率最高的是 ${d.best12Bank}（年利率 ${best}）${d.best12OnlineRate > 0 ? `，线上最高的是 ${d.best12OnlineBank}（${bestOn}）` : ''}。6 个月期限最高为 ${d.best6Bank}（${best6}）。12 个月市场平均为 ${avg}。`
          : '比较表正在加载，涵盖 30 多家越南银行 1 至 36 个月的柜台与线上利率。',
      },
      {
        q: 'Vietcombank、BIDV、VietinBank、Agribank 的 12 个月利率是多少？',
        a: `四大国有银行（Big4）12 个月平均年利率为 ${big4}，低于市场平均 ${avg}。国有银行存款基础最大、被视为最安全，因此利率较低；股份制商业银行则以更高利率吸引存款。`,
      },
      {
        q: '线上存款比柜台存款更划算吗？',
        a: `通常是的。许多银行对通过手机银行开立的存款给予加息${bonus ? `；今天 12 个月线上利率平均高出约 ${bonus} 个百分点` : ''}。线上存款与柜台存款享有相同的法律保障和存款保险。`,
      },
      {
        q: `为什么 1 至 5 个月期限很多银行都是 ${cap}？`,
        a: `越南国家银行规定：1 个月至 6 个月以下的越南盾存款年利率上限为 ${cap}，活期及 1 个月以下为 0.5%。${d.capCount > 0 ? `目前已有 ${d.capCount} 家银行的 3 个月利率达到上限。` : ''}6 个月及以上由银行自主定价，竞争主要集中在这些期限。`,
      },
      {
        q: '存 1 亿越南盾 12 个月能拿多少利息？',
        a: `定期存款按单利到期付息：本金 × 年利率 × 月数 / 12。按最高柜台 12 个月利率（${best}）约可得 ${ex(d.best12Rate)}；按 Big4 平均（${big4}）约 ${ex(d.big4Avg12)}。可用本页计算器比较所有银行。`,
      },
      {
        q: '提前支取会损失利息吗？',
        a: '大多数情况下会。根据国家银行第 48/2018 号通知（经第 04/2022 号修订），提前支取的部分最多只能按银行最低活期利率（约 0.1%–0.5%）计息，除非合同另有约定。部分银行允许部分提前支取，签约前请确认。',
      },
      {
        q: '存款有保险吗？利息要交税吗？',
        a: '自 2026 年 7 月 13 日起，越南存款保险对每人在每家银行的赔付上限为 3.5 亿越南盾（含本息）。根据第 109/2025/QH15 号个人所得税法，银行存款利息免征个人所得税。',
      },
      {
        q: '什么是政策利率和银行间利率？',
        a: `国家银行再贷款利率（${p(d.refinancing)}）是央行向商业银行放款的利率，是整个利率体系的锚。银行间利率是银行之间互相拆借的利率${ib ? `；${d.interbankDate} 隔夜利率平均为 ${ib}` : ''}。银行间利率持续走高时，存款利率通常会在几周后上调。`,
      },
      {
        q: '存款利率如何影响房贷？',
        a: `优惠期结束后，大多数浮动房贷利率按银行 12 个月存款利率加 3–4 个百分点重新定价。按 ${DEFAULT_LOAN_MARGIN} 个百分点计算，当前约为 ${loanLo}（Big4）至 ${loanHi}（市场平均）。下方贷款模拟器可计算月供并进行压力测试。`,
      },
      {
        q: '实际利率是正的吗？',
        a: `以约 ${d.cpi.toFixed(1)}% 的通胀率计算，12 个月平均利率 ${avg} 对应的实际年收益约为 ${(((1 + d.avg12 / 100) / (1 + d.cpi / 100) - 1) * 100).toFixed(2)}%。实际利率为正意味着储蓄能保持购买力。`,
      },
    ];
  }

  return [
    {
      q: 'Lãi suất ngân hàng nào cao nhất hôm nay?',
      a: hasBest
        ? `Cập nhật ${d.updatedLabel}: trong ${d.bankCount} ngân hàng theo dõi tại đây, ${d.best12Bank} trả lãi tiết kiệm 12 tháng tại quầy cao nhất (${best}/năm)${d.best12OnlineRate > 0 ? `, gửi online cao nhất là ${d.best12OnlineBank} (${bestOn}/năm)` : ''}. Kỳ hạn 6 tháng dẫn đầu là ${d.best6Bank} với ${best6}. Lãi suất 12 tháng bình quân thị trường là ${avg}.`
        : 'Bảng so sánh đang tải. Trang liệt kê lãi suất tại quầy và online của hơn 30 ngân hàng từ 1 đến 36 tháng.',
    },
    {
      q: 'Lãi suất 12 tháng của Vietcombank, BIDV, VietinBank, Agribank là bao nhiêu?',
      a: `Bốn ngân hàng quốc doanh (Big4) trả bình quân ${big4}/năm cho kỳ hạn 12 tháng, thấp hơn mức bình quân thị trường ${avg}. Big4 có lượng tiền gửi lớn nhất và được xem là an toàn nhất nên trả lãi thấp hơn; các ngân hàng thương mại cổ phần trả cao hơn để hút vốn.`,
    },
    {
      q: 'Gửi tiết kiệm online có lãi cao hơn tại quầy không?',
      a: `Thường là có. Nhiều ngân hàng cộng thêm lãi khi mở sổ trên ứng dụng hoặc internet banking${bonus ? `; hôm nay bảng online kỳ hạn 12 tháng cao hơn tại quầy khoảng ${bonus} điểm phần trăm (bình quân)` : ''}. Tiền gửi online được pháp luật bảo vệ và được bảo hiểm tiền gửi như gửi tại quầy.`,
    },
    {
      q: `Vì sao kỳ hạn 1 đến 5 tháng nhiều ngân hàng cùng trả ${cap}?`,
      a: `Ngân hàng Nhà nước quy định trần lãi suất tiền gửi bằng đồng Việt Nam là ${cap}/năm cho kỳ hạn từ 1 đến dưới 6 tháng và 0,5%/năm cho tiền gửi không kỳ hạn, kỳ hạn dưới 1 tháng.${d.capCount > 0 ? ` Hôm nay đã có ${d.capCount} ngân hàng trả đúng mức trần cho kỳ hạn 3 tháng.` : ''} Từ 6 tháng trở lên ngân hàng tự định lãi suất, nên cạnh tranh tập trung ở các kỳ hạn này.`,
    },
    {
      q: 'Gửi 100 triệu kỳ hạn 12 tháng được bao nhiêu tiền lãi?',
      a: `Tiền gửi có kỳ hạn tính lãi đơn, trả cuối kỳ: số tiền × lãi suất × số tháng / 12. Với mức tại quầy cao nhất (${best}) bạn nhận khoảng ${ex(d.best12Rate)}; theo bình quân Big4 (${big4}) khoảng ${ex(d.big4Avg12)}. Dùng máy tính trên trang để so sánh mọi ngân hàng theo đúng số tiền và kỳ hạn của bạn.`,
    },
    {
      q: 'Rút tiết kiệm trước hạn có mất lãi không?',
      a: 'Phần lớn trường hợp là có. Theo Thông tư 48/2018/TT-NHNN (sửa đổi bởi Thông tư 04/2022/TT-NHNN), khoản rút trước hạn chỉ được hưởng tối đa lãi suất không kỳ hạn thấp nhất của ngân hàng (khoảng 0,1–0,5%/năm) cho số ngày đã gửi, trừ khi hợp đồng có thỏa thuận khác. Một số ngân hàng cho rút một phần, nên hỏi kỹ trước khi mở sổ.',
    },
    {
      q: 'Tiền gửi có được bảo hiểm và lãi tiết kiệm có phải đóng thuế không?',
      a: 'Từ ngày 13/7/2026, Bảo hiểm tiền gửi Việt Nam chi trả tối đa 350 triệu đồng cho mỗi người tại mỗi ngân hàng (gồm cả gốc và lãi) nếu ngân hàng mất khả năng chi trả. Lãi tiền gửi tại tổ chức tín dụng được miễn thuế thu nhập cá nhân theo Luật Thuế thu nhập cá nhân số 109/2025/QH15.',
    },
    {
      q: 'Lãi suất điều hành và lãi suất liên ngân hàng là gì?',
      a: `Lãi suất tái cấp vốn của Ngân hàng Nhà nước (${p(d.refinancing)}) là mức NHNN cho các ngân hàng vay, đóng vai trò mỏ neo cho toàn bộ mặt bằng lãi suất. Lãi suất liên ngân hàng là mức các ngân hàng cho nhau vay${ib ? `; ngày ${d.interbankDate} lãi suất qua đêm bình quân là ${ib}` : ''}. Khi lãi suất liên ngân hàng neo cao một thời gian, lãi suất huy động thường tăng theo sau vài tuần.`,
    },
    {
      q: 'Lãi suất tiết kiệm ảnh hưởng thế nào tới lãi vay mua nhà?',
      a: `Hết thời gian ưu đãi, đa số khoản vay mua nhà thả nổi được tính lại bằng lãi suất tiết kiệm 12 tháng của chính ngân hàng cộng biên độ khoảng 3–4 điểm phần trăm. Với biên độ ${DEFAULT_LOAN_MARGIN} điểm, mặt bằng hiện tại tương ứng khoảng ${loanLo} (Big4) đến ${loanHi} (bình quân thị trường). Bộ mô phỏng vay bên dưới tính số tiền trả hằng tháng và kiểm tra sức chịu đựng khi lãi tăng.`,
    },
    {
      q: 'Lãi suất thực đang dương hay âm?',
      a: `Với lạm phát khoảng ${d.cpi.toFixed(1)}%, gửi 12 tháng ở mức bình quân ${avg} cho lãi suất thực khoảng ${(((1 + d.avg12 / 100) / (1 + d.cpi / 100) - 1) * 100).toFixed(2).replace('.', ',')}%/năm. Lãi suất thực dương nghĩa là tiền gửi giữ được sức mua.`,
    },
  ];
}
