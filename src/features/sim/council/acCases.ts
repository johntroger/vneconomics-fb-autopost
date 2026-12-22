/** 6 hồ sơ bản thảo hư cấu cho Đấu trường phản biện. Số liệu trong hồ sơ được tests/academic_council.test.mjs kiểm lại bằng acModels. */
import type { Tri } from './acContent.ts';

export type Screening = 'send' | 'desk';
export type Recommendation = 'accept' | 'minor' | 'major' | 'reject';

export interface CaseLine {
  t: Tri;
  /** Có giá trị khi câu này chứa lỗi: giải thích lỗi. */
  flaw?: Tri;
}
export interface ArenaCase {
  id: string;
  title: Tri;
  venue: Tri;
  lines: CaseLine[];
  screening: Screening;
  screeningWhy: Tri;
  rec: Recommendation;
  recWhy: Tri;
  reply: { comment: Tri; options: { t: Tri; pts: 0 | 8 | 20 }[]; why: Tri };
}

const T = (vi: string, en: string, zh: string): Tri => ({ vi, en, zh });

export const ARENA_CASES: ArenaCase[] = [
  {
    id: 'trust',
    title: T('Niềm tin vào chatbot AI quyết định việc dùng ngân hàng số', 'Trust in AI chatbots determines digital banking use', '对 AI 聊天机器人的信任决定数字银行使用'),
    venue: T('Gửi tạp chí Scopus Q2 về hành vi tiêu dùng', 'Submitted to a Scopus Q2 consumer behaviour journal', '投稿至 Scopus Q2 消费者行为期刊'),
    lines: [
      { t: T('Khảo sát 412 khách hàng của ba ngân hàng, thu một đợt trong tháng 3/2026.', 'We surveyed 412 customers of three banks in one wave in March 2026.', '2026 年 3 月对三家银行的 412 名客户进行了一次性调查。') },
      { t: T('Các thang đo có CR từ 0,84 đến 0,91 và AVE từ 0,57 đến 0,68.', 'Scales have CR of 0.84 to 0.91 and AVE of 0.57 to 0.68.', '各量表 CR 为 0.84 至 0.91，AVE 为 0.57 至 0.68。') },
      { t: T('HTMT giữa niềm tin và ý định sử dụng là 0,93, do đó giá trị phân biệt được bảo đảm.', 'HTMT between trust and intention is 0.93, so discriminant validity is established.', '信任与使用意向之间的 HTMT 为 0.93，因此区分效度成立。'), flaw: T('0,93 vượt cả ngưỡng 0,85 lẫn 0,90. Hai thang đo có thể đang đo cùng một thứ, nên hệ số giữa chúng ít ý nghĩa.', '0.93 exceeds both the 0.85 and 0.90 thresholds. The two scales may measure the same thing, so the path between them means little.', '0.93 同时超过 0.85 与 0.90 阈值。两个量表可能测的是同一事物，其间路径意义不大。') },
      { t: T('Niềm tin và ý định đều do một người tự khai trong cùng bảng hỏi; Harman một nhân tố đạt 31% nên không có sai lệch phương pháp chung.', 'Trust and intention were self-reported by the same person in one questionnaire; Harman’s single factor is 31%, so there is no common method bias.', '信任与意向由同一人在同一问卷中自报；Harman 单因子为 31%，因此不存在共同方法偏差。'), flaw: T('Harman dưới 50% không chứng minh được là không có sai lệch. Cần tách nguồn, tách thời điểm hoặc dùng biến đánh dấu.', 'Harman below 50% does not prove absence of bias. Use separate sources, separate times or a marker variable.', 'Harman 低于 50% 并不能证明没有偏差。应分离来源、分离时间或使用标记变量。') },
      { t: T('Ước lượng PLS-SEM với bootstrap 5.000 lần; β = 0,42, t = 8,10, p < 0,001.', 'PLS-SEM with 5,000 bootstrap resamples gives β = 0.42, t = 8.10, p < .001.', 'PLS-SEM，自助抽样 5,000 次；β = 0.42，t = 8.10，p < 0.001。') },
      { t: T('Kết quả chứng minh niềm tin gây ra việc sử dụng; ngân hàng tăng niềm tin thì giao dịch chắc chắn tăng.', 'The results prove that trust causes use; if banks raise trust, transactions will certainly grow.', '结果证明信任导致使用；银行提高信任，交易必然增长。'), flaw: T('Dữ liệu cắt ngang không cho kết luận nhân quả. Người dùng nhiều cũng có thể tin hơn vì đã quen.', 'Cross-sectional data cannot support a causal claim. Heavy users may simply trust more because they are familiar.', '横截面数据不能支持因果结论。常用者也可能因熟悉而更信任。') },
      { t: T('Hạn chế: mẫu chỉ gồm khách hàng đô thị của ba ngân hàng.', 'Limitation: the sample covers only urban customers of three banks.', '局限：样本仅涵盖三家银行的城市客户。') },
    ],
    screening: 'send',
    screeningWhy: T('Đề tài hợp phạm vi, dữ liệu có thật và lỗi có thể thảo luận với tác giả.', 'The topic fits, the data exist and the problems can be discussed with the authors.', '选题符合范围，数据真实，问题可与作者讨论。'),
    rec: 'major',
    recWhy: T('Lỗi nặng nhưng sửa được: phân tích lại thang đo, xử lý sai lệch phương pháp và viết lại kết luận.', 'Serious but fixable: rework the scales, address method bias and rewrite the claims.', '问题严重但可修正：重新分析量表、处理方法偏差并改写结论。'),
    reply: {
      comment: T('Phản biện: "HTMT 0,93 cho thấy niềm tin và ý định không phân biệt được."', 'Reviewer: “HTMT of 0.93 shows trust and intention are not distinct.”', '审稿人："HTMT 为 0.93，表明信任与意向无法区分。"'),
      options: [
        { t: T('Fornell–Larcker của chúng tôi đạt nên giá trị phân biệt vẫn ổn. Chúng tôi giữ nguyên bài.', 'Our Fornell–Larcker test passes, so validity is fine. We keep the paper as is.', '我们的 Fornell–Larcker 检验通过，因此效度没有问题。我们保持原稿。'), pts: 0 },
        { t: T('Chúng tôi đã rà nội dung mục hỏi, bỏ hai mục trùng ý, báo cáo HTMT mới kèm khoảng tin cậy và cả kết quả cũ ở Phụ lục.', 'We reviewed item content, dropped two overlapping items, and report the new HTMT with its interval alongside the original results in the Appendix.', '我们审查了题项内容，删除两个重叠题项，报告新的 HTMT 及置信区间，并在附录中保留原结果。'), pts: 20 },
        { t: T('Chúng tôi thêm một câu vào phần hạn chế về HTMT cao.', 'We added a sentence on the high HTMT to the limitations.', '我们在局限部分增加了一句关于 HTMT 偏高的说明。'), pts: 8 },
      ],
      why: T('Trả lời tốt chỉ ra đã làm gì, ở đâu, và để người đọc so sánh trước sau.', 'A good reply says what was done, where, and lets readers compare before and after.', '好的回复会说明做了什么、在哪里，并让读者比较前后结果。'),
    },
  },
  {
    id: 'phack',
    title: T('Trò chơi hóa giúp sinh viên nhớ bài lâu hơn', 'Gamification helps students remember longer', '游戏化帮助学生记忆更久'),
    venue: T('Gửi tạp chí Scopus Q1 về giáo dục', 'Submitted to a Scopus Q1 education journal', '投稿至 Scopus Q1 教育期刊'),
    lines: [
      { t: T('Sinh viên được phân ngẫu nhiên vào nhóm trò chơi hóa hoặc nhóm đối chứng.', 'Students were randomly assigned to a gamified or a control group.', '学生被随机分配到游戏化组或对照组。') },
      { t: T('Mỗi nhóm có 24 người vì đó là sĩ số lớp; bài không tính lực thống kê.', 'Each group had 24 people because that was the class size; no power analysis was done.', '每组 24 人，因为班级人数如此；未做功效分析。'), flaw: T('Với hiệu ứng trung bình (d = 0,5), 24 người mỗi nhóm chỉ có lực khoảng 40%. Kết quả có ý nghĩa dễ bị thổi phồng.', 'For a medium effect (d = 0.5), 24 per group gives only about 40% power. A significant result is likely inflated.', '对于中等效应（d = 0.5），每组 24 人的功效仅约 40%。显著结果很可能被夸大。') },
      { t: T('Nhóm đối chứng đọc tài liệu có cùng nội dung và độ dài.', 'The control group read material with the same content and length.', '对照组阅读内容与长度相同的材料。') },
      { t: T('Chúng tôi đo 6 biến kết quả và trình bày biến có ý nghĩa: điểm nhớ sau 2 tuần.', 'We measured six outcomes and present the significant one: recall after two weeks.', '我们测量了 6 个结果变量，并展示显著的那个：两周后的回忆成绩。'), flaw: T('Đo 6 biến mà chỉ báo cáo biến có ý nghĩa là báo cáo chọn lọc. Với 6 phép thử độc lập, xác suất có ít nhất một kết quả dương tính giả là khoảng 26%.', 'Reporting only the significant one of six outcomes is selective reporting. With six independent tests, the chance of at least one false positive is about 26%.', '测量 6 个变量却只报告显著的，属于选择性报告。6 次独立检验至少出现一次假阳性的概率约为 26%。') },
      { t: T('Sau khi xem dữ liệu, 5 người "thiếu chú ý" bị loại.', 'After looking at the data, five “inattentive” people were removed.', '查看数据后，剔除了 5 名"注意力不集中"者。'), flaw: T('Tiêu chí loại đặt ra sau khi xem dữ liệu có thể tạo ra ý nghĩa thống kê. Phải đặt trước và báo cáo cả kết quả với đủ mẫu.', 'An exclusion rule set after seeing data can manufacture significance. Set it in advance and also report the full sample.', '看过数据后才定的剔除标准可能制造显著性。应事先设定，并同时报告全样本结果。') },
      { t: T('Khác biệt có ý nghĩa: t(41) = 2,11, p = 0,041.', 'The difference is significant: t(41) = 2.11, p = .041.', '差异显著：t(41) = 2.11，p = 0.041。') },
      { t: T('Dữ liệu và mã phân tích được công khai trên OSF.', 'Data and analysis code are public on OSF.', '数据与分析代码已在 OSF 公开。') },
    ],
    screening: 'send',
    screeningWhy: T('Có phân ngẫu nhiên và dữ liệu mở, đáng để phản biện chuyên môn đánh giá.', 'Random assignment and open data make it worth expert review.', '有随机分配与开放数据，值得专家评审。'),
    rec: 'reject',
    recWhy: T('Bằng chứng duy nhất dựa trên ba lựa chọn làm tăng dương tính giả. Khuyên tác giả lặp lại với mẫu lớn và đăng ký trước rồi nộp lại.', 'The only evidence rests on three choices that raise false positives. Advise a larger preregistered replication and resubmission.', '唯一证据依赖于三个会增加假阳性的选择。建议作者以更大样本并预注册后重做再投。'),
    reply: {
      comment: T('Phản biện: "Tác giả đo 6 biến nhưng chỉ báo cáo một."', 'Reviewer: “Six outcomes were measured but only one is reported.”', '审稿人："测量了 6 个变量，但只报告了一个。"'),
      options: [
        { t: T('Bảng 3 mới báo cáo cả 6 biến với p đã hiệu chỉnh Holm; sau hiệu chỉnh không còn biến nào có ý nghĩa và chúng tôi đã sửa kết luận.', 'New Table 3 reports all six with Holm-adjusted p values; none remains significant and we revised our conclusion.', '新的表 3 报告全部 6 个变量及 Holm 校正后的 p 值；校正后均不显著，我们已修改结论。'), pts: 20 },
        { t: T('Năm biến còn lại không có ý nghĩa nên không cần đưa vào.', 'The other five were not significant, so there was no need to include them.', '其余五个变量不显著，因此无需列出。'), pts: 0 },
        { t: T('Chúng tôi đã ghi trong bài là có đo thêm 5 biến khác.', 'We now mention in the text that five other outcomes were measured.', '我们已在文中说明另外测量了 5 个变量。'), pts: 8 },
      ],
      why: T('Minh bạch cả khi kết quả yếu đi. Đó là điều làm phản biện tin tưởng.', 'Be transparent even when the result weakens. That is what earns trust.', '即使结果变弱也要透明，这才能赢得信任。'),
    },
  },
  {
    id: 'numbers',
    title: T('Âm nhạc nền làm tăng sự hài lòng tại quán cà phê', 'Background music raises café satisfaction', '背景音乐提升咖啡馆满意度'),
    venue: T('Gửi hội thảo quốc tế về marketing dịch vụ', 'Submitted to an international services marketing conference', '投稿至服务营销国际会议'),
    lines: [
      { t: T('Hai nhóm, mỗi nhóm 15 khách, trả lời một câu hỏi hài lòng, thang nguyên từ 1 đến 5.', 'Two groups of 15 customers each answered one satisfaction question on a whole-number 1 to 5 scale.', '两组各 15 名顾客，回答一道满意度题（1 至 5 的整数量表）。') },
      { t: T('Nhóm có nhạc: trung bình 4,13.', 'Music group: mean 4.13.', '有音乐组：均值 4.13。') },
      { t: T('Nhóm không nhạc: trung bình 3,42.', 'No-music group: mean 3.42.', '无音乐组：均值 3.42。'), flaw: T('Kiểm định GRIM: với 15 câu trả lời nguyên, trung bình chỉ có thể là 3,40 hoặc 3,47. Giá trị 3,42 không thể có.', 'GRIM test: 15 whole-number answers can only average 3.40 or 3.47. A mean of 3.42 is impossible.', 'GRIM 检验：15 个整数回答的均值只能是 3.40 或 3.47，不可能是 3.42。') },
      { t: T('Độ lệch chuẩn của nhóm không nhạc là 2,60.', 'The no-music group’s standard deviation is 2.60.', '无音乐组的标准差为 2.60。'), flaw: T('Trên thang 1 đến 5 với 15 người, độ lệch chuẩn tối đa chỉ khoảng 2,07.', 'On a 1 to 5 scale with 15 people, the largest possible standard deviation is about 2.07.', '在 1 至 5 量表、15 人的情况下，标准差最大约为 2.07。') },
      { t: T('Khác biệt có ý nghĩa cao: t(28) = 2,20, p = 0,004.', 'The difference is highly significant: t(28) = 2.20, p = .004.', '差异高度显著：t(28) = 2.20，p = 0.004。'), flaw: T('Tính lại từ t và bậc tự do được p = 0,036, không phải 0,004.', 'Recomputing from t and the degrees of freedom gives p = .036, not .004.', '根据 t 值与自由度重新计算，p = 0.036，而非 0.004。') },
      { t: T('Hai nhóm được khảo sát cùng khung giờ trong hai tuần liên tiếp.', 'Both groups were surveyed at the same hours in two consecutive weeks.', '两组在连续两周的相同时段接受调查。') },
    ],
    screening: 'send',
    screeningWhy: T('Lỗi nằm trong số liệu, cần phản biện tính lại mới thấy.', 'The problems are inside the numbers and only show when a reviewer recomputes them.', '问题隐藏在数字中，需审稿人重新计算才能发现。'),
    rec: 'reject',
    recWhy: T('Ba con số không thể đúng nên không thể tin kết quả. Báo ban biên tập đề nghị dữ liệu gốc; chưa vội kết luận là gian lận vì có thể do nhập sai.', 'Three numbers cannot be right, so the result cannot be trusted. Ask the editors to request raw data; do not assume fraud, since typing errors are possible.', '三个数字不可能正确，结果不可信。请编辑部索取原始数据；不要急于认定造假，也可能是录入错误。'),
    reply: {
      comment: T('Phản biện: "Trung bình 3,42 với n = 15 là không thể."', 'Reviewer: “A mean of 3.42 with n = 15 is impossible.”', '审稿人："n = 15 时均值不可能为 3.42。"'),
      options: [
        { t: T('Đây là lỗi làm tròn nhỏ, không ảnh hưởng kết luận.', 'This is a minor rounding issue that does not affect the conclusion.', '这只是微小的舍入问题，不影响结论。'), pts: 0 },
        { t: T('Chúng tôi đã sửa thành 3,40.', 'We changed it to 3.40.', '我们已改为 3.40。'), pts: 8 },
        { t: T('Chúng tôi đối chiếu phiếu gốc, thấy thiếu một phiếu nên n = 14, đã tính lại toàn bộ Bảng 2 và gửi kèm dữ liệu ẩn danh cùng mã tính.', 'We checked the original forms, found one missing so n = 14, recomputed all of Table 2, and attach anonymised data and code.', '我们核对原始问卷，发现缺一份，故 n = 14，已重新计算整个表 2，并附上匿名数据与代码。'), pts: 20 },
      ],
      why: T('Khi con số bị nghi ngờ, chỉ dữ liệu gốc và cách tính mới khôi phục được niềm tin.', 'When numbers are doubted, only raw data and calculations restore trust.', '当数字受到质疑时，只有原始数据与计算过程才能恢复信任。'),
    },
  },
  {
    id: 'ghost',
    title: T('Tổng quan: blockchain trong chuỗi cung ứng nông sản', 'Review: blockchain in agricultural supply chains', '综述：农产品供应链中的区块链'),
    venue: T('Gửi tạp chí yêu cầu khai báo việc dùng AI', 'Submitted to a journal that requires AI-use disclosure', '投稿至要求披露 AI 使用的期刊'),
    lines: [
      { t: T('Bài tổng quan 48 nghiên cứu giai đoạn 2016 đến 2025.', 'The paper reviews 48 studies from 2016 to 2025.', '本文综述 2016 至 2025 年的 48 项研究。') },
      { t: T('Từ khóa, cơ sở dữ liệu và ngày tìm kiếm được trình bày ở Bảng 1.', 'Keywords, databases and search dates are given in Table 1.', '关键词、数据库与检索日期见表 1。') },
      { t: T('Ban biên tập kiểm tra: 9 tài liệu có DOI không tồn tại và không tìm thấy tiêu đề ở đâu.', 'Editorial check: nine references have non-existent DOIs and titles that cannot be found anywhere.', '编辑部核查：9 条文献的 DOI 不存在，标题也无处可查。'), flaw: T('Tài liệu không có thật là vi phạm liêm chính, thường gặp khi chép thẳng từ AI mà không kiểm chứng.', 'Fictitious references breach integrity, and often come from pasting AI output without checking.', '虚构文献违反诚信，常见于未经核实直接复制 AI 输出。') },
      { t: T('Bằng chứng chính ở mục 4 là một bài đã bị rút từ năm 2023; bản thảo không nhắc đến việc này.', 'The key evidence in Section 4 is a paper retracted in 2023; the manuscript does not mention it.', '第 4 节的关键证据是一篇 2023 年已撤稿的论文；稿件未提及。'), flaw: T('Bài đã bị rút không được dùng làm bằng chứng. Nếu buộc phải nhắc, phải ghi rõ là đã rút.', 'A retracted paper cannot serve as evidence. If it must be mentioned, label it as retracted.', '已撤稿论文不能作为证据。若必须提及，应注明已撤稿。') },
      { t: T('Bản thảo còn sót câu "Dưới đây là phần tổng quan đã được viết lại theo yêu cầu của bạn", nhưng mục khai báo ghi "không dùng AI".', 'The text still contains “Here is the rewritten review as you requested”, while the declaration says “no AI used”.', '稿件残留"以下是按您要求改写的综述"，但声明写着"未使用 AI"。'), flaw: T('Khai báo sai về việc dùng AI. Dùng AI để viết không tự động bị cấm, nhưng giấu là vi phạm.', 'The AI declaration is false. Using AI to write is not automatically banned, but hiding it is a violation.', 'AI 使用声明不实。用 AI 写作并非一律禁止，但隐瞒即违规。') },
      { t: T('Nhóm tác giả khai không có xung đột lợi ích.', 'The authors declare no conflict of interest.', '作者声明无利益冲突。') },
    ],
    screening: 'desk',
    screeningWhy: T('Vi phạm liêm chính đã rõ ngay khi kiểm tra ban đầu, không nên lấy thời gian của phản biện.', 'Integrity breaches are already clear at the first check, so reviewers’ time should not be used.', '初审即已明确存在诚信违规，不应占用审稿人时间。'),
    rec: 'reject',
    recWhy: T('Từ chối và yêu cầu tác giả giải trình theo quy trình liêm chính của tạp chí.', 'Reject and ask the authors to explain under the journal’s integrity procedure.', '拒稿，并按期刊诚信流程要求作者说明。'),
    reply: {
      comment: T('Ban biên tập: "Chín tài liệu của bạn không tồn tại. Đề nghị giải trình."', 'Editors: “Nine of your references do not exist. Please explain.”', '编辑部："您的 9 条文献不存在，请说明。"'),
      options: [
        { t: T('Chúng tôi xin rút bản thảo, thừa nhận đã dùng AI mà không kiểm chứng, và sẽ rà lại toàn bộ nguồn trước khi nộp nơi khác.', 'We withdraw the manuscript, admit using AI without verification, and will check every source before submitting anywhere.', '我们撤回稿件，承认使用 AI 且未核实，并将在再次投稿前核查所有来源。'), pts: 20 },
        { t: T('Chúng tôi đã thay chín tài liệu đó bằng chín tài liệu khác.', 'We replaced those nine with nine others.', '我们已用另外九条文献替换。'), pts: 8 },
        { t: T('Có thể do tạp chí gốc đổi trang web, các tài liệu này có thật.', 'The original journals may have changed websites; these references are real.', '可能是原期刊更换了网站，这些文献是真实的。'), pts: 0 },
      ],
      why: T('Thay tài liệu không trả lời được câu hỏi: vậy các khẳng định trong bài dựa vào đâu?', 'Swapping references does not answer the question: what were the claims based on?', '更换文献无法回答一个问题：文中论断依据的是什么？'),
    },
  },
  {
    id: 'did',
    title: T('Thanh toán không tiền mặt và doanh thu tiểu thương', 'Cashless payments and small traders’ revenue', '无现金支付与小商户营收'),
    venue: T('Gửi tạp chí Scopus Q1 về kinh tế phát triển', 'Submitted to a Scopus Q1 development economics journal', '投稿至 Scopus Q1 发展经济学期刊'),
    lines: [
      { t: T('Dữ liệu bảng theo tháng của 2.140 tiểu thương tại 64 chợ, 24 tháng, có 32 chợ triển khai mã QR từ tháng 13.', 'Monthly panel of 2,140 traders in 64 markets over 24 months; 32 markets introduced QR payment in month 13.', '64 个市场 2,140 名商户 24 个月的月度面板；其中 32 个市场自第 13 个月起推行二维码支付。') },
      { t: T('Khác biệt trong khác biệt với hiệu ứng cố định tiểu thương và tháng, sai số chuẩn gộp theo chợ.', 'Difference-in-differences with trader and month fixed effects and standard errors clustered by market.', '双重差分，含商户与月份固定效应，标准误按市场聚类。') },
      { t: T('Đồ thị sự kiện cho thấy hai nhóm chợ song song trong 12 tháng trước đó.', 'The event-study plot shows the two groups moving in parallel for the 12 prior months.', '事件研究图显示两组市场在此前 12 个月平行变动。') },
      { t: T('Doanh thu tăng 6,2% (khoảng tin cậy 95%: 2,1% đến 10,3%).', 'Revenue rises by 6.2% (95% confidence interval: 2.1% to 10.3%).', '营收增长 6.2%（95% 置信区间：2.1% 至 10.3%）。') },
      { t: T('Do đó, triển khai QR trên toàn quốc sẽ làm doanh thu bán lẻ cả nước tăng 6,2%.', 'Therefore a national QR roll-out will raise national retail revenue by 6.2%.', '因此，在全国推广二维码将使全国零售营收增长 6.2%。'), flaw: T('Ngoại suy quá mẫu. Một phần mức tăng có thể là khách chuyển từ chợ khác sang, nên không cộng dồn thành mức tăng cả nước.', 'This goes beyond the sample. Part of the gain may be customers moving from other markets, which does not add up nationally.', '超出样本范围。部分增长可能来自其他市场的顾客转移，不能累加为全国增长。') },
      { t: T('Kiểm định giả dược với ngày triển khai lùi 6 tháng cho kết quả gần 0.', 'A placebo test with the roll-out date moved six months earlier gives an effect near zero.', '将推行日期提前 6 个月的安慰剂检验结果接近 0。') },
      { t: T('Bản thảo không nói dữ liệu và mã phân tích có thể lấy ở đâu.', 'The manuscript does not say where data and code can be obtained.', '稿件未说明数据与代码的获取途径。'), flaw: T('Thiếu tuyên bố về dữ liệu. Nếu không chia sẻ được, phải nói lý do và cách xin truy cập.', 'There is no data availability statement. If data cannot be shared, state why and how to request access.', '缺少数据可用性声明。若无法共享，应说明原因及申请方式。') },
    ],
    screening: 'send',
    screeningWhy: T('Thiết kế mạnh, câu hỏi rõ, hợp phạm vi tạp chí.', 'Strong design, clear question, good fit with the journal.', '设计扎实、问题清晰、符合期刊范围。'),
    rec: 'minor',
    recWhy: T('Kết quả chính đứng vững. Chỉ cần thu hẹp câu kết luận và thêm tuyên bố dữ liệu.', 'The main result stands. It only needs a narrower conclusion and a data statement.', '主要结果成立，只需收窄结论并补充数据声明。'),
    reply: {
      comment: T('Phản biện: "Mức tăng 6,2% có thể chỉ là khách chuyển từ chợ khác sang."', 'Reviewer: “The 6.2% gain may just be customers switching markets.”', '审稿人："6.2% 的增长可能只是顾客从其他市场转移而来。"'),
      options: [
        { t: T('Chúng tôi thêm một câu thừa nhận khả năng này.', 'We added a sentence acknowledging this possibility.', '我们增加了一句话承认这种可能性。'), pts: 8 },
        { t: T('Phản biện chưa hiểu phương pháp; khác biệt trong khác biệt đã xử lý mọi vấn đề.', 'The reviewer misunderstands the method; difference-in-differences handles everything.', '审稿人不理解该方法；双重差分已处理所有问题。'), pts: 0 },
        { t: T('Chúng tôi ước lượng lại, tách chợ đối chứng trong bán kính 5 km (Bảng 6): mức tăng còn 4,8%, có dấu hiệu chuyển khách. Đã bỏ câu ngoại suy toàn quốc.', 'We re-estimated, separating control markets within 5 km (Table 6): the gain falls to 4.8%, with signs of switching. The national claim is removed.', '我们重新估计，将 5 公里内的对照市场分开（表 6）：增幅降至 4.8%，存在顾客转移迹象。已删除全国外推的表述。'), pts: 20 },
      ],
      why: T('Biến lo ngại của phản biện thành một phép kiểm tra, rồi sửa kết luận theo kết quả.', 'Turn the reviewer’s worry into a test, then adjust the claim to the result.', '把审稿人的担忧转化为一次检验，再依结果调整结论。'),
    },
  },
  {
    id: 'thesis',
    title: T('Các nhân tố ảnh hưởng đến ý định mua hàng qua livestream tại Cần Thơ', 'Factors affecting livestream purchase intention in Can Tho', '芹苴市直播购物意向的影响因素'),
    venue: T('Luận văn thạc sĩ, phản biện trước bảo vệ', 'Master’s thesis, review before defence', '硕士论文，答辩前评审'),
    lines: [
      { t: T('Khoảng trống: chưa có nghiên cứu nào về chủ đề này tại Cần Thơ.', 'Gap: no study on this topic has been done in Can Tho.', '研究空白：尚无在芹苴市的相关研究。'), flaw: T('Chỉ có địa điểm mới thì chưa phải khoảng trống. Phải chỉ ra điều gì ở Cần Thơ khiến quan hệ giữa các biến khác đi.', 'A new place alone is not a gap. Explain what about Can Tho would change the relationships.', '仅有新地点不是研究空白。须说明芹苴的什么特点会改变变量关系。') },
      { t: T('Thang đo được dịch xuôi, dịch ngược và phỏng vấn 8 chuyên gia để chỉnh câu chữ.', 'Scales were translated, back-translated and refined with eight expert interviews.', '量表经翻译、回译，并访谈 8 位专家修订措辞。') },
      { t: T('Mẫu gồm 60 người, vì mô hình có 6 mũi tên và quy tắc 10 lần yêu cầu 60.', 'The sample is 60 people because the model has six arrows and the 10-times rule requires 60.', '样本为 60 人，因为模型有 6 条箭头，10 倍法则要求 60。'), flaw: T('Quy tắc 10 lần bỏ qua độ lớn hiệu ứng. Với f² = 0,05 và 6 biến, 60 người chỉ cho lực khoảng 40%; cần khoảng 160 người để đạt 80%.', 'The 10-times rule ignores effect size. With f² = 0.05 and six predictors, 60 people give about 40% power; about 160 are needed for 80%.', '10 倍法则忽略效应量。当 f² = 0.05、6 个预测变量时，60 人的功效约 40%；达到 80% 约需 160 人。') },
      { t: T('Hệ số tải từ 0,74 đến 0,88; AVE từ 0,59 đến 0,71.', 'Loadings run from 0.74 to 0.88 and AVE from 0.59 to 0.71.', '因子载荷 0.74 至 0.88；AVE 0.59 至 0.71。') },
      { t: T('VIF cao nhất là 7,4, dưới 10 nên không có đa cộng tuyến.', 'The highest VIF is 7.4, below 10, so there is no collinearity.', '最大 VIF 为 7.4，低于 10，因此不存在共线性。'), flaw: T('Hướng dẫn PLS-SEM dùng ngưỡng 5, tốt nhất dưới 3. VIF 7,4 làm hệ số đường dẫn kém ổn định.', 'PLS-SEM guidance uses 5, ideally below 3. A VIF of 7.4 makes path coefficients unstable.', 'PLS-SEM 指南的阈值为 5，最好低于 3。VIF 为 7.4 会使路径系数不稳定。') },
      { t: T('Người tham gia đồng ý bằng văn bản và được ẩn danh.', 'Participants gave written consent and were anonymised.', '参与者书面同意并已匿名。') },
    ],
    screening: 'send',
    screeningWhy: T('Luận văn cần được góp ý để sửa trước khi bảo vệ, không phải trả lại ngay.', 'A thesis needs feedback to improve before the defence, not an immediate return.', '论文在答辩前需要反馈以改进，而非直接退回。'),
    rec: 'major',
    recWhy: T('Phải thu thêm mẫu, xử lý cộng tuyến và viết lại phần khoảng trống trước khi bảo vệ.', 'More data, a fix for collinearity and a rewritten gap are needed before the defence.', '答辩前须增加样本、处理共线性并重写研究空白。'),
    reply: {
      comment: T('Phản biện: "Vì sao Cần Thơ lại cần một nghiên cứu riêng?"', 'Reviewer: “Why does Can Tho need its own study?”', '审稿人："为什么芹苴需要单独研究？"'),
      options: [
        { t: T('Vì các nghiên cứu trước làm ở TP.HCM và Hà Nội nên cần làm thêm ở Cần Thơ.', 'Earlier studies were in Ho Chi Minh City and Hanoi, so one is needed in Can Tho.', '此前研究在胡志明市与河内进行，因此需要在芹苴补做。'), pts: 0 },
        { t: T('Người bán ở đây chủ yếu là nhà vườn livestream trực tiếp. Chúng em thêm biến "quen biết người bán" làm điều tiết và so sánh với kết quả ở đô thị lớn.', 'Sellers here are mostly farmers streaming directly. We added “knowing the seller” as a moderator and compare with big-city results.', '当地卖家多为直接直播的果农。我们增加"认识卖家"作为调节变量，并与大城市结果比较。'), pts: 20 },
        { t: T('Chúng em bổ sung số liệu dân số và doanh thu livestream của Cần Thơ.', 'We added population and livestream revenue figures for Can Tho.', '我们补充了芹苴的人口与直播销售数据。'), pts: 8 },
      ],
      why: T('Bối cảnh chỉ đáng nghiên cứu khi nó đổi được cơ chế, và phải kiểm định được điều đó.', 'A context is worth studying when it changes the mechanism, in a way you can test.', '只有当情境改变机制且可检验时，才值得研究。'),
    },
  },
];

