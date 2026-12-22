/**
 * Trilingual FAQ for /quy-mo-etf-trai-phieu/. Live numbers are embedded so the visible FAQ and the
 * FAQPage JSON-LD always say the same thing. Legal facts checked in the press on 22/12/2026:
 *  - Selling fund certificates: 0.1% personal income tax on proceeds; from 01/07/2026 open-end certificates held
 *    2 years or more are exempt, first in first out (Decree 253/2026, reported by VTV and VnExpress).
 *    Not confirmed for listed ETFs, so the page says so.
 *  - Private corporate bonds: from 05/06/2026 individuals must be professional investors with a securities portfolio
 *    averaging at least 2 billion VND over 180 consecutive days (Decree 200/2026, reported by LuatVietnam and LSVN).
 *  - Deposit insurance pays up to 350 million VND per person per bank (see rates/ratesContent.ts).
 */
import { type FundsLang, type Tenor, formatGrowth, formatNum, tenorLabel } from './fundsModel.ts';

export interface FundsFaqInput {
  dateLabel: string;
  fundCount: number;
  stockMedianY1: number | null;
  stockCountY1: number;
  stockPositiveY1: number;
  bondMedianY1: number | null;
  bestBondCode: string;
  bestBondY1: number | null;
  vnindexY1: number | null;
  etfCount: number;
  topEtf: string;
  gov10: number | null;
  govTenor: Tenor;
  deposit12: number;
  corpLo: number | null;
  corpHi: number | null;
}
export interface FundsFaqItem {
  q: string;
  a: string;
}

