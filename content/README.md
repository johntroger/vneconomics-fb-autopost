# Quy trình bàn giao bài 3 ngôn ngữ VI / EN / ZH (content/incoming)

Codex **chỉ ghi vào `content/incoming/<slug>/`**. Antigravity sở hữu `scripts/`, `api/`, `.github/`, `src/` và các file catalog/sitemap. Không sửa `src/data/catalog*.json` bằng tay: pipeline tự cập nhật lúc build.

## Cấu trúc một gói

```
content/incoming/<slug>/
  meta.json          # metadata (schema bên dưới)
  body.vi.html       # thân bài tiếng Việt (HTML sạch, cấm chữ Hán/CJK)
  body.en.html       # thân bài tiếng Anh (100% Tiếng Anh, cấm tiếng Việt & chữ Hán/CJK)
  body.zh.html       # thân bài tiếng Trung Giản thể (简体中文, cấm tiếng Việt)
  images/<slug>-<mô-tả>.webp|jpg|png
```
Mẫu hoàn chỉnh: `content/incoming/mau-bai-viet-vne-template/` (status `draft`, thư mục bắt đầu bằng `_` hoặc status khác `ready` sẽ không được xuất bản).

## Cổng xuất bản
| `status` | Ý nghĩa |
|---|---|
| `draft` | Đang làm. Pipeline **bỏ qua hoàn toàn**. |
| `ready` | Sẵn sàng. Bị kiểm tra nghiêm ngặt; **lỗi ở bất kỳ gói ready nào sẽ làm build đỏ, không deploy**. |
| `archived` | Bỏ qua (không xoá bài đã lên web; gỡ bài cần yêu cầu Antigravity). |

Bài `ready` luôn được build lại mỗi lần push (cần thiết vì nhánh `production` bị ghi đè hoàn toàn). Vì vậy **đừng xoá thư mục bài đã xuất bản**.

## meta.json
| Trường | Kiểu | Quy tắc |
|---|---|---|
| `schema_version` | int | `1` |
| `status` | string | `draft`/`ready`/`archived` |
| `slug` | string | `a-z0-9-`, trùng tên thư mục, không trùng bài cũ |
| `pillar_slug` | string | **Đúng 1 trong 8**: `kinh-te-so`, `blockchain-tai-san-so`, `ai-cong-nghe`, `digital-marketing`, `nghien-cuu-khoa-hoc`, `tin-kinh-te-viet-nam` (xem `content/TIN_KINH_TE_VN_SPEC.md`), `tin-tai-san-so` (xem `content/TIN_TAI_SAN_SO_SPEC.md`), `tin-tri-tue-nhan-tao` (xem `content/TIN_AI_SPEC.md`) |
| `published_at` | string | ISO 8601 có múi giờ, vd `2026-11-28T08:00:00+07:00`. Quyết định thư mục ảnh `YYYY/MM` |
| `reading_minutes` | int | 1–60 |
| `title`, `excerpt`, `tldr` | `{vi,en,zh}` string | title 10–110; excerpt 40–320; tldr 40–500 ký tự (bản `zh` tính theo tỷ lệ độ dài chữ Hán) |
| `seo.title` | `{vi,en,zh}` string | ≤ 70 ký tự (không tự thêm đuôi thương hiệu) |
| `seo.description` | `{vi,en,zh}` string | 50–170 ký tự |
| `featured_image` | `{file, alt:{vi,en,zh}, caption:{vi,en,zh}}` | `file` nằm trong `images/` |
| `images[]` | cùng cấu trúc như `featured_image` | mọi ảnh trong thân bài phải khai báo ở đây |
| `faq` (tuỳ chọn) | `{vi:[{q,a}], en:[{q,a}], zh:[{q,a}]}` | cả 3 ngôn ngữ phải có **cùng số câu** |
| `citations` | `{vi:[…], en:[…], zh:[…]}` | ≥ 1 nguồn, cả 3 ngôn ngữ phải có **cùng số lượng và cùng thứ tự**. Mỗi nguồn: `title`, `publisher`, `url` (https), `accessed_at` (`YYYY-MM-DD`), `published_at` (tuỳ chọn, `YYYY[-MM[-DD]]`) |
| `quiz` (bắt buộc cho bài mới) | `{vi:{prompt,options,correctIndex,explanation,diagnosticTag}, en:{...}, zh:{...}}` | Câu hỏi trắc nghiệm 4 đáp án tóm tắt bài viết (dùng cho Read-to-Earn `+10 VNE` & Đấu trường Luyện tập). `options` gồm đúng 4 chuỗi, `correctIndex` từ `0`–`3`, `diagnosticTag` thuộc `nham-lan-khai-niem` \| `bay-ky-thuat` \| `ngu-canh-vi-mo` \| `ao-giac-ai`. Phải tuân thủ Language Purity Matrix cho cả `vi`, `en`, `zh`. |
| `allow_overwrite_legacy` | bool, tuỳ chọn | Chỉ khi cố ý ghi đè bài cũ cùng slug |

