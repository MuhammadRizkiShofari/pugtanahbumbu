import { NewsItem } from '../types';

export const INITIAL_NEWS: NewsItem[] = [
  {
    id: 'news-1',
    title: 'Peraturan Bupati Tanah Bumbu No. 18 Tahun 2024 tentang Pedoman Pelaksanaan PUG di Daerah',
    category: 'peraturan',
    description: 'Regulasi resmi acuan utama bagi seluruh SKPD dalam merencanakan dan menganggarkan program berperspektif gender (PPRG).',
    publishedAt: '2026-01-10',
    fileName: 'Perbup_TanahBumbu_No_18_2024_PUG.pdf',
    fileType: 'pdf',
    fileSize: '2.4 MB',
    uploadedBy: 'Bappedalitbang Kab. Tanah Bumbu'
  },
  {
    id: 'news-2',
    title: 'Slide Paparan Sosialisasi Penyusunan Gender Analysis Pathway (GAP) & GBS Tahun 2026',
    category: 'materi_ppt',
    description: 'Bahan presentasi narasumber Kemen PPPA untuk Bimbingan Teknis Pokja PUG dan Kasubag Perencanaan SKPD.',
    publishedAt: '2026-02-04',
    fileName: 'Materi_Sosialisasi_GAP_GBS_Tanbu_2026.pptx',
    fileType: 'pptx',
    fileSize: '5.8 MB',
    uploadedBy: 'DP3AP2KB Kab. Tanah Bumbu'
  },
  {
    id: 'news-3',
    title: 'Buku Pedoman Practical Petunjuk Teknis Verifikasi Dokumen PPRG SKPD',
    category: 'pedoman',
    description: 'Panduan teknis bagi verifikator Bappedalitbang dan Inspektorat dalam menelaah lembar GAP dan Gender Budget Statement.',
    publishedAt: '2026-01-25',
    fileName: 'Pedoman_Teknis_Verifikasi_PPRG_2026.pdf',
    fileType: 'pdf',
    fileSize: '3.1 MB',
    uploadedBy: 'Tim Verifikator Pokja PUG'
  },
  {
    id: 'news-4',
    title: 'Infografis Capaian Indeks Pembangunan Gender (IPG) & IKG Kabupaten Tanah Bumbu',
    category: 'infografis',
    description: 'Ringkasan visual tren perkembangan IPG dan IKG Kabupaten Tanah Bumbu tahun 2022 - 2025.',
    publishedAt: '2026-02-15',
    fileName: 'Infografis_IPG_IKG_TanahBumbu.png',
    fileType: 'png',
    fileSize: '1.2 MB',
    imageUrl: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=800&q=80',
    uploadedBy: 'Dinas Kominfo & Bappedalitbang'
  },
  {
    id: 'news-5',
    title: 'Dokumentasi Rapat Koordinasi Tim Pokja Focal Point PUG Antar SKPD',
    category: 'gambar_pelaksanaan',
    description: 'Foto kegiatan pelaksanaan Rakor evaluasi pelaporan APE dan penyelarasan indikator kinerja SKPD.',
    publishedAt: '2026-02-20',
    fileName: 'Foto_Rakor_FocalPoint_PUG_2026.png',
    fileType: 'png',
    fileSize: '2.9 MB',
    imageUrl: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=800&q=80',
    imageUrls: [
      'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1543269865-cbf427effbad?auto=format&fit=crop&w=800&q=80'
    ],
    uploadedBy: 'Sekretariat PUG'
  },
  {
    id: 'news-6',
    title: 'Video Edukasi: Memahami Konsep PPRG dan Penerapan GAP di SKPD',
    category: 'video_youtube',
    description: 'Video tutorial lengkap langkah-langkah input analisis gender dalam perencanaan pembangunan daerah.',
    publishedAt: '2026-01-18',
    youtubeUrl: 'https://www.youtube.com/watch?v=M7lc1UVf-VE',
    youtubeEmbedId: 'M7lc1UVf-VE',
    uploadedBy: 'Tim Pengembang SI-PUG'
  },
  {
    id: 'news-7',
    title: 'Permendagri No. 67 Tahun 2011 tentang Pedoman PUG di Daerah',
    category: 'peraturan',
    description: 'Landasan hukum kementerian dalam negeri mengenai pembentukan tim pokja dan focal point PUG provinsi/kabupaten.',
    publishedAt: '2025-11-12',
    fileName: 'Permendagri_67_2011_PUG.pdf',
    fileType: 'pdf',
    fileSize: '1.8 MB',
    uploadedBy: 'Bappedalitbang Kab. Tanah Bumbu'
  },
  {
    id: 'news-8',
    title: 'Materi Bimbingan Teknis Integrasi PUG dalam Renja & RKA SKPD',
    category: 'materi_ppt',
    description: 'Panduan teknis pengintegrasian indikator gender ke dalam Rencana Kerja (Renja) dan Rencana Kerja Anggaran (RKA).',
    publishedAt: '2026-02-10',
    fileName: 'Materi_Bimtek_Integrasi_Renja_RKA.pptx',
    fileType: 'pptx',
    fileSize: '4.2 MB',
    uploadedBy: 'Bappedalitbang Kab. Tanah Bumbu'
  }
];
