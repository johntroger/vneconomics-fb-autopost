<?php
/**
 * Ảnh bìa dự phòng cho bài viết chưa có ảnh: chọn 1 trong 3 hình của chuyên mục theo slug.
 * Phải cho cùng kết quả với postCoverUrl trong src/core/data/media.ts (tests/post_covers.test.mjs kiểm).
 */
declare(strict_types=1);

const VNE_COVER_PILLARS = [
    'kinh-te-so', 'blockchain-tai-san-so', 'ai-cong-nghe', 'digital-marketing', 'nghien-cuu-khoa-hoc',
    'tin-kinh-te-viet-nam', 'tin-tai-san-so', 'tin-tri-tue-nhan-tao',
];

function vnePostCover(?string $image, string $slug, ?string $pillar): string {
    $image = trim((string)$image);
    if ($image !== '' && !str_ends_with($image, '/logo-vneconomics.png')) return $image;
    $pillar = in_array($pillar, VNE_COVER_PILLARS, true) ? $pillar : 'kinh-te-so';
    $sum = $slug === '' ? 0 : array_sum(unpack('C*', $slug));
    return "/post-covers/chuyen-muc-{$pillar}-" . ($sum % 3 + 1) . '.webp';
}
