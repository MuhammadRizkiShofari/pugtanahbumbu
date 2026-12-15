-- ============================================================================
-- SI-PUG Kabupaten Tanah Bumbu - Skema Database MySQL (Hostinger)
-- Kompatibel dengan MySQL 8.0+ dan MariaDB 10.4+ (phpMyAdmin Hostinger)
-- ============================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- 1. Akun SKPD & Super Admin
CREATE TABLE IF NOT EXISTS skpd_accounts (
  id VARCHAR(64) PRIMARY KEY,
  username VARCHAR(100) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(200) NOT NULL,
  code VARCHAR(50) NOT NULL,
  process_type ENUM('perencanaan','penganggaran','pelaksanaan','pemantauan','evaluasi','pengawasan','pelaporan','semua') NOT NULL,
  is_super_admin TINYINT(1) NOT NULL DEFAULT 0,
  contact_person VARCHAR(150) DEFAULT NULL,
  phone VARCHAR(50) DEFAULT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 1b. Sesi Autentikasi Token (Aman untuk Shared Hosting)
CREATE TABLE IF NOT EXISTS auth_sessions (
  token_hash CHAR(64) PRIMARY KEY,
  skpd_id VARCHAR(64) NOT NULL,
  expires_at DATETIME NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_auth_sessions_skpd (skpd_id),
  INDEX idx_auth_sessions_expires (expires_at),
  CONSTRAINT fk_session_skpd FOREIGN KEY (skpd_id) REFERENCES skpd_accounts(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Master Pertanyaan APE/PUG
CREATE TABLE IF NOT EXISTS questions (
  id VARCHAR(64) PRIMARY KEY,
  component_code VARCHAR(50) NOT NULL,
  component_name VARCHAR(200) NOT NULL,
  indicator_code VARCHAR(50) NOT NULL,
  indicator_name VARCHAR(255) NOT NULL,
  code VARCHAR(50) NOT NULL,
  title TEXT NOT NULL,
  explanation TEXT,
  answer_type ENUM('ya_tidak','angka','narasi') NOT NULL,
  proof_fields LONGTEXT NOT NULL,
  default_assigned_process VARCHAR(50) DEFAULT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Jawaban Kuesioner per SKPD per Tahun
CREATE TABLE IF NOT EXISTS question_answers (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  question_id VARCHAR(64) NOT NULL,
  skpd_id VARCHAR(64) NOT NULL,
  year SMALLINT NOT NULL,
  boolean_answer ENUM('ya','tidak') DEFAULT NULL,
  numeric_answer VARCHAR(100) DEFAULT NULL,
  narration_answer LONGTEXT DEFAULT NULL,
  status ENUM('belum_diisi','draft','terkirim','perlu_revisi','disetujui') NOT NULL DEFAULT 'belum_diisi',
  admin_note TEXT DEFAULT NULL,
  updated_by VARCHAR(150) NOT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_question_skpd_year (question_id, skpd_id, year),
  INDEX idx_ans_year (year),
  INDEX idx_ans_skpd_year (skpd_id, year),
  CONSTRAINT fk_ans_question FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE,
  CONSTRAINT fk_ans_skpd FOREIGN KEY (skpd_id) REFERENCES skpd_accounts(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. File Bukti Dukung (Metadata mengarah ke file di folder uploads/proofs/)
CREATE TABLE IF NOT EXISTS proof_files (
  id VARCHAR(100) PRIMARY KEY,
  answer_id BIGINT NOT NULL,
  proof_field_id VARCHAR(100) NOT NULL,
  file_name VARCHAR(255) NOT NULL,
  file_path VARCHAR(500) NOT NULL,
  file_size BIGINT NOT NULL,
  mime_type VARCHAR(150) NOT NULL,
  uploaded_by VARCHAR(150) NOT NULL,
  uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_proof_answer (answer_id),
  CONSTRAINT fk_proof_answer FOREIGN KEY (answer_id) REFERENCES question_answers(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Alat Analisis & File Pendukungnya
CREATE TABLE IF NOT EXISTS analysis_tools (
  id VARCHAR(64) PRIMARY KEY,
  process_code VARCHAR(50) NOT NULL,
  process_name VARCHAR(150) NOT NULL,
  code VARCHAR(50) NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  template_file_name VARCHAR(255) DEFAULT NULL,
  guide_file_name VARCHAR(255) DEFAULT NULL,
  template_file_type VARCHAR(150) DEFAULT NULL,
  sort_order INT NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS tool_files (
  id VARCHAR(100) PRIMARY KEY,
  tool_id VARCHAR(64) NOT NULL,
  name VARCHAR(255) NOT NULL,
  category ENUM('template','panduan','juknis','form','instrumen') NOT NULL,
  file_path VARCHAR(500) DEFAULT NULL,
  file_type VARCHAR(150) DEFAULT NULL,
  file_size BIGINT DEFAULT NULL,
  uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_tool_files_tool (tool_id),
  CONSTRAINT fk_tool_files FOREIGN KEY (tool_id) REFERENCES analysis_tools(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Timeline, Indikator Makro, Indikator Kinerja, & Berita
CREATE TABLE IF NOT EXISTS timeline_events (
  id VARCHAR(64) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  event_date VARCHAR(50) NOT NULL,
  description TEXT,
  status ENUM('upcoming','ongoing','completed') NOT NULL DEFAULT 'upcoming',
  category ENUM('deadline','verifikasi','evaluasi','pengumuman') NOT NULL,
  sort_order INT NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS macro_indicators (
  year SMALLINT PRIMARY KEY,
  ipg DECIMAL(6,2) NOT NULL,
  ikg DECIMAL(6,3) NOT NULL,
  target_ipg DECIMAL(6,2) NOT NULL,
  target_ikg DECIMAL(6,3) NOT NULL,
  last_updated VARCHAR(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS performance_indicators (
  id VARCHAR(64) PRIMARY KEY,
  code VARCHAR(50) NOT NULL,
  name VARCHAR(255) NOT NULL,
  unit VARCHAR(100) NOT NULL,
  higher_is_better TINYINT(1) DEFAULT 1,
  color VARCHAR(30) DEFAULT '#0ea5e9',
  is_built_in TINYINT(1) DEFAULT 0,
  yearly_data LONGTEXT NOT NULL,
  sort_order INT NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS news_items (
  id VARCHAR(64) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  category ENUM('peraturan','materi_ppt','pedoman','infografis','gambar_pelaksanaan','video_youtube') NOT NULL,
  description TEXT,
  published_at VARCHAR(50) NOT NULL,
  file_name VARCHAR(255) DEFAULT NULL,
  file_type VARCHAR(150) DEFAULT NULL,
  file_size VARCHAR(50) DEFAULT NULL,
  file_url VARCHAR(500) DEFAULT NULL,
  youtube_url VARCHAR(500) DEFAULT NULL,
  youtube_embed_id VARCHAR(100) DEFAULT NULL,
  image_url VARCHAR(500) DEFAULT NULL,
  image_urls LONGTEXT DEFAULT NULL,
  uploaded_by VARCHAR(150) DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;
