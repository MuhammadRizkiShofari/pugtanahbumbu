import { SKPDAccount, Question, AnalysisTool, TimelineEvent, MacroIndicator } from '../types';

export const INITIAL_SKPD_ACCOUNTS: SKPDAccount[] = [
  {
    id: 'skpd-admin',
    username: 'admin',
    password: 'admin123',
    name: 'Super Admin PUG (Bappeda & DP3AP2KB)',
    code: 'ADMIN',
    processType: 'semua',
    isSuperAdmin: true,
    contactPerson: 'Tim Sekretariat PUG Kab. Tanah Bumbu',
    phone: '0812-3456-7890'
  },
  {
    id: 'skpd-bappeda',
    username: 'bappeda',
    password: 'bappeda123',
    name: 'Bappedalitbang Kab. Tanah Bumbu',
    code: 'BAPPEDA',
    processType: 'perencanaan',
    contactPerson: 'Kabid Sosbud Bappeda',
    phone: '0813-1111-2222'
  },
  {
    id: 'skpd-bpkad',
    username: 'bpkad',
    password: 'bpkad123',
    name: 'BPKAD Kab. Tanah Bumbu',
    code: 'BPKAD',
    processType: 'penganggaran',
    contactPerson: 'Kabid Anggaran BPKAD',
    phone: '0813-2222-3333'
  },
  {
    id: 'skpd-dp3ap2kb',
    username: 'dp3ap2kb',
    password: 'dp3ap2kb123',
    name: 'DP3AP2KB Kab. Tanah Bumbu',
    code: 'DP3AP2KB',
    processType: 'evaluasi',
    contactPerson: 'Kabid PUG & PP DP3AP2KB',
    phone: '0813-3333-4444'
  },
  {
    id: 'skpd-inspektorat',
    username: 'inspektorat',
    password: 'inspektorat123',
    name: 'Inspektorat Daerah Kab. Tanah Bumbu',
    code: 'INSPEKTORAT',
    processType: 'pengawasan',
    contactPerson: 'Irban Wilayah Inspektorat',
    phone: '0813-4444-5555'
  },
  {
    id: 'skpd-setda-org',
    username: 'setda_org',
    password: 'setda123',
    name: 'Bagian Organisasi Setda (Pj Lakip)',
    code: 'SETDA_ORG',
    processType: 'pelaporan',
    contactPerson: 'Subbag Akuntabilitas Organisasi',
    phone: '0813-5555-6666'
  },
  {
    id: 'skpd-dinsos',
    username: 'dinsos',
    password: 'dinsos123',
    name: 'Dinas Sosial Kab. Tanah Bumbu',
    code: 'DINSOS',
    processType: 'pelaksanaan',
    contactPerson: 'Kabid Resos Dinsos',
    phone: '0813-6666-7777'
  },
  {
    id: 'skpd-dinkes',
    username: 'dinkes',
    password: 'dinkes123',
    name: 'Dinas Kesehatan Kab. Tanah Bumbu',
    code: 'DINKES',
    processType: 'pelaksanaan',
    contactPerson: 'Kabid Kesmas Dinkes',
    phone: '0813-7777-8888'
  },
  {
    id: 'skpd-disdik',
    username: 'disdik',
    password: 'disdik123',
    name: 'Dinas Pendidikan Kab. Tanah Bumbu',
    code: 'DISDIK',
    processType: 'pelaksanaan',
    contactPerson: 'Kasi Kurikulum Disdik',
    phone: '0813-8888-9999'
  },
  {
    id: 'skpd-diskominfo',
    username: 'diskominfo',
    password: 'diskominfo123',
    name: 'Dinas Komunikasi, Informatika, Statistik & Persandian',
    code: 'DISKOMINFO',
    processType: 'pelaksanaan',
    contactPerson: 'Kasi Humas & Informasi',
    phone: '0813-9999-0000'
  },
  {
    id: 'skpd-disperindag',
    username: 'disperindag',
    password: 'disperindag123',
    name: 'Dinas Perdagangan & Perindustrian',
    code: 'DISPERINDAG',
    processType: 'pelaksanaan',
    contactPerson: 'Kabid Perdagangan',
    phone: '0813-0000-1111'
  }
];