export function buildFundsFaq(lang: FundsLang, d: FundsFaqInput): FundsFaqItem[] {
  const g = (v: number | null) => formatGrowth(v, lang);
  const p = (v: number | null) => `${formatNum(v, lang, 2)}%`;
  const ready = d.stockMedianY1 !== null && d.bondMedianY1 !== null;
  const ten = tenorLabel(d.govTenor, lang);
  if (lang === 'en') {
    return [
      {
        q: 'How have Vietnamese open-end funds performed over the past year?',
        a: ready
          ? `On ${d.dateLabel}, the median equity fund returned ${g(d.stockMedianY1)} over 12 months (${d.stockPositiveY1} of ${d.stockCountY1} made money) and the median bond fund ${g(d.bondMedianY1)}. The best bond fund was ${d.bestBondCode} at ${g(d.bestBondY1)}.${d.vnindexY1 !== null ? ` The VN-Index moved ${g(d.vnindexY1)} over the same period.` : ''} Past results do not predict future ones.`
          : 'The table on this page lists 1-month to 5-year returns for every open-end fund sold on Fmarket. Past results do not predict future ones.',
      },
      {
        q: 'What is the difference between an open-end fund and an ETF?',
        a: `An open-end fund is bought from and sold back to the fund company at the net asset value (NAV) of the trading day, and a manager usually picks the holdings. An ETF tracks an index and trades on the exchange like a share, so you need a securities account and pay the market price. ETFs charge lower yearly fees, but many of the ${d.etfCount} Vietnamese ETFs trade very little, which makes them hard to sell at a fair price.`,
      },
      {
        q: 'Which Vietnamese ETF is the most liquid?',
        a: `${d.topEtf || 'FUEVFVND'} has the highest average daily turnover among the ETFs on this page. Check the turnover column before buying: below 0.5 billion VND a day, a modest order can move the price.`,
      },
      {
        q: 'What tax do I pay when selling fund certificates?',
        a: 'Personal income tax is 0.1% of the sale value, win or lose, and is withheld at source. From 1 July 2026, open-end fund certificates held for 2 years or more are exempt, counting the earliest purchase first. We have not found confirmation that the exemption covers ETFs listed on the exchange, so the calculator still charges them 0.1%.',
      },
      {
        q: 'Are bond funds as safe as bank deposits?',
        a: `No. A bond fund can lose value when interest rates rise or an issuer pays late, and it has no deposit insurance. A bank deposit is insured up to 350 million VND per person per bank${d.deposit12 > 0 ? ` and averages ${p(d.deposit12)} for 12 months today` : ''}. In exchange, most bond funds let you sell at any time, although some charge a fee for selling early.`,
      },
      {
        q: 'Can individuals buy government bonds in Vietnam?',
        a: `Government bonds are auctioned to banks, insurers and other large institutions, so most individuals reach them through bond funds.${d.gov10 !== null ? ` The ${ten} yield is ${p(d.gov10)} a year now.` : ''} That yield matters to everyone because it is the base for pricing long loans, corporate bonds and shares.`,
      },
      {
        q: 'Who may buy privately placed corporate bonds?',
        a: `Only professional investors. From 5 June 2026, individuals need a securities portfolio averaging at least 2 billion VND over 180 consecutive days, excluding borrowed money.${d.corpLo !== null ? ` Coupons registered this year range from ${p(d.corpLo)} to ${p(d.corpHi)}, and a higher coupon means a higher risk of late payment.` : ''} The State does not guarantee repayment. Bonds offered to the public are open to everyone.`,
      },
      {
        q: 'How much money do I need to start?',
        a: 'Many open-end funds accept from 10,000 to 100,000 VND per order; the minimum is shown when you select a fund. ETFs trade in lots of 100 certificates on the exchange, usually a few million VND.',
      },
    ];
  }
  if (lang === 'zh') {
    return [
      {
        q: '越南开放式基金近一年表现如何？',
        a: ready
          ? `截至 ${d.dateLabel}，股票型基金 12 个月收益中位数为 ${g(d.stockMedianY1)}（${d.stockCountY1} 只中有 ${d.stockPositiveY1} 只盈利），债券型基金中位数为 ${g(d.bondMedianY1)}。表现最好的债券基金是 ${d.bestBondCode}（${g(d.bestBondY1)}）。${d.vnindexY1 !== null ? `同期 VN-Index 涨跌幅为 ${g(d.vnindexY1)}。` : ''}过往业绩不代表未来表现。`
          : '本页表格列出 Fmarket 平台上所有开放式基金 1 个月至 5 年的收益。过往业绩不代表未来表现。',
      },
      {
        q: '开放式基金与 ETF 有何区别？',
        a: `开放式基金直接向基金公司按当日净值 (NAV) 申购和赎回，通常由基金经理选股。ETF 跟踪指数，像股票一样在交易所买卖，需要证券账户并按市价成交。ETF 年费较低，但越南 ${d.etfCount} 只 ETF 中许多成交很少，难以按合理价格卖出。`,
      },
      {
        q: '越南哪只 ETF 流动性最好？',
        a: `在本页列出的 ETF 中，${d.topEtf || 'FUEVFVND'} 的日均成交额最高。购买前请查看成交额一栏：日均低于 5 亿越南盾时，一笔不大的订单就可能影响价格。`,
      },
      {
        q: '卖出基金份额要缴多少税？',
        a: '个人所得税为卖出金额的 0.1%，无论盈亏，由机构代扣。自 2026 年 7 月 1 日起，持有满 2 年的开放式基金份额免税，按先进先出计算。我们尚未找到该免税适用于上市 ETF 的确认，因此计算器仍对 ETF 按 0.1% 计税。',
      },
      {
        q: '债券基金和银行存款一样安全吗？',
        a: `不一样。利率上升或发行人延迟付款时，债券基金可能亏损，且没有存款保险。银行存款每人每家银行最高受保 3.5 亿越南盾${d.deposit12 > 0 ? `，目前 12 个月平均利率为 ${p(d.deposit12)}` : ''}。相应地，多数债券基金可随时赎回，但部分基金对短期赎回收费。`,
      },
      {
        q: '个人可以购买越南政府债券吗？',
        a: `政府债券主要向银行、保险公司等大型机构拍卖，个人通常通过债券基金间接持有。${d.gov10 !== null ? `目前 ${ten} 期收益率为每年 ${p(d.gov10)}。` : ''}该收益率是长期贷款、企业债和股票定价的基准，因此值得关注。`,
      },
      {
        q: '谁可以购买私募企业债？',
        a: `仅限专业投资者。自 2026 年 6 月 5 日起，个人的证券组合须在连续 180 天内平均不低于 20 亿越南盾（不含借款）。${d.corpLo !== null ? `今年登记的票面利率在 ${p(d.corpLo)} 至 ${p(d.corpHi)} 之间，利率越高，延迟兑付的风险越大。` : ''}国家不担保偿付。公开发行的债券则人人可买。`,
      },
      {
        q: '最少需要多少钱？',
        a: '许多开放式基金每笔 1 万至 10 万越南盾起，选择基金后可看到最低金额。ETF 在交易所以 100 份为一手交易，通常需要几百万越南盾。',
      },
    ];
  }
  return [
    {
      q: 'Quỹ mở Việt Nam một năm qua lãi hay lỗ?',
      a: ready
        ? `Tính đến ${d.dateLabel}, quỹ cổ phiếu ở mức trung vị ${g(d.stockMedianY1)} trong 12 tháng (${d.stockPositiveY1} trên ${d.stockCountY1} quỹ có lãi), quỹ trái phiếu ở mức trung vị ${g(d.bondMedianY1)}. Quỹ trái phiếu tốt nhất là ${d.bestBondCode} với ${g(d.bestBondY1)}.${d.vnindexY1 !== null ? ` Cùng thời gian, VN-Index thay đổi ${g(d.vnindexY1)}.` : ''} Kết quả quá khứ không bảo đảm cho tương lai.`
        : 'Bảng trên trang này liệt kê mức tăng giảm từ 1 tháng đến 5 năm của mọi quỹ mở đang bán trên Fmarket. Kết quả quá khứ không bảo đảm cho tương lai.',
    },
    {
      q: 'Quỹ mở khác ETF ở điểm nào?',
      a: `Quỹ mở được mua và bán lại trực tiếp với công ty quản lý quỹ theo giá trị tài sản ròng (NAV) của ngày giao dịch, thường có người quản lý chọn danh mục. ETF bám theo một chỉ số và giao dịch trên sàn như cổ phiếu, nên cần tài khoản chứng khoán và mua theo giá thị trường. ETF có phí năm thấp hơn, nhưng nhiều quỹ trong ${d.etfCount} ETF Việt Nam giao dịch rất ít nên khó bán đúng giá.`,
    },
    {
      q: 'ETF nào ở Việt Nam dễ mua bán nhất?',
      a: `${d.topEtf || 'FUEVFVND'} có giá trị giao dịch bình quân mỗi ngày cao nhất trong các ETF trên trang này. Nên xem cột thanh khoản trước khi mua: dưới 500 triệu đồng mỗi ngày thì một lệnh không lớn cũng có thể làm lệch giá.`,
    },
    {
      q: 'Bán chứng chỉ quỹ phải nộp thuế bao nhiêu?',
      a: 'Thuế thu nhập cá nhân là 0,1% trên số tiền bán, dù lãi hay lỗ, được khấu trừ tại nguồn. Từ 01/07/2026, chứng chỉ quỹ mở nắm giữ từ 2 năm trở lên được miễn thuế này, tính theo nguyên tắc mua trước bán trước. Chúng tôi chưa tìm được xác nhận việc miễn thuế áp dụng cho ETF niêm yết trên sàn, nên máy tính vẫn trừ 0,1% với ETF.',
    },
    {
      q: 'Quỹ trái phiếu có an toàn như gửi ngân hàng không?',
      a: `Không. Quỹ trái phiếu có thể giảm giá khi lãi suất tăng hoặc khi doanh nghiệp phát hành chậm trả, và không có bảo hiểm tiền gửi. Tiền gửi ngân hàng được bảo hiểm tối đa 350 triệu đồng mỗi người mỗi ngân hàng${d.deposit12 > 0 ? `, lãi suất 12 tháng bình quân hiện là ${p(d.deposit12)}` : ''}. Đổi lại, phần lớn quỹ trái phiếu cho bán bất cứ lúc nào, dù một số quỹ thu phí nếu bán sớm.`,
    },
    {
      q: 'Cá nhân có mua được trái phiếu Chính phủ không?',
      a: `Trái phiếu Chính phủ được đấu thầu cho ngân hàng, công ty bảo hiểm và các tổ chức lớn, nên cá nhân thường tiếp cận qua quỹ trái phiếu.${d.gov10 !== null ? ` Lợi suất kỳ hạn ${ten} hiện là ${p(d.gov10)} một năm.` : ''} Con số này đáng theo dõi vì là nền để định giá khoản vay dài hạn, trái phiếu doanh nghiệp và cổ phiếu.`,
    },
    {
      q: 'Ai được mua trái phiếu doanh nghiệp riêng lẻ?',
      a: `Chỉ nhà đầu tư chuyên nghiệp. Từ 05/06/2026, cá nhân phải có danh mục chứng khoán bình quân từ 2 tỷ đồng trong 180 ngày liên tục, không tính tiền vay.${d.corpLo !== null ? ` Lãi suất đăng ký năm nay từ ${p(d.corpLo)} đến ${p(d.corpHi)}, lãi càng cao thì rủi ro chậm trả càng lớn.` : ''} Nhà nước không bảo đảm việc trả nợ. Trái phiếu chào bán ra công chúng thì ai cũng mua được.`,
    },
    {
      q: 'Cần bao nhiêu tiền để bắt đầu?',
      a: 'Nhiều quỹ mở nhận từ 10.000 đến 100.000 đồng mỗi lệnh; mức tối thiểu hiện ra khi bạn chọn từng quỹ. ETF giao dịch theo lô 100 chứng chỉ trên sàn, thường cần vài triệu đồng.',
    },
  ];
}
