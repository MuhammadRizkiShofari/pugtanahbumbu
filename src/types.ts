export type Role = 'admin' | 'skpd';

export type ProcessType = 
  | 'perencanaan' 
  | 'penganggaran' 
  | 'pelaksanaan' 
  | 'pemantauan' 
  | 'evaluasi' 
  | 'pengawasan' 
  | 'pelaporan' 
  | 'semua';

export interface SKPDAccount {
  id: string;
  username: string;
  password?: string;
  name: string;
  code: string;
  processType: ProcessType;
  isSuperAdmin?: boolean;
  contactPerson?: string;
  phone?: string;
}

export interface ProofFieldRequirement {
  id: string;
  label: string;
  allowedTypes: string[]; // e.g. ['pdf'], ['jpg', 'png'], ['xlsx', 'docx']
  isRequired: boolean;
}

export interface ProofFile {
  id: string;
  proofFieldId: string;
  name: string;
  size: number;
  type: string;
  fileUrl?: string; // URL berkas di folder uploads/ server
  dataUrl?: string; // Fallback opsional
  uploadedAt: string;
  uploadedBy: string;
}

export type AnswerType = 'ya_tidak' | 'angka' | 'narasi';

export type SubmissionStatus = 
  | 'belum_diisi' 
  | 'draft' 
  | 'terkirim' 
  | 'perlu_revisi' 
  | 'disetujui';

export interface Question {
  id: string;
  componentCode: string; // e.g., 'KOMPONEN_1', 'KOMPONEN_2', etc.
  componentName: string;
  indicatorCode: string; // e.g., '1.1', '2.1'
  indicatorName: string;
  code: string; // e.g. '1.1', '2.1', '3.2'
  title: string;
  explanation: string; // Teks penjelasan, definisi & contoh
  answerType: AnswerType;
  proofFields: ProofFieldRequirement[];
  defaultAssignedProcess?: ProcessType;
}

export interface QuestionAnswer {
  questionId: string;
  skpdId: string;
  year: number;
  booleanAnswer?: 'ya' | 'tidak';
  numericAnswer?: number | string;
  narrationAnswer?: string;
  files: ProofFile[];
  status: SubmissionStatus;
  adminNote?: string;
  updatedAt: string;
  updatedBy: string;
}

export type ToolFileCategory = 'template' | 'panduan' | 'juknis' | 'form' | 'instrumen';

export interface ToolFile {
  id: string;
  name: string;
  category: ToolFileCategory;
  fileUrl?: string; // URL berkas di folder uploads/tools/ server
  dataUrl?: string; // Fallback opsional
  fileType?: string;
  size?: number;
  uploadedAt?: string;
}

export interface AnalysisTool {
  id: string;
  processCode: ProcessType;
  processName: string;
  code: string; // e.g. 'GAP', 'GAB', 'GMC'
  title: string;
  description: string;
  templateFileName?: string;
  guideFileName?: string;
  templateFileType?: string;
  files?: ToolFile[];
}

export interface TimelineEvent {
  id: string;
  title: string;
  date: string;
  description: string;
  status: 'upcoming' | 'ongoing' | 'completed';
  category: 'deadline' | 'verifikasi' | 'evaluasi' | 'pengumuman';
}

export interface MacroIndicator {
  year: number;
  ipg: number; // Indeks Pembangunan Gender
  ikg: number; // Indeks Ketimpangan Gender
  targetIpg: number;
  targetIkg: number;
  lastUpdated: string;
}

export interface PerformanceIndicatorYearData {
  year: number;
  actual: number;
  target: number;
}

export interface PerformanceIndicator {
  id: string;
  code: string;
  name: string;
  unit: string;
  higherIsBetter?: boolean;
  color?: string;
  isBuiltIn?: boolean;
  yearlyData: PerformanceIndicatorYearData[];
}

export type NewsCategory = 
  | 'peraturan' 
  | 'materi_ppt' 
  | 'pedoman' 
  | 'infografis' 
  | 'gambar_pelaksanaan' 
  | 'video_youtube';

export interface NewsItem {
  id: string;
  title: string;
  category: NewsCategory;
  description?: string;
  publishedAt: string;
  fileName?: string;
  fileType?: string;
  fileSize?: string;
  dataUrl?: string; // For uploaded files
  fileUrl?: string; // Download URL or local file path
  youtubeUrl?: string;
  youtubeEmbedId?: string;
  imageUrl?: string; // For infografis / gambar preview
  imageUrls?: string[]; // Array of image URLs for multiple images
  uploadedBy?: string;
}