export const INITIAL_QUESTIONS: Question[] = [
  // ================= KOMPONEN 1: PERENCANAAN =================
  {
    id: 'p-1.1',
    componentCode: 'KOMPONEN_1',
    componentName: 'KOMPONEN 1 — PERENCANAAN',
    indicatorCode: '1',
    indicatorName: 'Regulasi/Kebijakan Teknis Perencanaan',
    code: '1.1',
    title: 'Regulasi/kebijakan teknis PUG dalam Perencanaan',
    explanation: 'Definisi: Adanya Peraturan Bupati, Keputusan Bupati, atau Instruksi Bupati/Instruksi Kepala PD yang mewajibkan pengintegrasian analisis gender ke dalam dokumen perencanaan daerah (RPJMD, Renstra PD, RKPD, Renja PD).',
    answerType: 'ya_tidak',
    defaultAssignedProcess: 'perencanaan',
    proofFields: [
      { id: 'pf-1.1-1', label: 'Dokumen Regulasi/Kebijakan PUG Perencanaan', allowedTypes: ['pdf'], isRequired: true }
    ]
  },
  {
    id: 'p-2.1',
    componentCode: 'KOMPONEN_1',
    componentName: 'KOMPONEN 1 — PERENCANAAN',
    indicatorCode: '2',
    indicatorName: 'Analisis & Integrasi Gender Dokumen Perencanaan',
    code: '2.1',
    title: 'Analisis gender dalam penyusunan dokumen perencanaan 5 thn & tahunan',
    explanation: 'Definisi: Pelaksanaan analisis gender (misal menggunakan metode GAP) yang tertuang dalam dokumen perencanaan 5 tahunan (RPJMD/Renstra) maupun tahunan (RKPD/Renja).',
    answerType: 'ya_tidak',
    defaultAssignedProcess: 'perencanaan',
    proofFields: [
      { id: 'pf-2.1-1', label: 'Dokumen Hasil Analisis Gender (GAP / TOR RG)', allowedTypes: ['pdf'], isRequired: true }
    ]
  },
  {
    id: 'p-2.2',
    componentCode: 'KOMPONEN_1',
    componentName: 'KOMPONEN 1 — PERENCANAAN',
    indicatorCode: '2',
    indicatorName: 'Analisis & Integrasi Gender Dokumen Perencanaan',
    code: '2.2',
    title: 'Substansi gender terintegrasi ke RPJMD',
    explanation: 'Definisi: Dokumen RPJMD memuat isu strategis, sasaran, indikator kinerja, serta program daerah yang responsif gender.',
    answerType: 'ya_tidak',
    defaultAssignedProcess: 'perencanaan',
    proofFields: [
      { id: 'pf-2.2-1', label: 'Dokumen RPJMD (Bagian Isu Strategis & Target RG)', allowedTypes: ['pdf'], isRequired: true }
    ]
  },
  {
    id: 'p-2.3',
    componentCode: 'KOMPONEN_1',
    componentName: 'KOMPONEN 1 — PERENCANAAN',
    indicatorCode: '2',
    indicatorName: 'Analisis & Integrasi Gender Dokumen Perencanaan',
    code: '2.3',
    title: 'Substansi gender RPJMD → Renstra PD',
    explanation: 'Definisi: Pengaliran (cascading) isu dan program gender dari RPJMD ke dalam Rencana Strategis Perangkat Daerah (Renstra PD).',
    answerType: 'ya_tidak',
    defaultAssignedProcess: 'perencanaan',
    proofFields: [
      { id: 'pf-2.3-1', label: 'Dokumen Renstra PD (Bagian Isu & Program RG)', allowedTypes: ['pdf'], isRequired: true }
    ]
  },
  {
    id: 'p-2.4',
    componentCode: 'KOMPONEN_1',
    componentName: 'KOMPONEN 1 — PERENCANAAN',
    indicatorCode: '2',
    indicatorName: 'Analisis & Integrasi Gender Dokumen Perencanaan',
    code: '2.4',
    title: 'Substansi gender RPJMD → RKPD',
    explanation: 'Definisi: Pengintegrasian program/kegiatan responsif gender dari RPJMD ke Rencana Kerja Pemerintah Daerah (RKPD) tahunan.',
    answerType: 'ya_tidak',
    defaultAssignedProcess: 'perencanaan',
    proofFields: [
      { id: 'pf-2.4-1', label: 'Dokumen RKPD (Eksplisit memuat Kegiatan RG)', allowedTypes: ['pdf'], isRequired: true }
    ]
  },
  {
    id: 'p-2.5',
    componentCode: 'KOMPONEN_1',
    componentName: 'KOMPONEN 1 — PERENCANAAN',
    indicatorCode: '2',
    indicatorName: 'Analisis & Integrasi Gender Dokumen Perencanaan',
    code: '2.5',
    title: 'Substansi gender RKPD → Renja PD',
    explanation: 'Definisi: Pengintegrasian indikator dan sasaran responsif gender RKPD ke Rencana Kerja Perangkat Daerah (Renja PD).',
    answerType: 'ya_tidak',
    defaultAssignedProcess: 'perencanaan',
    proofFields: [
      { id: 'pf-2.5-1', label: 'Dokumen Renja PD (Ringkasan Program/Kegiatan RG)', allowedTypes: ['pdf'], isRequired: true }
    ]
  },

  // ================= KOMPONEN 2: PENGANGGARAN =================
  {
    id: 'b-1.1',
    componentCode: 'KOMPONEN_2',
    componentName: 'KOMPONEN 2 — PENGANGGARAN',
    indicatorCode: '1',
    indicatorName: 'Regulasi Penganggaran Responsif Gender',
    code: '1.1',
    title: 'Regulasi/kebijakan teknis PUG dalam Penganggaran',
    explanation: 'Definisi: Regulasi atau Surat Edaran Bupati tentang Pedoman Penyusunan Anggaran Responsif Gender (ARG / GBS) dalam APBD.',
    answerType: 'ya_tidak',
    defaultAssignedProcess: 'penganggaran',
    proofFields: [
      { id: 'pf-b1.1-1', label: 'Dokumen SE/Regulasi Pedoman ARG/GBS', allowedTypes: ['pdf'], isRequired: true }
    ]
  },
  {
    id: 'b-2.1',
    componentCode: 'KOMPONEN_2',
    componentName: 'KOMPONEN 2 — PENGANGGARAN',
    indicatorCode: '2',
    indicatorName: 'Alokasi & Proporsi Anggaran Responsif Gender (ARG)',
    code: '2.1',
    title: 'Kegiatan/sub kegiatan responsif gender per PD',
    explanation: 'Definisi: Daftar sub-kegiatan di Perangkat Daerah yang telah dilengkapi Gender Budget Statement (GBS) dan Kak ARG.',
    answerType: 'ya_tidak',
    defaultAssignedProcess: 'penganggaran',
    proofFields: [
      { id: 'pf-b2.1-1', label: 'Daftar Kegiatan RG / GBS per PD', allowedTypes: ['excel', 'pdf'], isRequired: true }
    ]
  },
  {
    id: 'b-2.2',
    componentCode: 'KOMPONEN_2',
    componentName: 'KOMPONEN 2 — PENGANGGARAN',
    indicatorCode: '2',
    indicatorName: 'Alokasi & Proporsi Anggaran Responsif Gender (ARG)',
    code: '2.2',
    title: 'Jumlah sub kegiatan RG meningkat dari tahun lalu',
    explanation: 'Definisi: Pertumbuhan jumlah unit sub-kegiatan yang memiliki Lembar GBS dibanding tahun anggaran sebelumnya.',
    answerType: 'angka',
    defaultAssignedProcess: 'penganggaran',
    proofFields: [
      { id: 'pf-b2.2-1', label: 'Data Perbandingan Sub Kegiatan RG (Excel)', allowedTypes: ['excel', 'xlsx', 'pdf'], isRequired: true }
    ]
  },
  {
    id: 'b-2.3',
    componentCode: 'KOMPONEN_2',
    componentName: 'KOMPONEN 2 — PENGANGGARAN',
    indicatorCode: '2',
    indicatorName: 'Alokasi & Proporsi Anggaran Responsif Gender (ARG)',
    code: '2.3',
    title: 'Persentase PD memiliki ARG',
    explanation: 'Definisi: Rasio jumlah Perangkat Daerah yang mengalokasikan ARG dibagi total seluruh Perangkat Daerah di Kabupaten Tanah Bumbu (%)',
    answerType: 'angka',
    defaultAssignedProcess: 'penganggaran',
    proofFields: [
      { id: 'pf-b2.3-1', label: 'Rekapitulasi ARG per PD', allowedTypes: ['excel', 'xlsx', 'pdf'], isRequired: true }
    ]
  },
  {
    id: 'b-2.4',
    componentCode: 'KOMPONEN_2',
    componentName: 'KOMPONEN 2 — PENGANGGARAN',
    indicatorCode: '2',
    indicatorName: 'Alokasi & Proporsi Anggaran Responsif Gender (ARG)',
    code: '2.4',
    title: 'Jumlah PD ber-ARG meningkat dari tahun lalu',
    explanation: 'Definisi: Kenaikan jumlah Perangkat Daerah yang menerapkan ARG dibanding periode tahun lalu.',
    answerType: 'angka',
    defaultAssignedProcess: 'penganggaran',
    proofFields: [
      { id: 'pf-b2.4-1', label: 'Data Tren Jumlah PD ber-ARG', allowedTypes: ['excel', 'xlsx', 'pdf'], isRequired: true }
    ]
  },
  {
    id: 'b-2.5',
    componentCode: 'KOMPONEN_2',
    componentName: 'KOMPONEN 2 — PENGANGGARAN',
    indicatorCode: '2',
    indicatorName: 'Alokasi & Proporsi Anggaran Responsif Gender (ARG)',
    code: '2.5',
    title: 'Persentase nilai ARG vs total anggaran seluruh PD',
    explanation: 'Definisi: Rasio total nominal rupiah ARG dibandingkan total belanja langsung APBD Kabupaten Tanah Bumbu (%)',
    answerType: 'angka',
    defaultAssignedProcess: 'penganggaran',
    proofFields: [
      { id: 'pf-b2.5-1', label: 'Data Anggaran ARG vs Total APBD', allowedTypes: ['excel', 'xlsx', 'pdf'], isRequired: true }
    ]
  },
  {
    id: 'b-2.6',
    componentCode: 'KOMPONEN_2',
    componentName: 'KOMPONEN 2 — PENGANGGARAN',
    indicatorCode: '2',
    indicatorName: 'Alokasi & Proporsi Anggaran Responsif Gender (ARG)',
    code: '2.6',
    title: 'Jumlah nilai ARG meningkat dari tahun lalu',
    explanation: 'Definisi: Nominal alokasi ARG tahun ini lebih besar dibandingkan nominal alokasi ARG tahun sebelumnya (Rp).',
    answerType: 'angka',
    defaultAssignedProcess: 'penganggaran',
    proofFields: [
      { id: 'pf-b2.6-1', label: 'Data Perbandingan Nominal ARG', allowedTypes: ['excel', 'xlsx', 'pdf'], isRequired: true }
    ]
  },

  // ================= KOMPONEN 3: PELAKSANAAN =================
  // Indikator 1
  {
    id: 'k3-1.1',
    componentCode: 'KOMPONEN_3',
    componentName: 'KOMPONEN 3 — PELAKSANAAN',
    indicatorCode: '1',
    indicatorName: 'Output Pemberdayaan Perempuan',
    code: '1.1',
    title: 'Output kegiatan RG/afirmasi/pemberdayaan perempuan per bidang',
    explanation: 'Definisi: Hasil nyata/keluaran langsung dari pelaksanaan kegiatan pemberdayaan perempuan, afirmasi, atau kegiatan responsif gender di SKPD.',
    answerType: 'narasi',
    defaultAssignedProcess: 'pelaksanaan',
    proofFields: [
      { id: 'pf-k3-1.1-1', label: 'Laporan Output Kegiatan (PDF)', allowedTypes: ['pdf'], isRequired: true }
    ]
  },
  {
    id: 'k3-1.2',
    componentCode: 'KOMPONEN_3',
    componentName: 'KOMPONEN 3 — PELAKSANAAN',
    indicatorCode: '1',
    indicatorName: 'Output Pemberdayaan Perempuan',
    code: '1.2',
    title: 'Keterlibatan masyarakat dalam pencapaian output',
    explanation: 'Definisi: Partisipasi aktif organisasi wanita, tokoh masyarakat, atau kelompok rentan dalam pelaksanaan kegiatan.',
    answerType: 'ya_tidak',
    defaultAssignedProcess: 'pelaksanaan',
    proofFields: [
      { id: 'pf-k3-1.2-1', label: 'Dokumentasi Keterlibatan Masyarakat (Foto/PDF)', allowedTypes: ['jpg', 'png', 'pdf'], isRequired: true }
    ]
  },
  // Indikator 2
  {
    id: 'k3-2.1',
    componentCode: 'KOMPONEN_3',
    componentName: 'KOMPONEN 3 — PELAKSANAAN',
    indicatorCode: '2',
    indicatorName: 'Ketersediaan LPLPP',
    code: '2.1',
    title: 'Ketersediaan Lembaga Penyedia Layanan Pemberdayaan Perempuan (LPLPP)',
    explanation: 'Definisi: Keberadaan unit, forum, atau lembaga binaan daerah yang fokus pada layanan pemberdayaan ekonomi/sosial perempuan.',
    answerType: 'ya_tidak',
    defaultAssignedProcess: 'pelaksanaan',
    proofFields: [
      { id: 'pf-k3-2.1-1', label: 'SK/Dokumen Pendirian LPLPP', allowedTypes: ['pdf'], isRequired: true }
    ]
  },
  {
    id: 'k3-2.2',
    componentCode: 'KOMPONEN_3',
    componentName: 'KOMPONEN 3 — PELAKSANAAN',
    indicatorCode: '2',
    indicatorName: 'Ketersediaan LPLPP',
    code: '2.2',
    title: 'Persentase LPLPP program komprehensif',
    explanation: 'Definisi: Proporsi LPLPP yang memiliki program dari hulu ke hilir (pelatihan, pendampingan, hingga akses permodalan/pemasaran).',
    answerType: 'angka',
    defaultAssignedProcess: 'pelaksanaan',
    proofFields: [
      { id: 'pf-k3-2.2-1', label: 'Data LPLPP Komprehensif (Excel/PDF)', allowedTypes: ['excel', 'xlsx', 'pdf'], isRequired: true }
    ]
  },
  {
    id: 'k3-2.3',
    componentCode: 'KOMPONEN_3',
    componentName: 'KOMPONEN 3 — PELAKSANAAN',
    indicatorCode: '2',
    indicatorName: 'Ketersediaan LPLPP',
    code: '2.3',
    title: 'Persentase LPLPP memiliki program komprehensif',
    explanation: 'Definisi: Kelengkapan modul dan integrasi program layanan LPLPP di tingkat kecamatan/desa.',
    answerType: 'angka',
    defaultAssignedProcess: 'pelaksanaan',
    proofFields: [
      { id: 'pf-k3-2.3-1', label: 'Data Modul & Layanan LPLPP', allowedTypes: ['excel', 'xlsx', 'pdf'], isRequired: true }
    ]
  },
  {
    id: 'k3-2.4',
    componentCode: 'KOMPONEN_3',
    componentName: 'KOMPONEN 3 — PELAKSANAAN',
    indicatorCode: '2',
    indicatorName: 'Ketersediaan LPLPP',
    code: '2.4',
    title: 'LPLPP sudah terstandarisasi',
    explanation: 'Definisi: Sertifikasi atau akreditasi standar mutu layanan bagi LPLPP dari instansi pembina.',
    answerType: 'ya_tidak',
    defaultAssignedProcess: 'pelaksanaan',
    proofFields: [
      { id: 'pf-k3-2.4-1', label: 'Dokumen Standarisasi/Akreditasi LPLPP', allowedTypes: ['pdf'], isRequired: true }
    ]
  },
  {
    id: 'k3-2.5',
    componentCode: 'KOMPONEN_3',
    componentName: 'KOMPONEN 3 — PELAKSANAAN',
    indicatorCode: '2',
    indicatorName: 'Ketersediaan LPLPP',
    code: '2.5',
    title: 'Persentase perempuan penerima manfaat LPLPP/tahun',
    explanation: 'Definisi: Persentase peningkatan penerima manfaat perempuan yang dilayani LPLPP dalam kurun 1 tahun.',
    answerType: 'angka',
    defaultAssignedProcess: 'pelaksanaan',
    proofFields: [
      { id: 'pf-k3-2.5-1', label: 'Data Penerima Manfaat Perempuan (Excel)', allowedTypes: ['excel', 'xlsx', 'pdf'], isRequired: true }
    ]
  },
  {
    id: 'k3-2.6',
    componentCode: 'KOMPONEN_3',
    componentName: 'KOMPONEN 3 — PELAKSANAAN',
    indicatorCode: '2',
    indicatorName: 'Ketersediaan LPLPP',
    code: '2.6',
    title: 'Jumlah perempuan pelopor pembangunan (SIAP)',
    explanation: 'Definisi: Tokoh perempuan inspiratif atau kader pembangunan desa yang dibina dan diberikan apresiasi.',
    answerType: 'angka',
    defaultAssignedProcess: 'pelaksanaan',
    proofFields: [
      { id: 'pf-k3-2.6-1', label: 'Daftar Nama & Profil Perempuan Pelopor', allowedTypes: ['excel', 'xlsx', 'pdf'], isRequired: true }
    ]
  },
  {
    id: 'k3-2.7',
    componentCode: 'KOMPONEN_3',
    componentName: 'KOMPONEN 3 — PELAKSANAAN',
    indicatorCode: '2',
    indicatorName: 'Ketersediaan LPLPP',
    code: '2.7',
    title: 'Wadah data & informasi pemberdayaan perempuan',
    explanation: 'Definisi: Portal web, repositori, atau dashboard data pilah gender yang dapat diakses publik/SKPD.',
    answerType: 'ya_tidak',
    defaultAssignedProcess: 'pelaksanaan',
    proofFields: [
      { id: 'pf-k3-2.7-1', label: 'Tangkapan Layar/Link Portal Data Pilah', allowedTypes: ['jpg', 'png', 'pdf'], isRequired: true }
    ]
  },
  {
    id: 'k3-2.8',
    componentCode: 'KOMPONEN_3',
    componentName: 'KOMPONEN 3 — PELAKSANAAN',
    indicatorCode: '2',
    indicatorName: 'Ketersediaan LPLPP',
    code: '2.8',
    title: 'Program Partisipasi Laki-laki Pendukung PUG',
    explanation: 'Definisi: Inisiatif khusus atau kampanye melibat laki-laki sebagai agen perubahan dalam mendukung PUG & kesehatan keluarga.',
    answerType: 'narasi',
    defaultAssignedProcess: 'pelaksanaan',
    proofFields: [
      { id: 'pf-k3-2.8-1', label: 'Dokumen Program/Laporan Partisipasi Pria', allowedTypes: ['pdf'], isRequired: true }
    ]
  },
  // Indikator 3
  {
    id: 'k3-3.1',
    componentCode: 'KOMPONEN_3',
    componentName: 'KOMPONEN 3 — PELAKSANAAN',
    indicatorCode: '3',
    indicatorName: 'Pencegahan Kekerasan terhadap Perempuan (KtP)',
    code: '3.1',
    title: 'Kegiatan pencegahan Kekerasan terhadap Perempuan (KtP)',
    explanation: 'Definisi: Sosialisasi, advokasi, dan program pencegahan KtP di sekolah, tempat kerja, maupun komunitas.',
    answerType: 'ya_tidak',
    defaultAssignedProcess: 'pelaksanaan',
    proofFields: [
      { id: 'pf-k3-3.1-1', label: 'Dokumen Laporan Kegiatan Pencegahan KtP', allowedTypes: ['pdf'], isRequired: true }
    ]
  },
  {
    id: 'k3-3.2',
    componentCode: 'KOMPONEN_3',
    componentName: 'KOMPONEN 3 — PELAKSANAAN',
    indicatorCode: '3',
    indicatorName: 'Pencegahan Kekerasan terhadap Perempuan (KtP)',
    code: '3.2',
    title: 'Partisipasi masyarakat pencegahan KtP',
    explanation: 'Definisi: Keterlibatan aktivis, Perlindungan Anak Terpadu Berbasis Masyarakat (PATBM), atau satgas desa dalam sosialisasi.',
    answerType: 'narasi',
    defaultAssignedProcess: 'pelaksanaan',
    proofFields: [
      { id: 'pf-k3-3.2-1', label: 'Laporan Kegiatan Partisipasi Masyarakat (PDF)', allowedTypes: ['pdf'], isRequired: true },
      { id: 'pf-k3-3.2-2', label: 'Foto Kegiatan Sosialisasi (JPG/PNG)', allowedTypes: ['jpg', 'png'], isRequired: true }
    ]
  },
  // Indikator 4
  {
    id: 'k3-4.1',
    componentCode: 'KOMPONEN_3',
    componentName: 'KOMPONEN 3 — PELAKSANAAN',
    indicatorCode: '4',
    indicatorName: 'Layanan Korban Kekerasan',
    code: '4.1',
    title: 'Layanan bagi perempuan korban kekerasan',
    explanation: 'Definisi: Layanan pengaduan, pendampingan hukum, psikologis, dan medis bagi korban kekerasan.',
    answerType: 'ya_tidak',
    defaultAssignedProcess: 'pelaksanaan',
    proofFields: [
      { id: 'pf-k3-4.1-1', label: 'Dokumen SOP/Laporan Layanan Korban', allowedTypes: ['pdf'], isRequired: true }
    ]
  },
  {
    id: 'k3-4.2',
    componentCode: 'KOMPONEN_3',
    componentName: 'KOMPONEN 3 — PELAKSANAAN',
    indicatorCode: '4',
    indicatorName: 'Layanan Korban Kekerasan',
    code: '4.2',
    title: 'Partisipasi masyarakat penyediaan layanan',
    explanation: 'Definisi: Kemitraan dengan LBH, LSM, atau rumah aman swadaya masyarakat dalam mendampingi korban.',
    answerType: 'narasi',
    defaultAssignedProcess: 'pelaksanaan',
    proofFields: [
      { id: 'pf-k3-4.2-1', label: 'Laporan Pendampingan/Layanan (PDF)', allowedTypes: ['pdf'], isRequired: true },
      { id: 'pf-k3-4.2-2', label: 'Foto/Dokumentasi Layanan (JPG/PNG)', allowedTypes: ['jpg', 'png'], isRequired: true }
    ]
  },
  // Indikator 5
  {
    id: 'k3-5.1',
    componentCode: 'KOMPONEN_3',
    componentName: 'KOMPONEN 3 — PELAKSANAAN',
    indicatorCode: '5',
    indicatorName: 'UPTD PPA',
    code: '5.1',
    title: 'Penguatan/pengembangan UPTD PPA',
    explanation: 'Definisi: Keberadaan SK Pembentukan & penyediaan SDM/anggaran operasional UPTD PPA Kabupaten Tanah Bumbu.',
    answerType: 'ya_tidak',
    defaultAssignedProcess: 'pelaksanaan',
    proofFields: [
      { id: 'pf-k3-5.1-1', label: 'SK Pembentukan & Kelembagaan UPTD PPA', allowedTypes: ['pdf'], isRequired: true }
    ]
  },
  {
    id: 'k3-5.2',
    componentCode: 'KOMPONEN_3',
    componentName: 'KOMPONEN 3 — PELAKSANAAN',
    indicatorCode: '5',
    indicatorName: 'UPTD PPA',
    code: '5.2',
    title: 'UPTD PPA terstandarisasi',
    explanation: 'Definisi: Pemenuhan Standar Pelayanan Minimal (SPM) dan kelayakan fasilitas UPTD PPA.',
    answerType: 'ya_tidak',
    defaultAssignedProcess: 'pelaksanaan',
    proofFields: [
      { id: 'pf-k3-5.2-1', label: 'Dokumen Standarisasi SPM UPTD PPA', allowedTypes: ['pdf'], isRequired: true }
    ]
  },
  {
    id: 'k3-5.3',
    componentCode: 'KOMPONEN_3',
    componentName: 'KOMPONEN 3 — PELAKSANAAN',
    indicatorCode: '5',
    indicatorName: 'UPTD PPA',
    code: '5.3',
    title: 'Persentase korban dapat layanan komprehensif',
    explanation: 'Definisi: Rasio korban kekerasan terlayani secara tuntas hingga pemulihan psikososial/hukum (%)',
    answerType: 'angka',
    defaultAssignedProcess: 'pelaksanaan',
    proofFields: [
      { id: 'pf-k3-5.3-1', label: 'Data Penanganan Kasus UPTD PPA', allowedTypes: ['excel', 'xlsx', 'pdf'], isRequired: true }
    ]
  },
  // Indikator 6
  {
    id: 'k3-6.1',
    componentCode: 'KOMPONEN_3',
    componentName: 'KOMPONEN 3 — PELAKSANAAN',
    indicatorCode: '6',
    indicatorName: 'Peningkatan Kualitas Keluarga',
    code: '6.1',
    title: 'Program peningkatan kualitas keluarga (KG)',
    explanation: 'Definisi: Pelaksanaan program Ketahanan Keluarga (PUSPAGA, parenting, pencegahan pernikahan anak).',
    answerType: 'ya_tidak',
    defaultAssignedProcess: 'pelaksanaan',
    proofFields: [
      { id: 'pf-k3-6.1-1', label: 'Dokumen Laporan Program Ketahanan Keluarga', allowedTypes: ['pdf'], isRequired: true }
    ]
  },
  {
    id: 'k3-6.2',
    componentCode: 'KOMPONEN_3',
    componentName: 'KOMPONEN 3 — PELAKSANAAN',
    indicatorCode: '6',
    indicatorName: 'Peningkatan Kualitas Keluarga',
    code: '6.2',
    title: 'Partisipasi masyarakat dalam ketahanan keluarga',
    explanation: 'Definisi: Pelibatan TP-PKK, Forum Anak, dan Ormas dalam pembinaan keluarga.',
    answerType: 'narasi',
    defaultAssignedProcess: 'pelaksanaan',
    proofFields: [
      { id: 'pf-k3-6.2-1', label: 'Laporan Pembinaan Keluarga (PDF)', allowedTypes: ['pdf'], isRequired: true },
      { id: 'pf-k3-6.2-2', label: 'Foto Dokumentasi Kegiatan (JPG/PNG)', allowedTypes: ['jpg', 'png'], isRequired: true }
    ]
  },
  // Indikator 7
  {
    id: 'k3-7.1',
    componentCode: 'KOMPONEN_3',
    componentName: 'KOMPONEN 3 — PELAKSANAAN',
    indicatorCode: '7',
    indicatorName: 'LPLPKK',
    code: '7.1',
    title: 'Ketersediaan Lembaga Penyedia Layanan Peningkatan Kualitas Keluarga',
    explanation: 'Definisi: Keberadaan PUSPAGA (Pusat Pembelajaran Keluarga) atau konseling keluarga di daerah.',
    answerType: 'ya_tidak',
    defaultAssignedProcess: 'pelaksanaan',
    proofFields: [
      { id: 'pf-k3-7.1-1', label: 'SK/Dokumen Kelembagaan PUSPAGA', allowedTypes: ['pdf'], isRequired: true }
    ]
  },
  // Indikator 8
  {
    id: 'k3-8.1',
    componentCode: 'KOMPONEN_3',
    componentName: 'KOMPONEN 3 — PELAKSANAAN',
    indicatorCode: '8',
    indicatorName: 'Program Berbasis Kewilayahan',
    code: '8.1',
    title: 'Program pembangunan berbasis kewilayahan responsif gender',
    explanation: 'Definisi: Program pembangunan tingkat desa/kecamatan yang mengarusutamakan gender (misal Desa Ramah Perempuan & Peduli Anak - DRPPA).',
    answerType: 'ya_tidak',
    defaultAssignedProcess: 'pelaksanaan',
    proofFields: [
      { id: 'pf-k3-8.1-1', label: 'Dokumen Program Pembangunan Kewilayahan RG', allowedTypes: ['pdf'], isRequired: true }
    ]
  },
  {
    id: 'k3-8.2',
    componentCode: 'KOMPONEN_3',
    componentName: 'KOMPONEN 3 — PELAKSANAAN',
    indicatorCode: '8',
    indicatorName: 'Program Berbasis Kewilayahan',
    code: '8.2',
    title: 'Persentase desa/kelurahan dengan program DRPPA/RBI',
    explanation: 'Definisi: Rasio jumlah Desa/Kelurahan yang telah merealisasikan program DRPPA/RBI dibanding total desa di Tanah Bumbu.',
    answerType: 'angka',
    defaultAssignedProcess: 'pelaksanaan',
    proofFields: [
      { id: 'pf-k3-8.2-1', label: 'Data Perhitungan Desa/Kelurahan DRPPA', allowedTypes: ['excel', 'xlsx', 'pdf'], isRequired: true }
    ]
  },
  // Indikator 9
  {
    id: 'k3-9.1',
    componentCode: 'KOMPONEN_3',
    componentName: 'KOMPONEN 3 — PELAKSANAAN',
    indicatorCode: '9',
    indicatorName: 'Outcome Penyelenggaraan PUG',
    code: '9.1',
    title: 'Mendukung peningkatan IPG (Indeks Pembangunan Gender)',
    explanation: 'Definisi: Dampak program terhadap perbaikan rasio capaian IPG Kabupaten Tanah Bumbu.',
    answerType: 'ya_tidak',
    defaultAssignedProcess: 'pelaksanaan',
    proofFields: [
      { id: 'pf-k3-9.1-1', label: 'Data/Dokumen Analisis Capaian IPG', allowedTypes: ['pdf'], isRequired: true }
    ]
  },
  {
    id: 'k3-9.2',
    componentCode: 'KOMPONEN_3',
    componentName: 'KOMPONEN 3 — PELAKSANAAN',
    indicatorCode: '9',
    indicatorName: 'Outcome Penyelenggaraan PUG',
    code: '9.2',
    title: 'Mendukung penurunan IKG (Indeks Ketimpangan Gender)',
    explanation: 'Definisi: Dampak program terhadap pengurangan angka ketimpangan gender daerah.',
    answerType: 'ya_tidak',
    defaultAssignedProcess: 'pelaksanaan',
    proofFields: [
      { id: 'pf-k3-9.2-1', label: 'Data/Dokumen Analisis Penurunan IKG', allowedTypes: ['pdf'], isRequired: true }
    ]
  },
  {
    id: 'k3-9.3',
    componentCode: 'KOMPONEN_3',
    componentName: 'KOMPONEN 3 — PELAKSANAAN',
    indicatorCode: '9',
    indicatorName: 'Outcome Penyelenggaraan PUG',
    code: '9.3',
    title: 'Jumlah kepala desa/kelurahan perempuan',
    explanation: 'Definisi: Jumlah keterwakilan perempuan sebagai Kepala Desa atau Lurah di Kabupaten Tanah Bumbu.',
    answerType: 'angka',
    defaultAssignedProcess: 'pelaksanaan',
    proofFields: [
      { id: 'pf-k3-9.3-1', label: 'Daftar Nama Kades/Lurah Perempuan', allowedTypes: ['excel', 'xlsx', 'pdf'], isRequired: true }
    ]
  },
  // Indikator 10
  {
    id: 'k3-10.1',
    componentCode: 'KOMPONEN_3',
    componentName: 'KOMPONEN 3 — PELAKSANAAN',
    indicatorCode: '10',
    indicatorName: 'Sarana Prasarana Responsif Gender',
    code: '10.1',
    title: 'Sarana & prasarana responsif gender',
    explanation: 'Definisi: Ketersediaan ruang laktasi, toilet terpisah pria/wanita, bidang miring disabilitas, dan ruang bermain anak di fasilitas publik & kantor SKPD.',
    answerType: 'ya_tidak',
    defaultAssignedProcess: 'pelaksanaan',
    proofFields: [
      { id: 'pf-k3-10.1-1', label: 'Dokumentasi Sarana Prasarana (Foto/PDF)', allowedTypes: ['jpg', 'png', 'pdf'], isRequired: true }
    ]
  },
  // Indikator 11
  {
    id: 'k3-11.1',
    componentCode: 'KOMPONEN_3',
    componentName: 'KOMPONEN 3 — PELAKSANAAN',
    indicatorCode: '11',
    indicatorName: 'Pembinaan Kewilayahan',
    code: '11.1',
    title: 'Pembinaan PUG ke Desa/Kel/Kecamatan',
    explanation: 'Definisi: Kegiatan fasilitasi, bimtek, atau pendampingan pelaksanaan PUG ke tingkat kecamatan dan desa.',
    answerType: 'ya_tidak',
    defaultAssignedProcess: 'pelaksanaan',
    proofFields: [
      { id: 'pf-k3-11.1-1', label: 'Laporan Pembinaan PUG Kecamatan/Desa', allowedTypes: ['pdf'], isRequired: true }
    ]
  },
  // Indikator 12
  {
    id: 'k3-12.1',
    componentCode: 'KOMPONEN_3',
    componentName: 'KOMPONEN 3 — PELAKSANAAN',
    indicatorCode: '12',
    indicatorName: 'D/KRPPA dan RBI',
    code: '12.1',
    title: 'Penguatan D/KRPPA dan/atau RBI',
    explanation: 'Definisi: Penguatan kebijakan Desa Ramah Perempuan dan Peduli Anak (DRPPA) atau Ruang Bersama Indonesia (RBI).',
    answerType: 'ya_tidak',
    defaultAssignedProcess: 'pelaksanaan',
    proofFields: [
      { id: 'pf-k3-12.1-1', label: 'Dokumen Penguatan DRPPA/RBI', allowedTypes: ['pdf'], isRequired: true }
    ]
  },
  {
    id: 'k3-12.2',
    componentCode: 'KOMPONEN_3',
    componentName: 'KOMPONEN 3 — PELAKSANAAN',
    indicatorCode: '12',
    indicatorName: 'D/KRPPA dan RBI',
    code: '12.2',
    title: 'Persentase Desa/Kel yang inisiasi D/KRPPA/RBI',
    explanation: 'Definisi: Proporsi desa/kelurahan yang secara mandiri mengalokasikan alokasi dana desa untuk DRPPA.',
    answerType: 'angka',
    defaultAssignedProcess: 'pelaksanaan',
    proofFields: [
      { id: 'pf-k3-12.2-1', label: 'Data Inisiasi DRPPA/RBI (Excel)', allowedTypes: ['excel', 'xlsx', 'pdf'], isRequired: true }
    ]
  },
  {
    id: 'k3-12.3',
    componentCode: 'KOMPONEN_3',
    componentName: 'KOMPONEN 3 — PELAKSANAAN',
    indicatorCode: '12',
    indicatorName: 'D/KRPPA dan RBI',
    code: '12.3',
    title: 'Jumlah D/KRPPA/RBI meningkat dari tahun lalu',
    explanation: 'Definisi: Pertumbuhan kuantitas desa DRPPA aktif di Kabupaten Tanah Bumbu.',
    answerType: 'angka',
    defaultAssignedProcess: 'pelaksanaan',
    proofFields: [
      { id: 'pf-k3-12.3-1', label: 'Data Perbandingan Jumlah DRPPA', allowedTypes: ['excel', 'xlsx', 'pdf'], isRequired: true }
    ]
  },

  // ================= KOMPONEN 4: PEMANTAUAN =================
  {
    id: 'm-1.1',
    componentCode: 'KOMPONEN_4',
    componentName: 'KOMPONEN 4 — PEMANTAUAN',
    indicatorCode: '1',
    indicatorName: 'Pemantauan PUG',
    code: '1.1',
    title: 'Regulasi/kebijakan teknis pemantauan PUG',
    explanation: 'Definisi: Aturan atau instrumen teknis baku (GMC) yang digunakan untuk memantau pelaksanaan PUG di SKPD.',
    answerType: 'ya_tidak',
    defaultAssignedProcess: 'pemantauan',
    proofFields: [
      { id: 'pf-m1.1-1', label: 'Dokumen Regulasi Pemantauan PUG', allowedTypes: ['pdf'], isRequired: true }
    ]
  },
  {
    id: 'm-1.2',
    componentCode: 'KOMPONEN_4',
    componentName: 'KOMPONEN 4 — PEMANTAUAN',
    indicatorCode: '1',
    indicatorName: 'Pemantauan PUG',
    code: '1.2',
    title: 'Pemantauan berkala atas penyelenggaraan PUG',
    explanation: 'Definisi: Risalah atau laporan monitoring berkala (triwulanan/semesteran) oleh Tim Pokja PUG.',
    answerType: 'ya_tidak',
    defaultAssignedProcess: 'pemantauan',
    proofFields: [
      { id: 'pf-m1.2-1', label: 'Laporan Pemantauan Berkala (GMC)', allowedTypes: ['pdf'], isRequired: true }
    ]
  },

  // ================= KOMPONEN 5: EVALUASI =================
  {
    id: 'e-1.1',
    componentCode: 'KOMPONEN_5',
    componentName: 'KOMPONEN 5 — EVALUASI',
    indicatorCode: '1',
    indicatorName: 'Evaluasi & Tindak Lanjut PUG',
    code: '1.1',
    title: 'Regulasi/kebijakan teknis evaluasi PUG',
    explanation: 'Definisi: Panduan atau SK evaluasi mandiri PUG Kabupaten Tanah Bumbu.',
    answerType: 'ya_tidak',
    defaultAssignedProcess: 'evaluasi',
    proofFields: [
      { id: 'pf-e1.1-1', label: 'Dokumen Regulasi Evaluasi PUG', allowedTypes: ['pdf'], isRequired: true }
    ]
  },
  {
    id: 'e-1.2',
    componentCode: 'KOMPONEN_5',
    componentName: 'KOMPONEN 5 — EVALUASI',
    indicatorCode: '1',
    indicatorName: 'Evaluasi & Tindak Lanjut PUG',
    code: '1.2',
    title: 'Evaluasi penyelenggaraan PUG tiap tahun',
    explanation: 'Definisi: Dokumen laporan Evaluasi Mandiri APE tahunan yang disusun oleh Tim Penggerak PUG.',
    answerType: 'ya_tidak',
    defaultAssignedProcess: 'evaluasi',
    proofFields: [
      { id: 'pf-e1.2-1', label: 'Laporan Evaluasi Mandiri PUG Tahunan', allowedTypes: ['pdf'], isRequired: true }
    ]
  },
  {
    id: 'e-1.3',
    componentCode: 'KOMPONEN_5',
    componentName: 'KOMPONEN 5 — EVALUASI',
    indicatorCode: '1',
    indicatorName: 'Evaluasi & Tindak Lanjut PUG',
    code: '1.3',
    title: 'Hasil evaluasi ditindaklanjuti',
    explanation: 'Definisi: Dokumen rencana aksi perbaikan atau rekomendasi tindak lanjut hasil evaluasi tahun sebelumnya.',
    answerType: 'ya_tidak',
    defaultAssignedProcess: 'evaluasi',
    proofFields: [
      { id: 'pf-e1.3-1', label: 'Dokumen Tindak Lanjut Evaluasi', allowedTypes: ['pdf'], isRequired: true }
    ]
  },
  {
    id: 'e-1.4',
    componentCode: 'KOMPONEN_5',
    componentName: 'KOMPONEN 5 — EVALUASI',
    indicatorCode: '1',
    indicatorName: 'Evaluasi & Tindak Lanjut PUG',
    code: '1.4',
    title: 'Penghargaan PUG setahun terakhir',
    explanation: 'Definisi: Prestasi, piala, atau Anugerah Parahita Ekapraya (APE) maupun inovasi PUG yang diraih daerah.',
    answerType: 'narasi',
    defaultAssignedProcess: 'evaluasi',
    proofFields: [
      { id: 'pf-e1.4-1', label: 'Sertifikat/Piagam/Dokumen Penghargaan', allowedTypes: ['jpg', 'png', 'pdf'], isRequired: true }
    ]
  },

  // ================= KOMPONEN 6: PENGAWASAN =================
  {
    id: 'w-1.1',
    componentCode: 'KOMPONEN_6',
    componentName: 'KOMPONEN 6 — PENGAWASAN',
    indicatorCode: '1',
    indicatorName: 'Pengawasan APIP / Inspektorat',
    code: '1.1',
    title: 'Regulasi/kebijakan teknis pengawasan internal PUG',
    explanation: 'Definisi: Juknis atau pedoman audit PPRG yang digunakan oleh Inspektorat Daerah (GAT).',
    answerType: 'ya_tidak',
    defaultAssignedProcess: 'pengawasan',
    proofFields: [
      { id: 'pf-w1.1-1', label: 'Dokumen Pedoman Audit PPRG Inspektorat', allowedTypes: ['pdf'], isRequired: true }
    ]
  },
  {
    id: 'w-1.2',
    componentCode: 'KOMPONEN_6',
    componentName: 'KOMPONEN 6 — PENGAWASAN',
    indicatorCode: '1',
    indicatorName: 'Pengawasan APIP / Inspektorat',
    code: '1.2',
    title: 'Rekomendasi APIP/Inspektorat atas PUG',
    explanation: 'Definisi: Catatan LHP (Laporan Hasil Pemeriksaan) atau rekomendasi perbaikan penganggaran gender ke SKPD.',
    answerType: 'ya_tidak',
    defaultAssignedProcess: 'pengawasan',
    proofFields: [
      { id: 'pf-w1.2-1', label: 'Dokumen LHP / Rekomendasi APIP', allowedTypes: ['pdf'], isRequired: true }
    ]
  },
  {
    id: 'w-1.3',
    componentCode: 'KOMPONEN_6',
    componentName: 'KOMPONEN 6 — PENGAWASAN',
    indicatorCode: '1',
    indicatorName: 'Pengawasan APIP / Inspektorat',
    code: '1.3',
    title: 'Persentase PD yang diaudit internal PUG',
    explanation: 'Definisi: Rasio SKPD yang diaudit penganggaran/perencanaannya oleh Inspektorat dalam 1 tahun anggaran (%)',
    answerType: 'angka',
    defaultAssignedProcess: 'pengawasan',
    proofFields: [
      { id: 'pf-w1.3-1', label: 'Data Hasil Audit PPRG per SKPD', allowedTypes: ['excel', 'xlsx', 'pdf'], isRequired: true }
    ]
  },

  // ================= KOMPONEN 7: PELAPORAN =================
  {
    id: 'r-1.1',
    componentCode: 'KOMPONEN_7',
    componentName: 'KOMPONEN 7 — PELAPORAN',
    indicatorCode: '1',
    indicatorName: 'Pelaporan Akuntabilitas PUG',
    code: '1.1',
    title: 'Regulasi/kebijakan teknis pelaporan PUG',
    explanation: 'Definisi: Surat edaran atau pedoman integrasi PUG dalam LAKIP / LKjIP Daerah.',
    answerType: 'ya_tidak',
    defaultAssignedProcess: 'pelaporan',
    proofFields: [
      { id: 'pf-r1.1-1', label: 'Dokumen Regulasi Pelaporan PUG', allowedTypes: ['pdf'], isRequired: true }
    ]
  },
  {
    id: 'r-1.2',
    componentCode: 'KOMPONEN_7',
    componentName: 'KOMPONEN 7 — PELAPORAN',
    indicatorCode: '1',
    indicatorName: 'Pelaporan Akuntabilitas PUG',
    code: '1.2',
    title: 'Penyelenggaraan PUG dilaporkan dalam LAKIP',
    explanation: 'Definisi: Terdapat bab khusus atau sub-bab PUG yang terukur dalam Laporan Akuntabilitas Kinerja Instansi Pemerintah (LAKIP) Pemkab Tanah Bumbu.',
    answerType: 'ya_tidak',
    defaultAssignedProcess: 'pelaporan',
    proofFields: [
      { id: 'pf-r1.2-1', label: 'Dokumen LAKIP (Bagian Relevan PUG)', allowedTypes: ['pdf'], isRequired: true }
    ]
  },
  {
    id: 'r-1.3',
    componentCode: 'KOMPONEN_7',
    componentName: 'KOMPONEN 7 — PELAPORAN',
    indicatorCode: '1',
    indicatorName: 'Pelaporan Akuntabilitas PUG',
    code: '1.3',
    title: 'Persentase PD integrasi PUG dalam LKj PD',
    explanation: 'Definisi: Persentase Perangkat Daerah yang melaporkan kinerja PUG secara konsisten di LKjIP masing-masing.',
    answerType: 'angka',
    defaultAssignedProcess: 'pelaporan',
    proofFields: [
      { id: 'pf-r1.3-1', label: 'Rekapitulasi Integrasi PUG di LKjIP PD', allowedTypes: ['excel', 'xlsx', 'pdf'], isRequired: true }
    ]
  },

  // ================= KOMPONEN TAMBAHAN: INOVASI =================
  {
    id: 'in-1.1',
    componentCode: 'KOMPONEN_INOVASI',
    componentName: 'KOMPONEN TAMBAHAN — INOVASI',
    indicatorCode: '1',
    indicatorName: 'Inovasi PUG Daerah',
    code: '1.1',
    title: 'Inovasi unggulan PUG (narasi lengkap + dampak terukur)',
    explanation: 'Definisi: Inovasi pelayanan atau aplikasi berbasis gender yang unik di Kabupaten Tanah Bumbu (e.g. SI-PUG, Layanan Keliling Perlindungan Perempuan, Pasar Ramah Gender). Memerlukan dokumen narasi, foto dokumentasi, serta tautan video/publikasi.',
    answerType: 'narasi',
    defaultAssignedProcess: 'pelaksanaan',
    proofFields: [
      { id: 'pf-in1.1-1', label: 'Dokumen Narasi Inovasi (PDF/Word)', allowedTypes: ['pdf', 'docx', 'doc'], isRequired: true },
      { id: 'pf-in1.1-2', label: 'Foto/Dokumentasi Inovasi (Gambar)', allowedTypes: ['jpg', 'png'], isRequired: true },
      { id: 'pf-in1.1-3', label: 'Link Video / Publikasi Inovasi (Situs/Youtube)', allowedTypes: ['pdf', 'txt'], isRequired: false }
    ]
  }
];

