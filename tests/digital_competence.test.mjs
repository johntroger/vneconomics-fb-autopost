import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

const F = await import('../src/features/digital-competence/digitalCompetenceFramework.ts');
const Q = await import('../src/features/digital-competence/questionsPart2.ts');
const E = await import('../src/features/digital-competence/digitalCompetenceEngine.ts');
const R = await import('../src/features/digital-competence/digitalCompetenceReport.ts');
const Exporter = await import('../src/features/sim/report/reportExport.ts');

const LANGS = ['vi', 'en', 'zh'];
const VI_RE =
  /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđÀÁẠẢÃÂẦẤẬẨẪĂẰẮẶẲẴÈÉẸẺẼÊỀẾỆỂỄÌÍỊỈĨÒÓỌỎÕÔỒỐỘỔỖƠỜỚỢỞỠÙÚỤỦŨƯỪỨỰỬỮỲÝỴỶỸĐ]/;
const CJK_RE = /[\u4e00-\u9fff]/;

function assertPureL3(l3, context) {
  assert.ok(l3 && typeof l3.vi === 'string' && l3.vi.length > 0, `${context}: missing vi`);
  assert.ok(typeof l3.en === 'string' && l3.en.length > 0, `${context}: missing en`);
  assert.ok(typeof l3.zh === 'string' && l3.zh.length > 0, `${context}: missing zh`);

  assert.equal(CJK_RE.test(l3.vi), false, `${context} (vi has CJK): ${l3.vi}`);
  assert.equal(VI_RE.test(l3.en), false, `${context} (en has VN diacritic): ${l3.en}`);
  assert.equal(CJK_RE.test(l3.en), false, `${context} (en has CJK): ${l3.en}`);
  assert.equal(VI_RE.test(l3.zh), false, `${context} (zh has VN diacritic): ${l3.zh}`);
  assert.equal(CJK_RE.test(l3.zh), true, `${context} (zh missing CJK): ${l3.zh}`);
}

test('Circular 02/2025/TT-BGDDT framework covers exact 6 domains, 24 sub-competencies, 4 tiers and 8 levels', () => {
  assert.equal(F.COMPETENCE_DOMAINS.length, 6);
  assert.equal(F.SUB_COMPETENCIES.length, 24);
  assert.equal(F.PROFICIENCY_LEVELS.length, 8);
  assert.equal(F.LEARNER_PROFILES.length, 4);

  const expectedCounts = { D1: 3, D2: 6, D3: 4, D4: 4, D5: 4, D6: 3 };
  for (const dom of F.COMPETENCE_DOMAINS) {
    assertPureL3(dom.name, `domain ${dom.id} name`);
    assertPureL3(dom.shortName, `domain ${dom.id} shortName`);
    assertPureL3(dom.summary, `domain ${dom.id} summary`);
    const subs = F.SUB_COMPETENCIES.filter((s) => s.domainId === dom.id);
    assert.equal(subs.length, expectedCounts[dom.id], `Domain ${dom.id} sub-competency count`);
    assert.ok(dom.resources.length >= 3, `Domain ${dom.id} should map to >=3 VNEconomics resources`);
    for (const res of dom.resources) {
      assert.ok(res.url.startsWith('/'), `Resource url must be internal route: ${res.url}`);
      assertPureL3(res.title, res.id);
      assertPureL3(res.reason, `${res.id} reason`);
    }
  }

  for (const sub of F.SUB_COMPETENCIES) {
    assertPureL3(sub.name, `sub ${sub.code} name`);
    assertPureL3(sub.description, `sub ${sub.code} desc`);
    assertPureL3(sub.upgradeAction, `sub ${sub.code} upgradeAction`);
    for (const tierId of ['foundation', 'intermediate', 'advanced', 'specialized']) {
      assertPureL3(sub.tierDescriptors[tierId], `sub ${sub.code} tier ${tierId}`);
    }
  }

  for (const lv of F.PROFICIENCY_LEVELS) {
    assertPureL3(lv.codeLabel, `level ${lv.level}`);
    assertPureL3(lv.autonomyAnchor, `level ${lv.level} anchor`);
    assertPureL3(lv.summary, `level ${lv.level} summary`);
  }

  assert.ok(F.DIGITAL_COMPETENCE_FAQS.length >= 5, 'Should include FAQ on non-right/wrong diagnostic principle');
  for (let i = 0; i < F.DIGITAL_COMPETENCE_FAQS.length; i++) {
    assertPureL3(F.DIGITAL_COMPETENCE_FAQS[i].q, `faq ${i} q`);
    assertPureL3(F.DIGITAL_COMPETENCE_FAQS[i].a, `faq ${i} a`);
  }
});

