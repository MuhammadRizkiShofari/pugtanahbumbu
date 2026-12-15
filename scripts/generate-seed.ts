import { writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import {
  INITIAL_SKPD_ACCOUNTS,
  INITIAL_QUESTIONS,
  INITIAL_ANALYSIS_TOOLS,
  INITIAL_TIMELINE_EVENTS,
  INITIAL_MACRO_INDICATORS,
} from '../src/data/initialData';
import { INITIAL_NEWS } from '../src/data/initialNews';
import { DEFAULT_PERFORMANCE_INDICATORS } from '../src/utils/storage';

function sqlStr(val: string | null | undefined): string {
  if (val === null || val === undefined) return 'NULL';
  const escaped = val
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/\r/g, '\\r')
    .replace(/\n/g, '\\n');
  return `'${escaped}'`;
}

function sqlNum(val: number | null | undefined): string {
  if (val === null || val === undefined || Number.isNaN(val)) return 'NULL';
  return String(val);
}

function bcryptHash(plain: string): string {
  return execFileSync('php', ['-r', 'echo password_hash($argv[1], PASSWORD_BCRYPT);', plain], {
    encoding: 'utf8',
  }).trim();
}

const lines: string[] = [
  '-- ============================================================================',
  '-- SI-PUG Kabupaten Tanah Bumbu - Data Awal (Seeder MySQL Hostinger)',
  '-- Import file ini di phpMyAdmin SETELAH meng-import database/schema.sql.',
  '-- Menggunakan INSERT IGNORE sehingga aman dijalankan ulang (idempoten).',
  '-- ============================================================================',
  '',
  'SET NAMES utf8mb4;',
  '',
  '-- 1. Akun SKPD & Super Admin (Password di-hash menggunakan bcrypt PHP)',
];

INITIAL_SKPD_ACCOUNTS.forEach((acc, idx) => {
  const plain = acc.password || `${acc.username}123`;
  const hash = bcryptHash(plain);
  lines.push(
    `INSERT IGNORE INTO skpd_accounts (id, username, password_hash, name, code, process_type, is_super_admin, contact_person, phone, sort_order) VALUES (${sqlStr(acc.id)}, ${sqlStr(acc.username)}, ${sqlStr(hash)}, ${sqlStr(acc.name)}, ${sqlStr(acc.code)}, ${sqlStr(acc.processType)}, ${acc.isSuperAdmin ? 1 : 0}, ${sqlStr(acc.contactPerson ?? null)}, ${sqlStr(acc.phone ?? null)}, ${idx});`
  );
});

lines.push('', '-- 2. Master Pertanyaan APE/PUG');
INITIAL_QUESTIONS.forEach((q, idx) => {
  lines.push(
    `INSERT IGNORE INTO questions (id, component_code, component_name, indicator_code, indicator_name, code, title, explanation, answer_type, proof_fields, default_assigned_process, sort_order) VALUES (${sqlStr(q.id)}, ${sqlStr(q.componentCode)}, ${sqlStr(q.componentName)}, ${sqlStr(q.indicatorCode)}, ${sqlStr(q.indicatorName)}, ${sqlStr(q.code)}, ${sqlStr(q.title)}, ${sqlStr(q.explanation)}, ${sqlStr(q.answerType)}, ${sqlStr(JSON.stringify(q.proofFields))}, ${sqlStr(q.defaultAssignedProcess ?? null)}, ${idx});`
  );
});

lines.push('', '-- 3. Alat Analisis PUG');
INITIAL_ANALYSIS_TOOLS.forEach((tool, idx) => {
  lines.push(
    `INSERT IGNORE INTO analysis_tools (id, process_code, process_name, code, title, description, template_file_name, guide_file_name, template_file_type, sort_order) VALUES (${sqlStr(tool.id)}, ${sqlStr(tool.processCode)}, ${sqlStr(tool.processName)}, ${sqlStr(tool.code)}, ${sqlStr(tool.title)}, ${sqlStr(tool.description)}, ${sqlStr(tool.templateFileName ?? null)}, ${sqlStr(tool.guideFileName ?? null)}, ${sqlStr(tool.templateFileType ?? null)}, ${idx});`
  );
});