export const INITIAL_ANALYSIS_TOOLS: AnalysisTool[] = [
  {
    id: 'tool-gap',
    processCode: 'perencanaan',
    processName: 'Perencanaan',
    code: 'GAP',
    title: 'Gender Analysis Pathway (GAP)',
    description: 'Alat analisis gender 4 langkah untuk mengidentifikasi isu gender pada perencanaan program/kegiatan pembangunan.',
    templateFileName: 'Template_GAP_Tanah_Bumbu.xlsx',
    guideFileName: 'Panduan_Pengisian_GAP_KemenPPPA.pdf',
    templateFileType: 'Excel Spreadsheet (.xlsx)'
  },
  {
    id: 'tool-gab',
    processCode: 'penganggaran',
    processName: 'Penganggaran',
    code: 'GAB',
    title: 'Gender Action Budget (GAB / GBS)',
    description: 'Lembar Pernyataan Anggaran Responsif Gender (Gender Budget Statement) untuk menyusun alokasi anggaran responsif gender.',
    templateFileName: 'Template_GBS_Anggaran_Gender.xlsx',
    guideFileName: 'Juknis_Penyusunan_GBS_APBD.pdf',
    templateFileType: 'Excel Spreadsheet (.xlsx)'
  },
  {
    id: 'tool-procurement',
    processCode: 'pelaksanaan',
    processName: 'Pelaksanaan',
    code: 'GR-Procurement',
    title: 'Gender Responsive Procurement',
    description: 'Panduan pengadaan barang dan jasa pemerintah daerah yang inklusif dan memprioritaskan penyedia barang/jasa perempuan.',
    templateFileName: 'Checklist_Pengadaan_Responsif_Gender.docx',
    guideFileName: 'Panduan_GR_Procurement.pdf',
    templateFileType: 'Word Document (.docx)'
  },
  {
    id: 'tool-services',
    processCode: 'pelaksanaan',
    processName: 'Pelaksanaan',
    code: 'GR-Public-Services',
    title: 'Gender Responsive Public Services',
    description: 'Instrumen penilaian dan penyediaan fasilitas layanan publik yang ramah gender, anak, dan disabilitas.',
    templateFileName: 'Instrumen_Layanan_Publik_RG.xlsx',
    guideFileName: 'Panduan_Standardisasi_Layanan_Publik.pdf',
    templateFileType: 'Excel Spreadsheet (.xlsx)'
  },
  {
    id: 'tool-gmc',
    processCode: 'pemantauan',
    processName: 'Pemantauan',
    code: 'GMC',
    title: 'Gender Monitoring Checklist (GMC)',
    description: 'Daftar pemantauan berkala untuk mengukur progres pelaksanaan program responsif gender per triwulan.',
    templateFileName: 'Form_Pemantauan_GMC.xlsx',
    guideFileName: 'Panduan_Pemantauan_PUG_GMC.pdf',
    templateFileType: 'Excel Spreadsheet (.xlsx)'
  },
  {
    id: 'tool-get',
    processCode: 'evaluasi',
    processName: 'Evaluasi',
    code: 'GET',
    title: 'Gender Evaluation Tool (GET)',
    description: 'Alat evaluasi tahunan untuk mengukur dampak akhir dan efektivitas capaian PUG daerah.',
    templateFileName: 'Instrumen_GET_Evaluasi_Mandiri.xlsx',
    guideFileName: 'Petunjuk_Teknis_Evaluasi_GET.pdf',
    templateFileType: 'Excel Spreadsheet (.xlsx)'
  },
  {
    id: 'tool-gat',
    processCode: 'pengawasan',
    processName: 'Pengawasan',
    code: 'GAT',
    title: 'Gender Audit Tool (GAT)',
    description: 'Instrumen audit internal Inspektorat untuk mereview kepatuhan penganggaran & pelaksanaan PUG.',
    templateFileName: 'Instrumen_Audit_GAT_Inspektorat.xlsx',
    guideFileName: 'Pedoman_Audit_PPRG_APIP.pdf',
    templateFileType: 'Excel Spreadsheet (.xlsx)'
  },
  {
    id: 'tool-gar',
    processCode: 'pelaporan',
    processName: 'Pelaporan',
    code: 'GAR',
    title: 'Gender Accountability Report (GAR)',
    description: 'Format laporan akuntabilitas kinerja PUG yang siap diintegrasikan ke LAKIP / LKjIP Pemerintah Kabupaten.',
    templateFileName: 'Template_Laporan_GAR_LAKIP.docx',
    guideFileName: 'Panduan_Penyusunan_GAR.pdf',
    templateFileType: 'Word Document (.docx)'
  }
];

