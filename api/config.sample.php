<?php
/**
 * MẪU CẤU HÌNH HỆ THỐNG TỰ ĐỘNG ĐĂNG BÀI FACEBOOK - VNECONOMICS
 *
 * Hướng dẫn:
 * 1. Sao chép file này thành api/config.php (hoặc đặt config.php ở thư mục cha ngoài httpdocs trên Plesk).
 * 2. Điền thông tin MySQL từ Plesk.
 * 3. Điền Facebook Page ID & Never-Expiring Page Access Token.
 * 4. Điền Gemini API Key (trả phí) để tự động viết lại bài chuẩn Facebook.
 * 5. Không commit api/config.php lên Git.
 */

defined('VNE_APP') or die('Truy cập trực tiếp bị từ chối.');

return [
    'db' => [
        'host'     => 'localhost',
        'port'     => 3306,
        'database' => 'vneconomics_autopost',
        'username' => 'vne_user',
        'password' => 'MAT_KHAU_DB_MANH',
        'charset'  => 'utf8mb4'
    ],
    'security' => [
        'admin_token'          => 'THAY_BANG_CHUOI_ADMIN_TOKEN_32_KY_TU',
        'cron_secret'          => 'vne_fb_cron_2026_secret_key',
        'download_hmac_secret' => 'THAY_BANG_CHUOI_HMAC_BI_MAT_64_KY_TU',
        'cors_allowed_origins' => ['https://vneconomics.com', 'https://www.vneconomics.com'],
        'admin_firebase_uids'  => [], // Danh sách Firebase UID có quyền admin
        'admin_emails'         => ['tranthanhtung37@gmail.com'], // Super Admin Google Email được xác thực qua Firebase
    ],
    'firebase' => [
        'project_id' => 'YOUR_FIREBASE_PROJECT_ID'
    ],
    // Tùy chọn. Mặc định sao lưu vào thư mục vne-backups cạnh thư mục web.
    // 'ops' => ['backup_dir' => '/duong/dan/ngoai/web'],
    'turnstile' => [
        'enabled'    => false,
        'secret_key' => 'YOUR_CLOUDFLARE_TURNSTILE_SECRET_KEY'
    ],
    'web3' => [
        'testnet_only'             => true,
        'evm_certificate_contract' => '',
        'evm_defi_vault_contract'  => '',
        'cardano_network'          => 'preprod'
    ],
    'facebook' => [
        'enabled'           => false, // Đặt true khi đã điền page_id và page_access_token thật (false = chế độ SIMULATED để test)
        'page_id'           => 'YOUR_FACEBOOK_PAGE_ID',
        'page_access_token' => 'YOUR_NEVER_EXPIRING_PAGE_ACCESS_TOKEN',
        'graph_version'     => 'v21.0'
    ],
    'telegram' => [
        'enabled'              => false, // Đặt true khi đã điền bot_token và chat_id thật
        'bot_token'            => 'YOUR_TELEGRAM_BOT_TOKEN',
        'chat_id'              => 'YOUR_TELEGRAM_GROUP_CHAT_ID', // Ví dụ: -1001234567890
        'message_thread_id'    => null, // Tùy chọn: ID Topic nếu Group bật Forum (hoặc mảng ['vneconomics' => 12, 'marketing2student' => 34])
        'disable_notification' => false,
        'timeout'              => 20
    ],
    'gemini' => [
        'api_key'         => 'YOUR_GEMINI_API_KEY',
        // Các model khả dụng hiện tại: gemini-4-hydrogen (khuyên dùng), gemini-4-argon, gemini-4-carbon, gemini-3.8-flash, gemini-3.5-flash-lite
        'model'           => 'gemini-4-hydrogen',
        'fallback_models' => ['gemini-3.8-flash', 'gemini-3.5-flash-lite'],
        'temperature'     => 0.65,
        'timeout'         => 25
    ],
    'sites' => [
        'vneconomics' => [
            'name'           => 'VNEconomics',
            'base_url'       => 'https://vneconomics.com',
            'wp_api_url'     => 'https://vneconomics.com/wp-json/wp/v2/posts',
            'sync_pages'     => 3, // Số trang WP API quét mỗi lần (tối đa 100 bài/trang)
            'per_page'       => 50,
            'fallback_image' => __DIR__ . '/../assets/fallback-vneconomics.jpg'
        ],
        'marketing2student' => [
            'name'           => 'Marketing2Student',
            'base_url'       => 'https://marketing2student.com',
            'wp_api_url'     => 'https://marketing2student.com/wp-json/wp/v2/posts',
            'sync_pages'     => 3,
            'per_page'       => 50,
            'fallback_image' => __DIR__ . '/../assets/fallback-marketing2student.jpg'
        ],
        'store_vneconomics' => [
            'name'           => 'VNEconomics Store',
            'base_url'       => 'https://store.vneconomics.com',
            'wp_api_url'     => 'https://store.vneconomics.com/wp-json/wp/v2/posts',
            'sync_mode'      => 'library_bundle',
            'default_image'  => 'https://store.vneconomics.com/logo.png',
            'fallback_image' => __DIR__ . '/../assets/fallback-store.jpg'
        ]
    ],
    // Lịch đăng cố định 4 khung giờ/ngày (Asia/Ho_Chi_Minh):
    // 08:00 Tin Tài sản số | 10:00 Tin Kinh tế VN | 13:00 Tin Trí tuệ nhân tạo | 20:00 Kho Tài nguyên Store
    'schedule_slots' => [
        '08:00' => [
            'source_site'     => 'vneconomics',
            'filter_category' => 'tin-tai-san-so',
            'label'           => '08:00 Sáng (Tin Tài sản số)'
        ],
        '10:00' => [
            'source_site'     => 'vneconomics',
            'filter_category' => 'tin-kinh-te-viet-nam',
            'label'           => '10:00 Sáng (Tin Kinh tế Việt Nam)'
        ],
        '13:00' => [
            'source_site'     => 'vneconomics',
            'filter_category' => 'tin-tri-tue-nhan-tao',
            'label'           => '13:00 Chiều (Tin Trí tuệ nhân tạo)'
        ],
        '20:00' => [
            'source_site' => 'store_vneconomics',
            'label'       => '20:00 Tối (Kho Tài nguyên Store)'
        ]
    ]
];
