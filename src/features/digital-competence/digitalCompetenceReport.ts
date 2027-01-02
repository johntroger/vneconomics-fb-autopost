/**
 * Dựng biểu đồ SVG (Radar 6 miền & Thanh ngang 24 năng lực) và tài liệu ReportDoc
 * để xuất báo cáo PDF, Word (.docx), Excel (.xlsx) và HTML 100% trên trình duyệt.
 */
import type { Block, ReportDoc, ReportLang, Tone } from '../sim/report/reportTypes.ts';
import { CIRCULAR_02_2025_DOC_URL, PROFICIENCY_TIERS, type L3 } from './digitalCompetenceFramework.ts';
import type { DigitalCompetenceEvaluation, DomainEvaluation, SubCompetencyEvaluation } from './digitalCompetenceEngine.ts';

export interface ReportPersonalMeta {
  fullName: string;
  organization: string;
  personalGoal: string;
  aiAdvice?: { text: string; model: string } | null;
}

const escSvg = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const pick = (o: L3, lang: ReportLang): string => o[lang];

const cut = (s: string, max: number): string => (s.length > max ? `${s.slice(0, max - 1)}…` : s);

/**
 * Vẽ biểu đồ Radar lục giác 6 Miền năng lực (thang Bậc 1–8),
 * so sánh Hồ sơ đạt được (#146EBE) với Chuẩn mục tiêu nhóm đối tượng (#D97706).
 */
