-- ============================================================================
-- MIGRATION 017: USER PROFILES UPGRADE (/user/:handle)
-- Project: VNEconomics.com v2
-- Charset: utf8mb4_unicode_ci
-- Extends vne_public_profiles (from Migration 006) with rich learner,
-- academic, social, visibility, and snapshot statistics columns.
-- Note: api/profiles.php checks SHOW COLUMNS before writing extended columns
-- so deployments succeed cleanly even before this migration is applied.
-- ============================================================================

ALTER TABLE vne_public_profiles
    ADD COLUMN firebase_uid VARCHAR(128) DEFAULT NULL AFTER original_handle,
    ADD COLUMN role_label VARCHAR(80) DEFAULT 'Sinh viên' AFTER specialty_tag,
    ADD COLUMN target_goal VARCHAR(255) DEFAULT '' AFTER role_label,
    ADD COLUMN organization VARCHAR(160) DEFAULT '' AFTER target_goal,
    ADD COLUMN cover_theme VARCHAR(32) DEFAULT 'navy' AFTER avatar_url,
    ADD COLUMN social_links_json TEXT DEFAULT NULL AFTER cover_theme,
    ADD COLUMN stats_json TEXT DEFAULT NULL AFTER social_links_json,
    ADD COLUMN is_public TINYINT(1) NOT NULL DEFAULT 1 AFTER stats_json,
    ADD COLUMN created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP AFTER edited_at,
    MODIFY COLUMN has_edited_once TINYINT(1) NOT NULL DEFAULT 0,
    ADD INDEX idx_public_profiles_firebase_uid (firebase_uid);
