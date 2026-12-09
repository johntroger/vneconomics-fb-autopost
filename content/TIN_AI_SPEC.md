# Tiêu chuẩn Sản xuất Bài viết & Biểu đồ — Chuyên mục "Bản tin Trí tuệ nhân tạo" (Dành cho Codex)

Tài liệu này là **bộ quy chuẩn chính thức** để Codex sản xuất các gói bài tổng hợp **Bản tin Trí tuệ nhân tạo (AI)** hàng ngày và định kỳ theo 4 chu kỳ: **Ngày (`daily`)**, **Tuần (`weekly`)**, **Tháng (`monthly`)**, **Năm (`yearly`)**.

Gói mẫu chuẩn có sẵn tại: `content/incoming/mau-tin-ai-template/` (`status: "draft"`).

---

## 1. Phạm vi Ghi tệp của Codex
- Codex **chỉ ghi** vào `content/incoming/<slug>/`.
- Không sửa `src/`, `api/`, `scripts/`, `migrations/` hay `src/data/catalog*.json`.
- Mỗi bài bắt buộc có đủ 3 ngôn ngữ (`vi`, `en`, `zh`) tuân thủ nghiêm ngặt **Language Purity Matrix** trong `content/README.md`.

---

## 2. Quy ước Chu kỳ, `period_key` & Slug (Bắt buộc 1 kỳ – 1 bài chuẩn)

| Chu kỳ (`news_meta.cadence`) | Định dạng `period_key` | Quy ước `slug` | Số biểu đồ tối thiểu | Độ dài khuyến nghị |
|---|---|---|---|---|
| `daily` | `YYYY-MM-DD` (vd `2026-12-09`) | `tin-ai-ngay-YYYY-MM-DD` | **≥ 1** | 600–1.000 từ |
| `weekly` | `YYYY-Www` chuẩn ISO (vd `2026-W50`) | `tin-ai-tuan-50-2026` | **≥ 2** | 1.200–1.800 từ |
| `monthly` | `YYYY-MM` (vd `2026-12`) | `tin-ai-thang-12-2026` | **≥ 3** | 1.800–2.800 từ |
| `yearly` | `YYYY` (vd `2026`) | `toan-canh-ai-nam-2026` | **≥ 4** | 3.000–5.000 từ |

> Pipeline sẽ **từ chối build** nếu có 2 gói `ready` của cùng chuyên mục `tin-tri-tue-nhan-tao` trùng cặp `(cadence, period_key)`. Nếu cần cập nhật số liệu cho một kỳ đã có, hãy sửa trực tiếp gói của kỳ đó.

---

## 3. Cấu trúc `news_meta` trong `meta.json`

Đặt `pillar_slug: "tin-tri-tue-nhan-tao"` và bổ sung khối `news_meta`:

- `cadence`: `"daily" | "weekly" | "monthly" | "yearly"`
- `period_key`: khớp định dạng bảng trên.
- `period_range`: `{ "from": "YYYY-MM-DD", "to": "YYYY-MM-DD" }` (`from <= to`).
- `focus_tags`: mảng 1–4 nhãn thuộc danh sách sau:
  - `mo-hinh-nen-tang` (Mô hình Nền tảng & LLM)
  - `ai-agent-tu-dong-hoa` (AI Agent & Tự động hóa)
  - `ha-tang-chip-compute` (Hạ tầng GPU, Chip & Compute)
  - `dau-tu-thi-truong-ai` (Đầu tư, M&A & Thị trường AI)
  - `ai-doanh-nghiep-ung-dung` (Ứng dụng AI Doanh nghiệp)
  - `ai-ma-nguon-mo-nghien-cuu` (AI Mã nguồn mở & Nghiên cứu)
  - `phap-ly-an-toan-ai` (Pháp lý & An toàn AI)
- `kpi_strip`: mảng 2–6 chỉ số AI nổi bật trong kỳ, mỗi phần tử:
  - `label`: `{ "vi": "...", "en": "...", "zh": "..." }` (2–50 ký tự)
  - `value`: chuỗi số liệu gọn (vd `"$0.40/1M"`, `"1,385 Elo"`, `"$4.2B"`, `"128K tok/s"`)
  - `change`: tùy chọn chuỗi hoặc `{vi, en, zh}` (vd `"-35% MoM"`, `"+18 pts"`)
  - `trend`: `"up" | "down" | "neutral"`

---

## 4. Tiêu chuẩn Biểu đồ Khai báo JSON (`charts[]` + Thẻ neo HTML)

Codex **không** tự nhúng `<svg>`, `<canvas>`, `<script>`, `<style>` hay xuất ảnh biểu đồ chứa chữ. Thay vào đó:

1. Khai báo số liệu chuẩn trong `meta.json -> charts[]`:
   - `id`: slug chữ thường (vd `"so-sanh-chi-phi-inference-va-benchmark"`).
   - `type`: `"line" | "area" | "bar" | "grouped_bar" | "stacked_bar" | "combo" | "horizontal_bar" | "donut"`.
   - `title`, `unit`, `source`: bắt buộc đủ `{ vi, en, zh }`.
   - `subtitle`: tùy chọn `{ vi, en, zh }`.
   - `x_labels`: `{ vi: [...], en: [...], zh: [...] }`, tối thiểu 2 nhãn, cùng độ dài ở cả 3 ngôn ngữ.
   - `series`: mảng chuỗi số liệu:
     - `name`: `{ vi, en, zh }`
     - `style`: `"bar" | "line"` (dùng cho `combo`)
     - `axis`: `"left" | "right"` (tùy chọn trục Y kép)
     - `values`: mảng số `number` thuần (hoặc `null` nếu khuyết), **bắt buộc khớp độ dài `x_labels`**. Không dùng chuỗi có dấu `%` hay đơn vị trong `values`.
   - `reference_line`: tùy chọn `{ "value": number, "label": { vi, en, zh } }`.
   - `as_of`: ngày chốt số liệu `YYYY-MM-DD`.

2. Đặt thẻ neo vào đúng vị trí phân tích trong **cả 3 file** `body.vi.html`, `body.en.html`, `body.zh.html`:
```html
<figure data-vne-chart="so-sanh-chi-phi-inference-va-benchmark"></figure>
```

---

## 5. Nguồn Dữ liệu & Kiểm định trước khi Commit

- Ưu tiên nguồn dữ liệu cấp 1 & định lượng minh bạch: Artificial Analysis (`artificialanalysis.ai`), Epoch AI (`epoch.ai`), LMSYS / Chatbot Arena (`lmarena.ai`), Stanford HAI AI Index, Hugging Face Open LLM Leaderboard, arXiv (`arxiv.org`), OpenAI / Anthropic / Google DeepMind / Meta AI / NVIDIA official announcements, Crunchbase / PitchBook, EU AI Office / NIST AI RMF / Bộ KH&CN Việt Nam.
- Bắt buộc chạy lệnh kiểm tra trước khi chuyển `status` sang `"ready"`:

```bash
node scripts/publish-incoming.mjs --check --include-drafts
node --test tests/content_pipeline.test.mjs tests/trilingual.test.mjs
```