export function buildDomainRadarSvg(
  domains: DomainEvaluation[],
  lang: ReportLang,
): { svg: string; width: number; height: number } {
  const W = 680;
  const H = 400;
  const cx = 340;
  const cy = 202;
  const R = 132;
  const FONT = 'font-family="Segoe UI, Roboto, Arial, PingFang SC, Microsoft YaHei, sans-serif"';

  const angleOf = (i: number) => -Math.PI / 2 + (i * 2 * Math.PI) / 6;
  const pointAt = (i: number, levelVal: number) => {
    const ratio = Math.min(8, Math.max(0, levelVal)) / 8;
    const a = angleOf(i);
    return {
      x: cx + R * ratio * Math.cos(a),
      y: cy + R * ratio * Math.sin(a),
    };
  };

  // Lưới đồng tâm Bậc 2, 4, 6, 8
  const rings = [2, 4, 6, 8]
    .map((lv) => {
      const pts = Array.from({ length: 6 }, (_, i) => {
        const p = pointAt(i, lv);
        return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
      }).join(' ');
      const topY = cy - (R * lv) / 8;
      return `<polygon points="${pts}" fill="none" stroke="${lv === 8 ? '#94A3B8' : '#CBD5E1'}" stroke-width="${lv === 8 ? '1.3' : '1'}" stroke-dasharray="${lv === 8 ? 'none' : '3 3'}"/><text x="${cx + 5}" y="${(topY + 11).toFixed(1)}" font-size="10" fill="#64748B" ${FONT}>${lv}</text>`;
    })
    .join('');

  // Trục nối tâm tới 6 đỉnh
  const axes = domains
    .map((_, i) => {
      const outer = pointAt(i, 8);
      return `<line x1="${cx}" y1="${cy}" x2="${outer.x.toFixed(1)}" y2="${outer.y.toFixed(1)}" stroke="#CBD5E1" stroke-width="1"/>`;
    })
    .join('');

  // Đa giác chuẩn mục tiêu
  const targetPts = domains
    .map((d, i) => {
      const p = pointAt(i, d.targetLevel);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(' ');

  // Đa giác bậc hiện tại
  const actualPts = domains
    .map((d, i) => {
      const p = pointAt(i, d.rawLevel);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(' ');

  const dots = domains
    .map((d, i) => {
      const p = pointAt(i, d.rawLevel);
      const t = pointAt(i, d.targetLevel);
      return `<circle cx="${t.x.toFixed(1)}" cy="${t.y.toFixed(1)}" r="3.5" fill="#fff" stroke="#D97706" stroke-width="2"/><circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4.8" fill="#146EBE" stroke="#fff" stroke-width="1.5"/>`;
    })
    .join('');

  // Nhãn 6 đỉnh
  const labels = domains
    .map((d, i) => {
      const a = angleOf(i);
      const cos = Math.cos(a);
      const sin = Math.sin(a);
      const lx = cx + (R + 30) * cos;
      const ly = cy + (R + 26) * sin;
      const anchor = Math.abs(cos) < 0.25 ? 'middle' : cos > 0 ? 'start' : 'end';
      const title = escSvg(pick(d.meta.shortName, lang));
      const lvLabel =
        lang === 'vi'
          ? `Bậc ${d.achievedLevel}/8 (Mục tiêu: ${d.targetLevel})`
          : lang === 'zh'
            ? `第${d.achievedLevel}/8级（目标:${d.targetLevel}）`
            : `Lv ${d.achievedLevel}/8 (Target: ${d.targetLevel})`;
      return `<text x="${lx.toFixed(1)}" y="${(ly - 4).toFixed(1)}" text-anchor="${anchor}" font-size="12" font-weight="bold" fill="#0F172A" ${FONT}>${title}</text><text x="${lx.toFixed(1)}" y="${(ly + 12).toFixed(1)}" text-anchor="${anchor}" font-size="11" fill="#146EBE" ${FONT}>${escSvg(lvLabel)}</text>`;
    })
    .join('');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#ffffff"/>${rings}${axes}<polygon points="${targetPts}" fill="#FEF3C7" fill-opacity="0.28" stroke="#D97706" stroke-width="2" stroke-dasharray="6 4"/><polygon points="${actualPts}" fill="#146EBE" fill-opacity="0.22" stroke="#146EBE" stroke-width="2.6" stroke-linejoin="round"/>${dots}${labels}</svg>`;
  return { svg, width: W, height: H };
}

/**
 * Biểu đồ thanh ngang 24 năng lực thành phần kèm vạch mốc bậc mục tiêu.
 */
export function buildCompetencyBarsSvg(
  competencies: SubCompetencyEvaluation[],
  lang: ReportLang,
): { svg: string; width: number; height: number } {
  const W = 720;
  const rowH = 26;
  const topPad = 28;
  const H = topPad + competencies.length * rowH + 18;
  const barX = 250;
  const barW = 340;
  const FONT = 'font-family="Segoe UI, Roboto, Arial, PingFang SC, Microsoft YaHei, sans-serif"';

  const gridTicks = [2, 4, 6, 8]
    .map((lv) => {
      const x = barX + (lv / 8) * barW;
      const head = lang === 'vi' ? `Bậc ${lv}` : lang === 'zh' ? `${lv}级` : `Lv ${lv}`;
      return `<line x1="${x.toFixed(1)}" y1="${topPad - 6}" x2="${x.toFixed(1)}" y2="${H - 12}" stroke="#E2E8F0" stroke-width="1"/><text x="${x.toFixed(1)}" y="16" text-anchor="middle" font-size="10" fill="#64748B" ${FONT}>${head}</text>`;
    })
    .join('');

  const rows = competencies
    .map((c, idx) => {
      const y = topPad + idx * rowH;
      const w = Math.max(6, (c.rawLevel / 8) * barW);
      const tx = barX + (c.targetLevel / 8) * barW;
      const color = c.gap >= 2 ? '#DC2626' : c.gap === 1 ? '#D97706' : c.achievedLevel >= 7 ? '#7C3AED' : '#146EBE';
      const label = `${c.meta.code} ${pick(c.meta.name, lang)}`;
      const rightNote =
        lang === 'vi'
          ? `Bậc ${c.achievedLevel} (${c.score100}đ)`
          : lang === 'zh'
            ? `第${c.achievedLevel}级 (${c.score100}分)`
            : `Lv ${c.achievedLevel} (${c.score100}pt)`;
      return `<text x="${barX - 10}" y="${y + 15}" text-anchor="end" font-size="10.8" fill="#1E293B" ${FONT}>${escSvg(cut(label, 38))}</text><rect x="${barX}" y="${y + 4}" width="${barW}" height="15" rx="3.5" fill="#F1F5F9"/><rect x="${barX}" y="${y + 4}" width="${w.toFixed(1)}" height="15" rx="3.5" fill="${color}"/><line x1="${tx.toFixed(1)}" y1="${y + 2}" x2="${tx.toFixed(1)}" y2="${y + 21}" stroke="#B45309" stroke-width="2"/><text x="${barX + barW + 10}" y="${y + 15}" font-size="10.8" font-weight="bold" fill="#0F172A" ${FONT}>${escSvg(rightNote)}</text>`;
    })
    .join('');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#ffffff"/>${gridTicks}${rows}</svg>`;
  return { svg, width: W, height: H };
}

/**
 * Xây dựng tài liệu báo cáo chuẩn ReportDoc (dùng chung cho PDF, Word .docx, Excel .xlsx, HTML).
 */
export function buildDigitalCompetenceReportDoc(
  ev: DigitalCompetenceEvaluation,
  personal: ReportPersonalMeta,
  lang: ReportLang,
): ReportDoc {
  const L = (vi: string, en: string, zh: string) => (lang === 'zh' ? zh : lang === 'en' ? en : vi);
  const dateLabel = new Date(ev.assessedAtIso).toLocaleString(
    lang === 'vi' ? 'vi-VN' : lang === 'zh' ? 'zh-CN' : 'en-US',
  );
  const modeLabel =
    ev.mode === 'deep'
      ? L(
          'Đánh giá Chuyên sâu (48 tình huống phân bậc + hiệu chỉnh mức tự chủ 8 bậc)',
          'Deep Assessment (48 tiered scenarios + 8-level autonomy calibration)',
          '深度评估（48道分层情境题 + 8级自主度校准）',
        )
      : L(
          'Đánh giá Nhanh (24 tình huống cốt lõi phủ đủ 24 năng lực thành phần)',
          'Quick Assessment (24 core scenarios covering all 24 sub-competencies)',
          '快速评估（覆盖全部24项子能力的24道核心情境题）',
        );

  const meta: [string, string][] = [];
  if (personal.fullName.trim()) {
    meta.push([L('Người tham gia', 'Participant', '评估参与者'), personal.fullName.trim()]);
  }
  if (personal.organization.trim()) {
    meta.push([L('Đơn vị / Trường – Lớp', 'Organization / Class', '所属单位 / 院校班级'), personal.organization.trim()]);
  }
  meta.push(
    [L('Nhóm đối tượng đối chiếu', 'Benchmark Profile', '对标学习者群体'), pick(ev.profile.name, lang)],
    [L('Chế độ đánh giá', 'Assessment Mode', '评估模式'), modeLabel],
    [L('Thời điểm thực hiện', 'Assessed At', '评估时间'), dateLabel],
    [
      L('Kết quả tổng thể', 'Overall Placement', '综合评定等级'),
      `${pick(ev.overallLevelMeta.codeLabel, lang)} — ${ev.overallScore100}/100 (${L('Chuẩn mục tiêu nhóm', 'Profile Target', '群体目标标准')}: ${L(`Bậc ${ev.profile.overallTargetLevel}`, `Level ${ev.profile.overallTargetLevel}`, `第${ev.profile.overallTargetLevel}级`)})`,
    ],
    [
      L('Chỉ số cân bằng 6 miền', '6-Domain Balance Index', '六大能力域均衡指数'),
      `${ev.balanceScore100}/100`,
    ],
    [
      L('Căn cứ khung chuẩn', 'Regulatory Framework', '标准框架依据'),
      L(
        'Thông tư số 02/2025/TT-BGDĐT ngày 24/01/2025 của Bộ Giáo dục và Đào tạo (6 miền, 24 năng lực, 8 bậc)',
        'Circular 02/2025/TT-BGDDT dated Jan 24, 2025 on the Learner Digital Competence Framework (6 domains, 24 competencies, 8 levels)',
        '2025年1月24日第02/2025/TT-BGDDT号《学习者数字能力框架》通告（6大能力域、24项子能力、8个级别）',
      ),
    ],
    [
      L('Tải văn bản gốc Thông tư', 'Official Circular Download', '官方通告原文下载'),
      `https://vneconomics.com${CIRCULAR_02_2025_DOC_URL}`,
    ],
  );

  const radar = buildDomainRadarSvg(ev.domains, lang);
  const bars = buildCompetencyBarsSvg(ev.competencies, lang);

  const overallTone: Tone = ev.meetsOverallTarget ? 'good' : ev.overallLevel >= ev.profile.overallTargetLevel - 1 ? 'info' : 'warn';

  const blocks: Block[] = [
    {
      t: 'h',
      text: L('1. Tổng quan Hồ sơ Năng lực số Cá nhân', '1. Executive Digital Competence Profile', '1. 个人数字能力画像总览'),
    },
    {
      t: 'callout',
      tone: overallTone,
      text: L(
        `Năng lực số tổng thể của bạn hiện đạt ${pick(ev.overallLevelMeta.codeLabel, lang)} (điểm chuẩn hóa ${ev.overallScore100}/100, mức trung bình 6 miền ${ev.overallRawLevel}/8.0). ${pick(ev.overallLevelMeta.summary, lang)} ${
          ev.meetsOverallTarget
            ? `Bạn đã đạt hoặc vượt ngưỡng tham chiếu chung (Bậc ${ev.profile.overallTargetLevel}) của nhóm "${pick(ev.profile.name, lang)}".`
            : `So với ngưỡng tham chiếu của nhóm "${pick(ev.profile.name, lang)}" (Bậc ${ev.profile.overallTargetLevel}), bạn cần ưu tiên bồi dưỡng các miền còn thiếu hụt theo lộ trình 30–60–90 ngày bên dưới.`
        }`,
        `Your overall digital competence places at ${pick(ev.overallLevelMeta.codeLabel, lang)} (normalized score ${ev.overallScore100}/100, 6-domain mean ${ev.overallRawLevel}/8.0). ${pick(ev.overallLevelMeta.summary, lang)} ${
          ev.meetsOverallTarget
            ? `You meet or exceed the overall benchmark (Level ${ev.profile.overallTargetLevel}) for "${pick(ev.profile.name, lang)}".`
            : `Compared with the "${pick(ev.profile.name, lang)}" benchmark (Level ${ev.profile.overallTargetLevel}), prioritize closing the domain gaps outlined in the 30-60-90 day roadmap below.`
        }`,
        `您的综合数字能力当前评定为 ${pick(ev.overallLevelMeta.codeLabel, lang)}（标准化得分 ${ev.overallScore100}/100，六大域均值 ${ev.overallRawLevel}/8.0）。${pick(ev.overallLevelMeta.summary, lang)} ${
          ev.meetsOverallTarget
            ? `您已达到或超过“${pick(ev.profile.name, lang)}”的综合参考标准（第${ev.profile.overallTargetLevel}级）。`
            : `对照“${pick(ev.profile.name, lang)}”的参考目标（第${ev.profile.overallTargetLevel}级），建议按下方 30-60-90 天路线图优先补齐薄弱能力域。`
        }`,
      ),
    },
    {
      t: 'p',
      text: L(
        'Lưu ý phương pháp: Bộ câu hỏi tự đánh giá này không chấm Đúng/Sai như bài thi sát hạch mà định vị bậc năng lực dựa trên thói quen xử lý công việc và mức độ tự chủ hiện tại của người học.',
        'Methodological note: This diagnostic self-assessment has no right or wrong exam answers; placement reflects your current real-world digital habits and practical autonomy.',
        '方法说明：本自评工具并非评判“对与错”的考核测试，而是基于您当前的真实数字工具使用习惯与自主熟练度进行等级定位。',
      ),
    },
    {
      t: 'p',
      text: pick(ev.profile.focusAdvice, lang),
    },
    {
      t: 'chart',
      title: L(
        'Biểu đồ Radar đối chiếu 6 Miền năng lực số (Thang 8 bậc Thông tư 02/2025)',
        '6-Domain Digital Competence Radar (8-Level Scale)',
        '六大数字能力域雷达对比图（8级标准量表）',
      ),
      svg: radar.svg,
      width: radar.width,
      height: radar.height,
      legend: [
        { color: '#146EBE', label: L('Bậc hiện tại của bạn', 'Your Current Level', '当前实际等级') },
        { color: '#D97706', label: L('Chuẩn mục tiêu nhóm đối tượng', 'Profile Target Benchmark', '目标群体参考标准') },
      ],
    },
  ];

  if (ev.mode === 'deep') {
    const { overestimatedCount, underestimatedCount } = ev.calibrationSummary;
    if (overestimatedCount > 0 || underestimatedCount > 0) {
      blocks.push({
        t: 'callout',
        tone: overestimatedCount > 2 ? 'warn' : 'info',
        text: L(
          `Chẩn đoán độ hiệu chỉnh nhận thức: Có ${overestimatedCount} năng lực bạn tự đánh giá mức tự chủ cao hơn đáng kể so với phương án xử lý tình huống thực tế, và ${underestimatedCount} năng lực bạn xử lý tình huống tốt hơn mức tự tin ban đầu. Hệ thống đã áp dụng trọng số kiểm chứng khách quan để đảm bảo định bậc phản ánh năng lực thực hành thật.`,
          `Self-Calibration Insight: Across 24 competencies, ${overestimatedCount} showed self-rated autonomy noticeably higher than scenario execution, while ${underestimatedCount} showed stronger scenario mastery than self-confidence. Objective scenario guardrails were applied for accurate placement.`,
          `自我认知校准分析：在 24 项子能力中，有 ${overestimatedCount} 项自主度自评明显高于实际情境作答表现，有 ${underestimatedCount} 项实际情境处理优于自我信心评估。系统已结合客观情境权重校准最终定级。`,
        ),
      });
    }
  }

  if (personal.personalGoal.trim()) {
    blocks.push(
      {
        t: 'h',
        text: L('Mục tiêu & Ghi chú Cá nhân', 'Personal Learning Goals & Notes', '个人学习目标与备注'),
      },
      {
        t: 'p',
        text: personal.personalGoal.trim(),
      },
    );
  }

  // Mục 2: Bảng tổng hợp 6 Miền năng lực
  blocks.push(
    {
      t: 'h',
      text: L('2. Kết quả theo 6 Miền Năng lực số', '2. Results Across the 6 Competence Domains', '2. 六大数字能力域评估结果'),
    },
    {
      t: 'table',
      title: L('Tổng hợp 6 Miền năng lực', '6 Competence Domains Summary', '六大能力域汇总表'),
      head: [
        L('Miền năng lực', 'Domain', '能力域'),
        L('Điểm (/100)', 'Score (/100)', '得分 (/100)'),
        L('Bậc trung bình', 'Mean Level', '平均等级'),
        L('Bậc xếp loại', 'Placed Level', '评定级别'),
        L('Trình độ', 'Proficiency Tier', '熟练度阶段'),
        L('Bậc mục tiêu', 'Target Level', '目标级别'),
        L('Trạng thái', 'Gap Status', '达标状态'),
      ],
      rows: ev.domains.map((d) => [
        `${d.meta.roman}. ${pick(d.meta.name, lang)}`,
        d.score100,
        d.rawLevel,
        L(`Bậc ${d.achievedLevel}/8`, `Level ${d.achievedLevel}/8`, `第${d.achievedLevel}/8级`),
        pick(PROFICIENCY_TIERS[d.tier].name, lang),
        L(`Bậc ${d.targetLevel}/8`, `Level ${d.targetLevel}/8`, `第${d.targetLevel}/8级`),
        d.gap <= 0
          ? L('Đạt / Vượt mục tiêu', 'Meets / Exceeds', '已达标 / 超出')
          : L(`Thiếu ${d.gap} bậc`, `Gap: -${d.gap} lv`, `差 ${d.gap} 级`),
      ]),
    },
  );

  // Mục 3: Điểm mạnh & Lỗ hổng ưu tiên
  blocks.push(
    {
      t: 'h',
      text: L('3. Điểm mạnh Nổi bật & Năng lực Ưu tiên Cải thiện', '3. Top Strengths & Priority Improvement Areas', '3. 突出优势与优先改进项'),
    },
    {
      t: 'p',
      text: L('Các năng lực thành phần bạn đang thể hiện vững vàng nhất:', 'Your strongest demonstrated sub-competencies:', '您当前表现最扎实的优势子能力：'),
    },
    {
      t: 'list',
      items: ev.strengths.map((c) =>
        L(
          `[${c.meta.code}] ${c.meta.name.vi} — Bậc ${c.achievedLevel}/8 (${PROFICIENCY_TIERS[c.tier].name.vi}, ${c.score100}/100 điểm): ${c.currentDescriptor.vi}`,
          `[${c.meta.code}] ${c.meta.name.en} — Level ${c.achievedLevel}/8 (${PROFICIENCY_TIERS[c.tier].name.en}, ${c.score100}/100): ${c.currentDescriptor.en}`,
          `[${c.meta.code}] ${c.meta.name.zh} — 第${c.achievedLevel}/8级（${PROFICIENCY_TIERS[c.tier].name.zh}，${c.score100}/100分）：${c.currentDescriptor.zh}`,
        ),
      ),
    },
    {
      t: 'p',
      text: L('Các năng lực cần ưu tiên bồi dưỡng trước để đạt chuẩn mục tiêu:', 'Highest-priority sub-competencies to strengthen toward your target benchmark:', '为达成目标标准需优先强化的子能力：'),
    },
    {
      t: 'list',
      items: ev.priorityGaps.slice(0, 4).map((c) =>
        L(
          `[${c.meta.code}] ${c.meta.name.vi} — Hiện tại Bậc ${c.achievedLevel}/8 -> Mục tiêu kế tiếp Bậc ${c.nextTargetLevel}/8: ${c.meta.upgradeAction.vi}`,
          `[${c.meta.code}] ${c.meta.name.en} — Current Level ${c.achievedLevel}/8 -> Next Target Level ${c.nextTargetLevel}/8: ${c.meta.upgradeAction.en}`,
          `[${c.meta.code}] ${c.meta.name.zh} — 当前第${c.achievedLevel}/8级 -> 下一目标第${c.nextTargetLevel}/8级：${c.meta.upgradeAction.zh}`,
        ),
      ),
    },
  );

  // Mục 4: Biểu đồ & Bảng chi tiết 24 năng lực thành phần
  blocks.push(
    {
      t: 'h',
      text: L('4. Hồ sơ Chi tiết 24 Năng lực Thành phần', '4. Detailed Breakdown of All 24 Sub-Competencies', '4. 24项子能力详细评估表'),
    },
    {
      t: 'chart',
      title: L(
        'Phân bố Bậc đạt được trên 24 Năng lực thành phần (Vạch nâu cam = Bậc mục tiêu)',
        'Proficiency Across All 24 Sub-Competencies (Amber tick = Target Level)',
        '24项子能力等级分布图（橙色竖线 = 目标级别）',
      ),
      svg: bars.svg,
      width: bars.width,
      height: bars.height,
      legend: [
        { color: '#146EBE', label: L('Đã đạt chuẩn mục tiêu', 'Target Achieved', '已达目标标准') },
        { color: '#D97706', label: L('Còn thiếu 1 bậc', '1 Level Below Target', '距目标差 1 级') },
        { color: '#DC2626', label: L('Thiếu từ 2 bậc trở lên (Ưu tiên cao)', '2+ Levels Below Target (High Priority)', '距目标差 2 级及以上（高优）') },
        { color: '#7C3AED', label: L('Đạt trình độ Chuyên sâu (Bậc 7–8)', 'Specialized Tier (Levels 7–8)', '达到专精级（第7–8级）') },
      ],
    },
    {
      t: 'table',
      title: L('Chi tiết 24 Năng lực thành phần', '24 Sub-Competencies Detail', '24项子能力明细表'),
      head: [
        L('Mã & Tên năng lực', 'Code & Competency', '代码与子能力名称'),
        L('Bậc đạt', 'Level', '当前级别'),
        L('Điểm', 'Score', '得分'),
        L('Mục tiêu', 'Target', '目标'),
        L('Chuẩn đầu ra cần đạt ở bậc kế tiếp (Thông tư 02/2025)', 'Next-Level Target Descriptor (Circular 02/2025)', '下一目标级别能力要求（02/2025通告）'),
      ],
      rows: ev.competencies.map((c) => [
        `${c.meta.code}. ${pick(c.meta.name, lang)}`,
        `${c.achievedLevel}/8`,
        c.score100,
        `${c.targetLevel}/8`,
        pick(c.nextTargetDescriptor, lang),
      ]),
    },
  );

  // Mục 5: Lộ trình nâng cao năng lực 30 - 60 - 90 ngày
  blocks.push({
    t: 'h',
    text: L(
      '5. Lộ trình Đề xuất Nâng cao Năng lực số (30 – 60 – 90 Ngày)',
      '5. Personalized 30 – 60 – 90 Day Digital Upskilling Roadmap',
      '5. 个性化数字能力提升路线图（30 – 60 – 90 天）',
    ),
  });

  const roadmapRows: (string | number)[][] = [];
  for (const phase of ev.roadmap) {
    blocks.push(
      {
        t: 'p',
        text: `${pick(phase.horizonLabel, lang)} — ${pick(phase.title, lang)}: ${pick(phase.goalSummary, lang)}`,
      },
      {
        t: 'list',
        items: phase.items.map((it) =>
          L(
            `[Năng lực ${it.competencyCode} — ${it.competencyName.vi}] Nâng từ Bậc ${it.fromLevel} lên Bậc ${it.toLevel}: ${it.actionStep.vi}`,
            `[Competency ${it.competencyCode} — ${it.competencyName.en}] Advance Level ${it.fromLevel} -> Level ${it.toLevel}: ${it.actionStep.en}`,
            `[子能力 ${it.competencyCode} — ${it.competencyName.zh}] 从第${it.fromLevel}级提升至第${it.toLevel}级：${it.actionStep.zh}`,
          ),
        ),
      },
    );
    for (const it of phase.items) {
      roadmapRows.push([
        pick(phase.horizonLabel, lang),
        `${it.competencyCode}. ${pick(it.competencyName, lang)}`,
        `${it.fromLevel} -> ${it.toLevel}`,
        pick(it.actionStep, lang),
        pick(it.targetOutcome, lang),
      ]);
    }
  }

  // Bảng dành riêng cho Excel (.xlsx) để người học dễ lọc và tick theo dõi tiến độ
  blocks.push({
    t: 'table',
    only: 'xlsx',
    title: L('Lộ trình 30-60-90 ngày', '30-60-90 Day Roadmap', '30-60-90天行动计划'),
    head: [
      L('Giai đoạn', 'Phase', '阶段'),
      L('Năng lực trọng tâm', 'Focus Competency', '重点子能力'),
      L('Mục tiêu nâng bậc', 'Level Progression', '等级提升目标'),
      L('Hành động rèn luyện cụ thể', 'Concrete Action Step', '具体实践行动'),
      L('Chuẩn đầu ra đối chiếu', 'Target Outcome', '对标产出要求'),
    ],
    rows: roadmapRows,
  });

  // Mục 6: Học liệu & Phòng thực hành đề xuất trên VNEconomics
  blocks.push(
    {
      t: 'h',
      text: L(
        '6. Học liệu Mở & Phòng Thực hành Đề xuất tại Học viện VNEconomics',
        '6. Recommended Courses & Simulation Labs on VNEconomics Academy',
        '6. VNEconomics 学院推荐开放课程与模拟实验室',
      ),
    },
    {
      t: 'table',
      title: L('Học liệu đề xuất', 'Recommended Learning Resources', '推荐学习资源'),
      head: [
        L('Miền ưu tiên', 'Domain', '所属能力域'),
        L('Tên khóa học / Phòng mô phỏng', 'Course / Simulation Lab', '课程 / 模拟实验室名称'),
        L('Mục tiêu rèn luyện', 'Why It Helps', '训练目标与匹配理由'),
        L('Đường dẫn truy cập', 'Direct Link', '访问链接'),
      ],
      rows: ev.recommendedResources.slice(0, 12).map((r) => [
        pick(r.domainShortName, lang),
        pick(r.title, lang),
        pick(r.reason, lang),
        `https://vneconomics.com${r.url}`,
      ]),
    },
  );

  if (personal.aiAdvice?.text.trim()) {
    blocks.push(
      {
        t: 'h',
        text: L(
          `7. Nhận xét Chuyên sâu từ Trợ lý AI Cá nhân (${personal.aiAdvice.model})`,
          `7. Personalized Coaching Commentary from AI Assistant (${personal.aiAdvice.model})`,
          `7. 个人 AI 助手深度辅导建议 (${personal.aiAdvice.model})`,
        ),
      },
      {
        t: 'p',
        muted: true,
        text: L(
          'Lưu ý: Phần nhận xét này được tạo theo yêu cầu của bạn thông qua khóa API cá nhân; vui lòng kết hợp đối chiếu với bảng số liệu chuẩn ở trên.',
          'Note: Generated on-demand via your personal AI key; interpret alongside the structured framework metrics above.',
          '注：本节点评由您通过个人 API 密钥主动生成，请结合上方结构化指标综合参考。',
        ),
      },
      ...personal.aiAdvice.text
        .trim()
        .split(/\n{2,}/)
        .map((p) => ({ t: 'p' as const, text: p.replace(/\n/g, ' ').trim() }))
        .filter((b) => b.text.length > 0),
    );
  }

  return {
    lang,
    title: L(
      'Học viện VNEconomics · Đánh giá Năng lực số',
      'VNEconomics Academy · Digital Competence Assessment',
      'VNEconomics 学院 · 数字能力评估报告',
    ),
    subtitle: L(
      'Báo cáo Chẩn đoán Năng lực số & Lộ trình Phát triển Cá nhân (Chuẩn Thông tư 02/2025/TT-BGDĐT)',
      'Individual Digital Competence Diagnostic Report & Upskilling Roadmap (Circular 02/2025/TT-BGDDT)',
      '个人数字能力诊断报告与进阶学习路线图（依据第 02/2025/TT-BGDDT 号通告）',
    ),
    meta,
    blocks,
    footer: L(
      'Báo cáo được khởi tạo 100% cục bộ trên trình duyệt tại vneconomics.com/danh-gia-nang-luc-so/ — Không lưu trữ dữ liệu cá nhân trên máy chủ.',
      'Generated 100% locally in your browser at vneconomics.com/danh-gia-nang-luc-so/ — Zero server-side personal data retention.',
      '本报告于 vneconomics.com/danh-gia-nang-luc-so/ 在浏览器本地 100% 生成 — 网站服务器不保存任何个人数据。',
    ),
  };
}