lines.push('', '-- 4. Timeline Pelaporan APE');
INITIAL_TIMELINE_EVENTS.forEach((evt, idx) => {
  lines.push(
    `INSERT IGNORE INTO timeline_events (id, title, event_date, description, status, category, sort_order) VALUES (${sqlStr(evt.id)}, ${sqlStr(evt.title)}, ${sqlStr(evt.date)}, ${sqlStr(evt.description)}, ${sqlStr(evt.status)}, ${sqlStr(evt.category)}, ${idx});`
  );
});

lines.push('', '-- 5. Indikator Makro (IPG & IKG)');
INITIAL_MACRO_INDICATORS.forEach((m) => {
  lines.push(
    `INSERT IGNORE INTO macro_indicators (year, ipg, ikg, target_ipg, target_ikg, last_updated) VALUES (${sqlNum(m.year)}, ${sqlNum(m.ipg)}, ${sqlNum(m.ikg)}, ${sqlNum(m.targetIpg)}, ${sqlNum(m.targetIkg)}, ${sqlStr(m.lastUpdated)});`
  );
});

lines.push('', '-- 6. Indikator Kinerja PUG');
DEFAULT_PERFORMANCE_INDICATORS.forEach((ind, idx) => {
  lines.push(
    `INSERT IGNORE INTO performance_indicators (id, code, name, unit, higher_is_better, color, is_built_in, yearly_data, sort_order) VALUES (${sqlStr(ind.id)}, ${sqlStr(ind.code)}, ${sqlStr(ind.name)}, ${sqlStr(ind.unit)}, ${ind.higherIsBetter === false ? 0 : 1}, ${sqlStr(ind.color ?? '#0ea5e9')}, ${ind.isBuiltIn ? 1 : 0}, ${sqlStr(JSON.stringify(ind.yearlyData))}, ${idx});`
  );
});

lines.push('', '-- 7. Berita & Informasi Awal');
INITIAL_NEWS.forEach((n) => {
  lines.push(
    `INSERT IGNORE INTO news_items (id, title, category, description, published_at, file_name, file_type, file_size, file_url, youtube_url, youtube_embed_id, image_url, image_urls, uploaded_by) VALUES (${sqlStr(n.id)}, ${sqlStr(n.title)}, ${sqlStr(n.category)}, ${sqlStr(n.description ?? null)}, ${sqlStr(n.publishedAt)}, ${sqlStr(n.fileName ?? null)}, ${sqlStr(n.fileType ?? null)}, ${sqlStr(n.fileSize ?? null)}, ${sqlStr(n.fileUrl ?? null)}, ${sqlStr(n.youtubeUrl ?? null)}, ${sqlStr(n.youtubeEmbedId ?? null)}, ${sqlStr(n.imageUrl ?? null)}, ${n.imageUrls ? sqlStr(JSON.stringify(n.imageUrls)) : 'NULL'}, ${sqlStr(n.uploadedBy ?? null)});`
  );
});

lines.push('');

writeFileSync('database/seed.sql', lines.join('\n'), 'utf8');
console.log(
  `Generated database/seed.sql: ${INITIAL_SKPD_ACCOUNTS.length} accounts, ${INITIAL_QUESTIONS.length} questions, ${INITIAL_ANALYSIS_TOOLS.length} tools, ${INITIAL_TIMELINE_EVENTS.length} events, ${INITIAL_MACRO_INDICATORS.length} macro indicators, ${DEFAULT_PERFORMANCE_INDICATORS.length} performance indicators, ${INITIAL_NEWS.length} news items.`
);