test('Question bank has 48 unique trilingual scenarios (24 core + 24 deep) with balanced shuffled options', () => {
  const bank = Q.DIGITAL_COMPETENCE_QUESTIONS;
  assert.equal(bank.length, 48);
  assert.equal(new Set(bank.map((q) => q.id)).size, 48);

  for (const sub of F.SUB_COMPETENCIES) {
    const subQs = bank.filter((q) => q.competencyCode === sub.code);
    assert.equal(subQs.length, 2, `Competency ${sub.code} must have 2 questions`);
    assert.equal(subQs.filter((q) => q.slot === 'core').length, 1);
    assert.equal(subQs.filter((q) => q.slot === 'deep').length, 1);
  }

  // Ràng buộc nguyên tắc Tự chẩn đoán: Câu hỏi không dùng giọng văn thi trắc nghiệm Đúng/Sai ("cách nào tốt nhất / chuẩn mực nhất / chính xác nhất")
  const EXAM_VI_RE =
    /(tốt nhất|chuẩn mực nhất|chính xác nhất|đúng đắn nhất|an toàn nhất|khoa học nhất|chặt chẽ nhất|hiệu quả nhất)\s*\?$/i;
  const EXAM_EN_RE =
    /(which (approach|practice|explanation|analysis|workflow) (is |works )?(best|safest|most accurate|most systematic|soundest)|most rigorous verification workflow)\s*\?$/i;
  const EXAM_ZH_RE = /(哪种.{0,10}最(准确|安全|科学|规范|有效|严谨))\s*[？?]$/;

  for (const q of bank) {
    assertPureL3(q.scenario, `${q.id} scenario`);
    assertPureL3(q.rationale, `${q.id} rationale`);
    assert.equal(EXAM_VI_RE.test(q.scenario.vi.trim()), false, `${q.id} (vi exam-style stem): ${q.scenario.vi}`);
    assert.equal(EXAM_EN_RE.test(q.scenario.en.trim()), false, `${q.id} (en exam-style stem): ${q.scenario.en}`);
    assert.equal(EXAM_ZH_RE.test(q.scenario.zh.trim()), false, `${q.id} (zh exam-style stem): ${q.scenario.zh}`);
    assert.equal(q.options.length, 4);
    const weights = q.options.map((o) => o.tierWeight).sort();
    assert.deepEqual(weights, [1, 2, 3, 4], `${q.id} must have tierWeights 1..4`);
    for (const opt of q.options) {
      assertPureL3(opt.text, `${q.id} weight ${opt.tierWeight}`);
    }
  }

  // Kiểm tra chế độ Nhanh (24 câu) & Chuyên sâu (48 câu) và phân phối xáo trộn đáp án bậc 4 đều ở A/B/C/D
  assert.equal(E.buildAssessmentQuestions('quick', 123).length, 24);
  assert.equal(E.buildAssessmentQuestions('deep', 123).length, 48);

  const topOptionPositions = [0, 0, 0, 0];
  for (let seed = 1; seed <= 40; seed++) {
    const session = E.buildAssessmentQuestions('deep', seed * 9973);
    for (const q of session) {
      const idx4 = q.options.findIndex((o) => o.tierWeight === 4);
      topOptionPositions[idx4] += 1;
    }
  }
  const totalChecked = topOptionPositions.reduce((a, b) => a + b, 0);
  for (const count of topOptionPositions) {
    const share = count / totalChecked;
    assert.ok(share > 0.19 && share < 0.31, `Shuffled top option distribution skewed: ${topOptionPositions.join(',')}`);
  }
});

