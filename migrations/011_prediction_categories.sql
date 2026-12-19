-- Migration 011: Community-Proposed Prediction Market Categories
-- Allows users to propose new forecast topics/categories and admins to approve or reject them.

CREATE TABLE IF NOT EXISTS vne_prediction_categories (
  id VARCHAR(48) NOT NULL PRIMARY KEY,
  label_vi VARCHAR(120) NOT NULL,
  label_en VARCHAR(120) NOT NULL,
  reason VARCHAR(500) NULL,
  proposer_name VARCHAR(120) NULL,
  status ENUM('pending_review', 'approved', 'rejected') NOT NULL DEFAULT 'pending_review',
  review_note VARCHAR(255) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  reviewed_at DATETIME NULL,
  INDEX idx_pred_cat_status (status, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
