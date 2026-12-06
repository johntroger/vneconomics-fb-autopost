# Tiêu chuẩn Sản xuất Bài viết & Biểu đồ — Chuyên mục "Tin tức Kinh tế Việt Nam" (Dành cho Codex)

Tài liệu này là **bộ quy chuẩn chính thức** để Codex sản xuất các gói bài tổng hợp **Tin tức Kinh tế Việt Nam** theo 4 chu kỳ: **Ngày (`daily`)**, **Tuần (`weekly`)**, **Tháng (`monthly`)**, **Năm (`yearly`)**.

Gói mẫu chuẩn có sẵn tại: `content/incoming/mau-tin-kinh-te-vn-template/` (`status: "draft"`).

---

## 1. Phạm vi Ghi tệp của Codex
- Codex **chỉ ghi** vào `content/incoming/<slug>/`.
- Không sửa `src/`, `api/`, `scripts/`, `migrations/` hay `src/data/catalog*.json`.
- Mỗi bài bắt buộc có đủ 3 ngôn ngữ (`vi`, `en`, `zh`) tuân thủ nghiêm ngặt **Language Purity Matrix** trong `content/README.md`.

---

## 2. Quy ước Chu kỳ, `period_key` & Slug (Bắt buộc 1 kỳ – 1 bài chuẩn)

| Chu kỳ (`news_meta.cadence`) | Định dạng `period_key` | Quy ước `slug` | Số biểu đồ tối thiểu | Độ dài khuyến nghị |
|---|---|---|---|---|
| `daily` | `YYYY-MM-DD` (vd `2026-12-06`) | `kinh-te-viet-nam-ngay-YYYY-MM-DD` | **≥ 1** | 600–1.000 từ |
| `weekly` | `YYYY-Www` chuẩn ISO (vd `2026-W49`) | `kinh-te-viet-nam-tuan-49-2026` | **≥ 2** | 1.200–1.800 từ |
| `monthly` | `YYYY-MM` (vd `2026-11`) | `kinh-te-viet-nam-thang-11-2026` | **≥ 3** | 1.800–2.800 từ |
| `yearly` | `YYYY` (vd `2026`) | `toan-canh-kinh-te-viet-nam-nam-2026` | **≥ 4** | 3.000–5.000 từ |

> Pipeline sẽ **từ chối build** nếu có 2 gói `ready` trùng cặp `(cadence, period_key)`. Nếu cần cập nhật số liệu cho một kỳ đã có, hãy sửa trực tiếp gói của kỳ đó.

---

## 3. Cấu trúc `news_meta` trong `meta.json`

Đặt `pillar_slug: "tin-kinh-te-viet-nam"` và bổ sung khối `news_meta`:

- `cadence`: `"daily" | "weekly" | "monthly" | "yearly"`
- `period_key`: khớp định dạng bảng trên.
- `period_range`: `{ "from": "YYYY-MM-DD", "to": "YYYY-MM-DD" }` (`from <= to`).
- `focus_tags`: mảng 1–4 nhãn thuộc danh sách sau:
  - `vi-mo-gdp` (Tăng trưởng & GDP)
  - `tien-te-ngan-hang` (Tiền tệ & Ngân hàng)
  - `lam-phat-gia-ca` (Lạm phát & Giá cả)
  - `thuong-mai-fdi` (Thương mại & FDI)
  - `tai-khoa-dau-tu-cong` (Tài khóa & Đầu tư công)
  - `chung-khoan-bds` (Chứng khoán & BĐS)
  - `doanh-nghiep-chinh-sach` (Doanh nghiệp & Chính sách)
- `kpi_strip`: mảng 2–6 chỉ số vĩ mô nổi bật, mỗi phần tử:
  - `label`: `{ "vi": "...", "en": "...", "zh": "..." }` (2–50 ký tự)
  - `value`: chuỗi số liệu gọn (vd `"+3.42%"`, `"24.3B USD"`, `"25,450 VND"`)
  - `change`: tùy chọn chuỗi hoặc `{vi, en, zh}` (vd `"+0.18 đ%"`)
  - `trend`: `"up" | "down" | "neutral"`

---

## 4. Tiêu chuẩn Biểu đồ Khai báo JSON (`charts[]` + Thẻ neo HTML)

Codex **không** tự nhúng `<svg>`, `<canvas>`, `<script>`, `<style>` hay xuất ảnh biểu đồ chứa chữ. Thay vào đó:

1. Khai báo số liệu chuẩn trong `meta.json -> charts[]`:
   - `id`: slug chữ thường (vd `"cpi-va-lam-phat-loi-2026"`).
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
<figure data-vne-chart="cpi-va-lam-phat-loi-2026"></figure>
```

---

## 5. Nguồn Dữ liệu & Kiểm định trước khi Commit

- Ưu tiên nguồn gốc cấp 1: Cục Thống kê (`gso.gov.vn` / `nso.gov.vn`), Ngân hàng Nhà nước (`sbv.gov.vn`), Bộ Tài chính (`mof.gov.vn`), Cục Hải quan (`customs.gov.vn`), Bộ Công Thương (`moit.gov.vn`), HOSE/HNX, World Bank, IMF, ADB, S&P Global.
- Bắt buộc chạy lệnh kiểm tra trước khi chuyển `status` sang `"ready"`:

```bash
node scripts/publish-incoming.mjs --check --include-drafts
node --test tests/content_pipeline.test.mjs tests/trilingual.test.mjs
```