test('Scoring engine covers Levels 1..8, enforces calibration guardrail, and builds 30-60-90 roadmap + exports', () => {
  const deepQs = E.buildAssessmentQuestions('deep', 2027);

  // 1) Toàn bộ chọn phương án bậc 1 + tự chủ Bậc 1 -> Xếp Bậc 1 (Cơ bản)
  const lowAnswers = {};
  const lowAutonomy = {};
  for (const q of deepQs) lowAnswers[q.id] = q.options.findIndex((o) => o.tierWeight === 1);
  for (const s of F.SUB_COMPETENCIES) lowAutonomy[s.code] = 1;
  const lowEval = E.evaluateDigitalCompetence({
    mode: 'deep',
    profileId: 'undergrad',
    questions: deepQs,
    answers: lowAnswers,
    autonomyRatings: lowAutonomy,
  });
  assert.equal(lowEval.overallLevel, 1);
  assert.equal(lowEval.overallTier, 'foundation');
  assert.equal(lowEval.meetsOverallTarget, false);

  // 2) Trần kiểm chứng khách quan: làm tình huống bậc 1 nhưng tự khai tự chủ Bậc 8 -> Không thể vọt lên Nâng cao/Chuyên sâu
  const inflatedAutonomy = {};
  for (const s of F.SUB_COMPETENCIES) inflatedAutonomy[s.code] = 8;
  const guardedEval = E.evaluateDigitalCompetence({
    mode: 'deep',
    profileId: 'undergrad',
    questions: deepQs,
    answers: lowAnswers,
    autonomyRatings: inflatedAutonomy,
  });
  assert.ok(guardedEval.overallLevel <= 2, `Expected guardrail <= Level 2, got ${guardedEval.overallLevel}`);
  assert.equal(guardedEval.calibrationSummary.overestimatedCount, 24);

  // 3) Toàn bộ chọn phương án bậc 4 + tự chủ Bậc 8 -> Xếp Bậc 8 (Chuyên sâu)
  const highAnswers = {};
  for (const q of deepQs) highAnswers[q.id] = q.options.findIndex((o) => o.tierWeight === 4);
  const highEval = E.evaluateDigitalCompetence({
    mode: 'deep',
    profileId: 'postgrad_faculty',
    questions: deepQs,
    answers: highAnswers,
    autonomyRatings: inflatedAutonomy,
  });
  assert.equal(highEval.overallLevel, 8);
  assert.equal(highEval.overallTier, 'specialized');
  assert.equal(highEval.meetsOverallTarget, true);
  assert.equal(highEval.roadmap.length, 3);
  assert.ok(highEval.recommendedResources.length >= 12);

  // 4) Kiểm tra xuất báo cáo HTML, Word (.docx) và Excel (.xlsx) trên cả 3 ngôn ngữ
  for (const lang of LANGS) {
    const doc = R.buildDigitalCompetenceReportDoc(
      lowEval,
      {
        fullName: 'Nguyen Van A',
        organization: 'Khoa Kinh te so',
        personalGoal: 'Dat Bac 5 trong hoc ky toi',
        aiAdvice: { text: '1) Can bang 6 mien.\n\n2) Uu tien an toan du lieu.', model: 'gemini-2.5-flash' },
      },
      lang,
    );
    const html = Exporter.toHtml(doc, 'test-report');
    assert.ok(html.includes('<!DOCTYPE html>') && html.includes('data:image/svg+xml'));
    assert.ok(html.includes('Nguyen Van A'));

    const docxBytes = Exporter.toDocx(doc, [null, null]);
    assert.ok(docxBytes.byteLength > 2000, `DOCX bytes too small for ${lang}`);
    // Chữ ký tệp ZIP PK\x03\x04
    assert.equal(docxBytes[0], 0x50);
    assert.equal(docxBytes[1], 0x4b);

    const xlsxBytes = Exporter.toXlsx(doc);
    assert.ok(xlsxBytes.byteLength > 2000, `XLSX bytes too small for ${lang}`);
    assert.equal(xlsxBytes[0], 0x50);
    assert.equal(xlsxBytes[1], 0x4b);
  }
});

test('Zero website storage guarantee & Academy navigation / SSR / Sitemap integration', () => {
  const dcDir = path.join(ROOT, 'src', 'features', 'digital-competence');
  for (const file of fs.readdirSync(dcDir)) {
    const src = fs.readFileSync(path.join(dcDir, file), 'utf8');
    // Bỏ chú thích trước khi quét API lưu trữ trình duyệt
    const codeOnly = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    assert.doesNotMatch(codeOnly, /\blocalStorage\b/, `${file} must NOT use localStorage`);
    assert.doesNotMatch(codeOnly, /\bsessionStorage\b/, `${file} must NOT use sessionStorage`);
    assert.doesNotMatch(codeOnly, /\bindexedDB\b/, `${file} must NOT use indexedDB`);
  }

  assert.match(read('src/App.tsx'), /path="\/danh-gia-nang-luc-so\/\*"/);
  assert.match(read('src/core/ui/Header.tsx'), /\/danh-gia-nang-luc-so\//);
  assert.match(read('src/core/ui/MobileMenuDrawer.tsx'), /\/danh-gia-nang-luc-so\//);
  assert.match(read('src/features/academy/AcademyPage.tsx'), /\/danh-gia-nang-luc-so\//);
  assert.match(read('api/ssr_render.php'), /'danh-gia-nang-luc-so'/);
  assert.match(read('api/llms.php'), /vneconomics\.com\/danh-gia-nang-luc-so\//);

  const sitemap = read('api/sitemap.php');
  assert.equal(sitemap.split("'/danh-gia-nang-luc-so/'").length - 1, 2, 'Must appear in localizedRoutes and corePaths in sitemap.php');

  // Kiểm tra văn bản gốc Thông tư 02/2025/TT-BGDĐT đã lưu trong public/vbpl và gắn link tải về trên giao diện
  assert.equal(F.CIRCULAR_02_2025_DOC_URL, '/vbpl/thong-tu-02-2025-tt-bgddt-khung-nang-luc-so.docx');
  const circularDiskPath = path.join(ROOT, 'public', F.CIRCULAR_02_2025_DOC_URL.replace(/^\//, ''));
  assert.ok(fs.existsSync(circularDiskPath), 'Official Circular 02/2025/TT-BGDDT file must exist in public/vbpl');
  const circularBuf = fs.readFileSync(circularDiskPath);
  assert.ok(circularBuf.byteLength > 50_000, 'Official Circular docx must be non-empty full text');
  assert.equal(circularBuf[0], 0x50);
  assert.equal(circularBuf[1], 0x4b);
  assert.match(read('src/features/digital-competence/DigitalCompetencePage.tsx'), /CIRCULAR_02_2025_DOC_URL/);
});