export const REC_ORDER: Recommendation[] = ['accept', 'minor', 'major', 'reject'];
export const ARENA_PASS = 75;

export interface ArenaAnswer {
  screening: Screening;
  marked: number[];
  rec: Recommendation;
  reply: number;
}
export interface ArenaScore {
  screening: number;
  flaws: number;
  rec: number;
  reply: number;
  total: number;
  passed: boolean;
}

/** Vòng 1: 20 điểm · Vòng 2: F1 × 40 · Vòng 3: 20 (lệch một bậc còn 10) · Vòng 4: 20/8/0. */
export function scoreArena(c: ArenaCase, a: ArenaAnswer): ArenaScore {
  const truth = new Set(c.lines.flatMap((l, i) => (l.flaw ? [i] : [])));
  const marked = new Set(a.marked);
  const hit = [...marked].filter((i) => truth.has(i)).length;
  const f1 = marked.size + truth.size ? (2 * hit) / (marked.size + truth.size) : 0;
  const gap = Math.abs(REC_ORDER.indexOf(a.rec) - REC_ORDER.indexOf(c.rec));
  const s = {
    screening: a.screening === c.screening ? 20 : 0,
    flaws: Math.round(f1 * 40),
    rec: gap === 0 ? 20 : gap === 1 ? 10 : 0,
    reply: c.reply.options[a.reply]?.pts ?? 0,
  };
  const total = s.screening + s.flaws + s.rec + s.reply;
  return { ...s, total, passed: total >= ARENA_PASS };
}
