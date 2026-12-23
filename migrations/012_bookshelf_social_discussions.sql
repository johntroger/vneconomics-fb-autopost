-- Migration 012: Personal Bookshelf Reflections, Ratings, Likes & Reader Discussions
-- Supports side-by-side reader discussions and likes on personal bookshelf reflections.

ALTER TABLE user_bookshelf_notes
  ADD COLUMN IF NOT EXISTS rating TINYINT UNSIGNED NULL DEFAULT NULL AFTER tag;

CREATE TABLE IF NOT EXISTS vne_bookshelf_discussions (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  owner_handle VARCHAR(64) NOT NULL,
  note_ref VARCHAR(96) NOT NULL,
  author_user_id INT NOT NULL,
  author_handle VARCHAR(64) NOT NULL,
  author_name VARCHAR(120) NOT NULL,
  author_avatar VARCHAR(512) NULL,
  body VARCHAR(1200) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_bs_disc_owner_note (owner_handle, note_ref, created_at),
  CONSTRAINT fk_bs_disc_author FOREIGN KEY (author_user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS vne_bookshelf_note_likes (
  owner_handle VARCHAR(64) NOT NULL,
  note_ref VARCHAR(96) NOT NULL,
  user_id INT NOT NULL,
  user_handle VARCHAR(64) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (owner_handle, note_ref, user_id),
  INDEX idx_bs_likes_owner (owner_handle, note_ref),
  CONSTRAINT fk_bs_like_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
