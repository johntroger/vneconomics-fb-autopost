---
trigger: always_on
---

# Quy tắc Tự động Đồng bộ Git & Deploy Plesk

Sau khi hoàn thành tác vụ lập trình và đã xác minh đạt (`npm run typecheck`, `npm test` — và dọn thư mục tạm `dist/` nếu có chạy build local):
1. Kiểm tra `git status` để chắc chắn không đưa nhầm file tạm, file bí mật (`.env`, `api/config.php`) hoặc thay đổi ngoài phạm vi tác vụ. Không stage các tệp thuộc phạm vi sở hữu của Claude Code (`src/features/tech-mall/**`, `src/features/skills/**`, `tests/tech-mall.test.mjs`, `tests/ai-skills.test.mjs`, `src/data/techMall.zh.json`, `src/data/skills.zh.json`, `src/data/tech-search-index.json`, `public/skill-packs/*.zip`, `public/tech-seo-index.json`, `public/skills-seo-index.json`) trừ khi có phiếu bàn giao trong `handoff/` hoặc sửa tối thiểu khi build đỏ.
2. Stage các tệp thuộc tác vụ hiện tại, tạo commit rõ ràng theo chuẩn Conventional Commits (ví dụ `feat(...)`, `fix(...)`), chạy `git pull --rebase origin main`, rồi chạy `git push origin main` để kích hoạt workflow `.github/workflows/deploy-plesk.yml` tự động đẩy lên Plesk qua FTPS.
3. Chỉ bỏ qua bước push nếu người dùng yêu cầu rõ là chỉ sửa thử nghiệm ở local hoặc nếu kiểm thử/build đang thất bại.