## Quy tắc HTML, Ảnh & Language Purity Matrix
- Ảnh trong thân bài: `<img src="images/<file>" alt="…">` (đường dẫn tương đối, **có alt**). Pipeline đổi thành `/wp-content/uploads/YYYY/MM/<file>`. Không hotlink ảnh ngoài.
- Tên ảnh phải bắt đầu bằng `<slug>-`, chữ thường (tránh đụng tên giữa các bài). Tối đa 600 KB/ảnh.
- Caption lấy từ `<figcaption>` trong body và/hoặc `meta.images[].caption`; **cả 3 thân bài `body.vi.html`, `body.en.html`, `body.zh.html` phải dùng cùng bộ ảnh**.
- Cấm `<script>`, `<iframe>`, `<style>`, `style=`, `on*=`, `javascript:`, `<h1>`. Liên kết dùng `https://`.
- **Language Purity Matrix** (bắt buộc cho thân bài và mọi trường `{vi, en, zh}` kể cả `alt`, `caption`, `faq`, `citations`, `quiz`):
  - `vi` (nhánh `/`): Tiếng Việt, được phép giữ thuật ngữ chuyên ngành Tiếng Anh; **cấm** ký tự chữ Hán / CJK (`[\u4e00-\u9fff]`).
  - `en` (nhánh `/en/`): Tiếng Anh **100%**; **cấm** ký tự có dấu tiếng Việt (kể cả `đ/Đ`) và **cấm** ký tự chữ Hán / CJK.
  - `zh` (nhánh `/zh/`): Tiếng Trung **Giản thể** (`简体中文`, bắt buộc chứa chữ Hán), được phép giữ thuật ngữ chuyên ngành Tiếng Anh; **cấm** ký tự tiếng Việt.

## Kiểm tra trước khi commit
```
node scripts/publish-incoming.mjs --check                   # chỉ các gói ready
node scripts/publish-incoming.mjs --check --include-drafts  # kiểm cả bản nháp
node --test tests/content_pipeline.test.mjs tests/trilingual.test.mjs
```
Chỉ commit file dưới `content/incoming/<slug>/` của bài mình. Đổi `status` thành `ready` ở commit cuối cùng khi bài đã qua kiểm tra.

## Điều pipeline làm khi push `main`/`master`
1. `--apply`: ghi `public/posts-content/<slug>.json`, `<slug>.en.json`, `<slug>.zh.json` (và đồng bộ `public/posts-content/article-quizzes.json` nếu có `quiz`), chép ảnh vào `public/wp-content/uploads/YYYY/MM/`, upsert theo slug vào `catalog.json`, `catalog.en.json`, `catalog.zh.json` (phục vụ các nhánh URL `/`, `/en/`, `/zh/`), xuất payload MySQL.
2. Build Vite → đẩy nhánh `production` → gọi webhook Plesk.
3. `scripts/import-incoming.mjs`: chờ bài/ảnh có trên site, gọi `POST /api/content_import.php` (upsert bảng `posts` theo slug), rồi kiểm tra `/post-sitemap.xml` chứa slug. Chạy lại không tạo bài trùng.

## Cấu hình phía server/GitHub (Antigravity điều phối, không commit bí mật)
- GitHub Secrets: `PLESK_GIT_WEBHOOK_URL` (**chưa xác nhận đã đặt**), `VNE_ADMIN_TOKEN` (cùng giá trị `security.admin_token` trong `api/config.php` trên server).
- Thiếu `VNE_ADMIN_TOKEN` thì bước 3 bị bỏ qua: bài lên bản tĩnh nhưng chưa vào MySQL/sitemap.
- Điều phối triển khai thử/production do Antigravity; Codex không push nhánh `production`.
