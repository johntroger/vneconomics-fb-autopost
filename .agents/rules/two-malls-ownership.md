---
trigger: always_on
---

# Ranh giới Phân công Hai Sàn (Sàn Công nghệ & Sàn AI Skills)

Theo phê duyệt của anh Trần Thanh Tùng ngày 09/12/2026 (chi tiết bàn giao trong `handoff/`):

1. **Claude Code sở hữu nội dung & độ chính xác dữ liệu** của Sàn Công nghệ (`/san-cong-nghe/`) và Sàn AI Skills (`/ai-skills/`):
   - `src/features/tech-mall/data/batch*.ts` (giá trị dữ liệu) và chỉ thêm import/gộp trong `techCatalogData.ts` khi có batch mới.
   - `src/features/skills/data/*.ts` (`makeInVneSkills.ts`, `openSourceSkills.ts`, `marketplaceFaqs.ts`, `skillsEnMap.ts`).
   - `src/data/techMall.zh.json`, `src/data/skills.zh.json` (khóa của các mục thuộc hai sàn). Không chạy lại `scripts/translate-skills-tech-zh.mjs` đè lên mục của Claude Code khi chưa có phiếu bàn giao.
   - `public/skill-packs/*.zip`.
   - `public/tech-seo-index.json`, `public/skills-seo-index.json` (chỉ sinh lại bằng script).

2. **Antigravity giữ nguyên quyền với mã nguồn & hạ tầng**:
   - `*.tsx`, `techTypes.ts`, phần types/helpers trong `aiSkillsData.ts`, `api/`, `scripts/`, `tests/`, `.github/`, `.agents/`, VNE Points, Admin CMS, deploy.

3. **Nguyên tắc phối hợp**:
   - Antigravity không tự ý sửa giá trị dữ liệu trong hai sàn khi chưa có phiếu bàn giao (trừ trường hợp lỗi làm build đỏ thì sửa tối thiểu và ghi rõ trong commit).
   - Khi cần bên kia xử lý, tạo phiếu trong thư mục `handoff/` theo mẫu `YYYY-MM-DD-<tu-ai>-den-<ai>-<chu-de>.md`.