export const INITIAL_TIMELINE_EVENTS: TimelineEvent[] = [
  {
    id: 'evt-1',
    title: 'Pembukaan Portal Input Evaluasi Mandiri PUG 2026',
    date: '2026-08-01',
    description: 'Seluruh SKPD dapat mulai mengisi jawaban dan mengunggah bukti dukung per indikator.',
    status: 'ongoing',
    category: 'deadline'
  },
  {
    id: 'evt-2',
    title: 'Batas Akhir Unggah Bukti Dukung Tahap I',
    date: '2026-09-15',
    description: 'Batas waktu akhir pengisian dan pengunggahan file bukti dukung wajib oleh SKPD.',
    status: 'upcoming',
    category: 'deadline'
  },
  {
    id: 'evt-3',
    title: 'Verifikasi & Validasi Internal Pokja PUG',
    date: '2026-09-20',
    description: 'Super Admin Bappeda & DP3AP2KB melakukan pemeriksaan dan memberikan catatan revisi jika ada file yang kurang.',
    status: 'upcoming',
    category: 'verifikasi'
  },
  {
    id: 'evt-4',
    title: 'Finalisasi Dokumen Laporan APE Kab. Tanah Bumbu',
    date: '2026-10-10',
    description: 'Penarikan data bukti dukung terbaik dan pengompilasian berkas ke Kementerian PPPA RI.',
    status: 'upcoming',
    category: 'evaluasi'
  },
  {
    id: 'evt-5',
    title: 'Evaluasi Lapangan / Verifikasi Hybrid Kemen PPPA',
    date: '2026-11-05',
    description: 'Penilaian langsung dari Tim Evaluator Pusat Anugerah Parahita Ekapraya.',
    status: 'upcoming',
    category: 'pengumuman'
  }
];

export const INITIAL_MACRO_INDICATORS: MacroIndicator[] = [
  { year: 2024, ipg: 89.50, ikg: 0.450, targetIpg: 90.00, targetIkg: 0.430, lastUpdated: '2024-12-31' },
  { year: 2025, ipg: 90.25, ikg: 0.435, targetIpg: 91.50, targetIkg: 0.410, lastUpdated: '2025-12-31' },
  { year: 2026, ipg: 91.45, ikg: 0.421, targetIpg: 93.00, targetIkg: 0.380, lastUpdated: '2026-07-26' }
];
