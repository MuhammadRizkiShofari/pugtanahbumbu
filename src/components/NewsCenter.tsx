import React, { useState, useEffect } from 'react';
import { SKPDAccount, NewsItem, NewsCategory } from '../types';
import { 
  Newspaper, 
  Search, 
  FileText, 
  Presentation, 
  BookOpen, 
  Image as ImageIcon, 
  Video, 
  Download, 
  Plus, 
  Edit3, 
  Trash2, 
  ExternalLink, 
  Play, 
  CheckCircle2, 
  Loader2, 
  X, 
  Upload, 
  Save, 
  Calendar, 
  User, 
  ShieldCheck, 
  Eye, 
  Sparkles,
  FileDown,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

interface NewsCenterProps {
  currentUser: SKPDAccount;
  newsList: NewsItem[];
  onSaveNews: (news: NewsItem[]) => void;
}

export function extractYoutubeEmbedId(url?: string): string {
  if (!url) return '';
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/);
  return match ? match[1] : url.trim();
}

// Helper to convert and download image as PNG format
const downloadSingleImageAsPng = (url: string, filename: string): Promise<void> => {
  return new Promise((resolve) => {
    const cleanFilename = filename.replace(/\.[^/.]+$/, "") + '.png';
    const img = new Image();
    img.crossOrigin = 'anonymous';

    const processCanvas = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth || img.width || 800;
        canvas.height = img.naturalHeight || img.height || 600;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0);
          const pngUrl = canvas.toDataURL('image/png');
          const link = document.createElement('a');
          link.href = pngUrl;
          link.download = cleanFilename;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          resolve();
          return;
        }
      } catch (e) {
        console.warn('Canvas conversion failed, fallback to direct download link', e);
      }
      const link = document.createElement('a');
      link.href = url;
      link.download = cleanFilename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      resolve();
    };

    img.onload = processCanvas;
    img.onerror = () => {
      const link = document.createElement('a');
      link.href = url;
      link.download = cleanFilename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      resolve();
    };
    img.src = url;
  });
};

export const NewsCenter: React.FC<NewsCenterProps> = ({
  currentUser,
  newsList,
  onSaveNews
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('video_youtube');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Admin Modal state
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingItem, setEditingItem] = useState<NewsItem | null>(null);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isDeletingId, setIsDeletingId] = useState<string | null>(null);

  // Image Gallery Lightbox Modal state with left/right slider controls
  const [galleryModal, setGalleryModal] = useState<{
    urls: string[];
    currentIndex: number;
    title: string;
  } | null>(null);

  // Active image index for each card
  const [cardImageIndices, setCardImageIndices] = useState<Record<string, number>>({});

  // Form state
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<NewsCategory>('peraturan');
  const [description, setDescription] = useState('');
  const [publishedAt, setPublishedAt] = useState('');
  const [uploadedBy, setUploadedBy] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [fileName, setFileName] = useState('');
  const [fileType, setFileType] = useState('pdf');
  const [fileSize, setFileSize] = useState('');
  const [uploadedDataUrl, setUploadedDataUrl] = useState<string | undefined>(undefined);
  const [imageUrl, setImageUrl] = useState('');
  const [imageUrls, setImageUrls] = useState<string[]>([]);

  // Keyboard navigation for Lightbox
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!galleryModal) return;
      if (e.key === 'ArrowRight') {
        setGalleryModal(prev => prev ? {
          ...prev,
          currentIndex: (prev.currentIndex + 1) % prev.urls.length
        } : null);
      } else if (e.key === 'ArrowLeft') {
        setGalleryModal(prev => prev ? {
          ...prev,
          currentIndex: (prev.currentIndex - 1 + prev.urls.length) % prev.urls.length
        } : null);
      } else if (e.key === 'Escape') {
        setGalleryModal(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [galleryModal]);

  const openGallery = (item: NewsItem, startIndex: number = 0) => {
    const urls = item.imageUrls && item.imageUrls.length > 0 
      ? item.imageUrls 
      : (item.imageUrl ? [item.imageUrl] : (item.dataUrl && item.dataUrl.startsWith('data:image') ? [item.dataUrl] : []));

    if (urls.length > 0) {
      setGalleryModal({
        urls,
        currentIndex: Math.min(startIndex, urls.length - 1),
        title: item.title
      });
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  const handleOpenModal = (item?: NewsItem) => {
    if (item) {
      setEditingItem(item);
      setTitle(item.title);
      setCategory(item.category);
      setDescription(item.description || '');
      setPublishedAt(item.publishedAt || new Date().toISOString().split('T')[0]);
      setUploadedBy(item.uploadedBy || 'Bappedalitbang Kab. Tanah Bumbu');
      setYoutubeUrl(item.youtubeUrl || '');
      setFileName(item.fileName || '');
      setFileType(item.fileType || 'pdf');
      setFileSize(item.fileSize || '');
      setUploadedDataUrl(item.dataUrl);
      setImageUrl(item.imageUrl || '');
      setImageUrls(item.imageUrls || (item.imageUrl ? [item.imageUrl] : []));
    } else {
      setEditingItem(null);
      setTitle('');
      setCategory('peraturan');
      setDescription('');
      setPublishedAt(new Date().toISOString().split('T')[0]);
      setUploadedBy('Bappedalitbang Kab. Tanah Bumbu');
      setYoutubeUrl('');
      setFileName('');
      setFileType('pdf');
      setFileSize('');
      setUploadedDataUrl(undefined);
      setImageUrl('');
      setImageUrls([]);
    }
    setIsModalOpen(true);
  };

  const compressImage = (dataUrl: string): Promise<string> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        const maxDim = 800;

        if (width > height && width > maxDim) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else if (height > maxDim) {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', 0.7));
        } else {
          resolve(dataUrl);
        }
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileName(file.name);
      const ext = file.name.split('.').pop()?.toLowerCase() || 'file';
      setFileType(ext);
      setFileSize(`${(file.size / (1024 * 1024)).toFixed(1)} MB`);

      const reader = new FileReader();
      reader.onload = async (event) => {
        const result = event.target?.result as string;
        if (['jpg', 'jpeg', 'png', 'webp'].includes(ext)) {
          const compressed = await compressImage(result);
          setUploadedDataUrl(compressed);
          setImageUrl(compressed);
        } else {
          setUploadedDataUrl(result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleMultipleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const newUrls: string[] = [];
      let loadedCount = 0;
      
      Array.from(files).forEach((file: File, index) => {
        const reader = new FileReader();
        reader.onload = async (event) => {
          const result = event.target?.result as string;
          const compressed = await compressImage(result);
          newUrls[index] = compressed;
          loadedCount++;
          if (loadedCount === files.length) {
            setImageUrls(prev => [...prev, ...newUrls].filter(Boolean));
          }
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removeImageUrl = (indexToRemove: number) => {
    setImageUrls(prev => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleSaveItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      alert('Judul berita / dokumen wajib diisi.');
      return;
    }

    setIsSaving(true);

    setTimeout(() => {
      const ytEmbed = category === 'video_youtube' ? extractYoutubeEmbedId(youtubeUrl) : undefined;
      const finalImageUrl = category === 'gambar_pelaksanaan' 
        ? (imageUrls.length > 0 ? imageUrls[0] : undefined) 
        : (imageUrl.trim() || undefined);

      const newItem: NewsItem = {
        id: editingItem ? editingItem.id : 'news-' + Date.now(),
        title: title.trim(),
        category,
        description: description.trim(),
        publishedAt: publishedAt || new Date().toISOString().split('T')[0],
        uploadedBy: uploadedBy.trim() || 'Bappedalitbang Kab. Tanah Bumbu',
        fileName: fileName.trim() || undefined,
        fileType: fileType || 'pdf',
        fileSize: fileSize || undefined,
        dataUrl: uploadedDataUrl,
        youtubeUrl: category === 'video_youtube' ? youtubeUrl.trim() : undefined,
        youtubeEmbedId: ytEmbed,
        imageUrl: finalImageUrl,
        imageUrls: category === 'gambar_pelaksanaan' ? (imageUrls.length > 0 ? imageUrls : undefined) : undefined
      };

      let updatedList: NewsItem[];
      if (editingItem) {
        updatedList = newsList.map(item => item.id === editingItem.id ? newItem : item);
        showToast('Berita / Informasi berhasil diperbarui.');
      } else {
        updatedList = [newItem, ...newsList];
        showToast('Berita / Informasi baru berhasil ditambahkan.');
      }

      onSaveNews(updatedList);
      setIsSaving(false);
      setIsModalOpen(false);
    }, 400);
  };

  const confirmDeleteItem = (id: string, itemTitle: string) => {
    setIsDeletingId(id);
    setTimeout(() => {
      const updated = newsList.filter(item => item.id !== id);
      onSaveNews(updated);
      setIsDeletingId(null);
      setDeletingId(null);
      showToast(`"${itemTitle}" berhasil dihapus.`);
    }, 400);
  };

  const handleDownload = async (item: NewsItem) => {
    // Check if item is documentation / image category or contains images
    const isImageDoc = item.category === 'gambar_pelaksanaan' || item.category === 'infografis' || Boolean(item.imageUrl || item.imageUrls?.length);
    
    if (isImageDoc) {
      const imgs = item.imageUrls && item.imageUrls.length > 0 
        ? item.imageUrls 
        : (item.imageUrl ? [item.imageUrl] : (item.dataUrl && item.dataUrl.startsWith('data:image') ? [item.dataUrl] : []));

      if (imgs.length > 0) {
        const sanitizedTitle = item.title.replace(/[^a-zA-Z0-9_\-]/g, '_').substring(0, 40);
        showToast(`Mengunduh ${imgs.length} foto dokumentasi (PNG)...`);

        for (let i = 0; i < imgs.length; i++) {
          const fname = imgs.length === 1 
            ? `${sanitizedTitle}.png` 
            : `${sanitizedTitle}_Foto_${i + 1}.png`;
          await downloadSingleImageAsPng(imgs[i], fname);
          if (imgs.length > 1) {
            await new Promise((r) => setTimeout(r, 200));
          }
        }
        return;
      }
    }

    if (item.dataUrl) {
      const link = document.createElement('a');
      link.href = item.dataUrl;
      link.download = item.fileName || `${item.title}.${item.fileType || 'pdf'}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast(`Mengunduh file "${item.fileName || item.title}"`);
      return;
    }

    // Create virtual blob download for demonstration
    const blobContent = `DOKUMEN SI-PUG KABUPATEN TANAH BUMBU\n===================================\nJudul: ${item.title}\nKategori: ${item.category}\nTanggal: ${item.publishedAt}\nSumber: ${item.uploadedBy || 'Bappedalitbang Kab. Tanah Bumbu'}\n\nDokumen ini resmi dipublikasikan melalui Sistem Informasi Pengarusutamaan Gender (SI-PUG) Pemkab Tanah Bumbu.`;
    const blob = new Blob([blobContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = item.fileName || `${item.title.replace(/[^a-zA-Z0-9]/g, '_')}.${item.fileType || 'txt'}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showToast(`Mengunduh dokumen "${item.fileName || item.title}"`);
  };

  // Filtering
  const filteredNews = newsList.filter(item => {
    const matchesCategory = selectedCategory === 'ALL' || item.category === selectedCategory;
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.description && item.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (item.fileName && item.fileName.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const getCategoryBadge = (cat: NewsCategory) => {
    switch (cat) {
      case 'peraturan':
        return <span className="bg-sky-100 text-sky-800 font-bold px-2.5 py-0.5 rounded-full text-[10px] border border-sky-200 inline-flex items-center space-x-1"><FileText className="w-3 h-3" /><span>Peraturan</span></span>;
      case 'materi_ppt':
        return <span className="bg-amber-100 text-amber-800 font-bold px-2.5 py-0.5 rounded-full text-[10px] border border-amber-200 inline-flex items-center space-x-1"><Presentation className="w-3 h-3" /><span>Materi PPT</span></span>;
      case 'pedoman':
        return <span className="bg-indigo-100 text-indigo-800 font-bold px-2.5 py-0.5 rounded-full text-[10px] border border-indigo-200 inline-flex items-center space-x-1"><BookOpen className="w-3 h-3" /><span>Pedoman</span></span>;
      case 'infografis':
        return <span className="bg-emerald-100 text-emerald-800 font-bold px-2.5 py-0.5 rounded-full text-[10px] border border-emerald-200 inline-flex items-center space-x-1"><ImageIcon className="w-3 h-3" /><span>Infografis</span></span>;
      case 'gambar_pelaksanaan':
        return <span className="bg-teal-100 text-teal-800 font-bold px-2.5 py-0.5 rounded-full text-[10px] border border-teal-200 inline-flex items-center space-x-1"><ImageIcon className="w-3 h-3" /><span>Dokumentasi Kegiatan</span></span>;
      case 'video_youtube':
        return <span className="bg-rose-100 text-rose-800 font-bold px-2.5 py-0.5 rounded-full text-[10px] border border-rose-200 inline-flex items-center space-x-1"><Video className="w-3 h-3" /><span>Video</span></span>;
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white border border-sky-500 px-4 py-3 rounded-xl shadow-2xl flex items-center space-x-2 text-xs font-semibold animate-bounce">
          <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-sky-900 via-sky-800 to-indigo-950 text-white p-6 sm:p-8 rounded-2xl shadow-md border border-sky-700/40 relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center space-x-2 bg-sky-500/20 text-sky-200 border border-sky-400/30 text-xs px-3 py-1 rounded-full mb-3">
              <Newspaper className="w-3.5 h-3.5 text-sky-300" />
              <span className="font-semibold">Pusat Informasi & Media PUG</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              Berita, Dokumen & Media PUG
            </h1>
            <p className="text-sky-200/90 text-xs sm:text-sm mt-1 max-w-2xl font-medium">
              Akses cepat peraturan resmi, materi sosialisasi PPT, pedoman teknis, infografis capaian, serta video edukasi PUG.
            </p>
          </div>

          {currentUser.isSuperAdmin && (
            <button
              onClick={() => handleOpenModal()}
              className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold rounded-xl text-xs transition-all shadow-lg shadow-amber-500/20 flex items-center space-x-2 shrink-0 self-start md:self-center"
            >
              <Plus className="w-4 h-4" />
              <span>Kelola / Tambah Berita</span>
            </button>
          )}
        </div>
      </div>

      {/* Search & Category Filter Navigation */}
      <div className="bg-white p-4 rounded-2xl border border-sky-100 shadow-sm space-y-4">
        
        {/* Search Bar */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari berita, peraturan, nama file, atau video..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-sky-500/50 focus:bg-white transition-all"
          />
        </div>

        {/* Categories Bar */}
        <div className="flex items-center space-x-2 overflow-x-auto pb-1 scrollbar-none text-xs">
          <button
            onClick={() => setSelectedCategory('video_youtube')}
            className={`px-3 py-2 rounded-xl font-bold whitespace-nowrap flex items-center space-x-1.5 transition-all ${
              selectedCategory === 'video_youtube'
                ? 'bg-rose-600 text-white shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <Video className="w-3.5 h-3.5" />
            <span>Video ({newsList.filter(n => n.category === 'video_youtube').length})</span>
          </button>

          <button
            onClick={() => setSelectedCategory('peraturan')}
            className={`px-3 py-2 rounded-xl font-semibold whitespace-nowrap flex items-center space-x-1.5 transition-all ${
              selectedCategory === 'peraturan'
                ? 'bg-sky-600 text-white shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Peraturan ({newsList.filter(n => n.category === 'peraturan').length})</span>
          </button>

          <button
            onClick={() => setSelectedCategory('materi_ppt')}
            className={`px-3 py-2 rounded-xl font-semibold whitespace-nowrap flex items-center space-x-1.5 transition-all ${
              selectedCategory === 'materi_ppt'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <Presentation className="w-3.5 h-3.5" />
            <span>Materi PPT ({newsList.filter(n => n.category === 'materi_ppt').length})</span>
          </button>

          <button
            onClick={() => setSelectedCategory('pedoman')}
            className={`px-3 py-2 rounded-xl font-semibold whitespace-nowrap flex items-center space-x-1.5 transition-all ${
              selectedCategory === 'pedoman'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Pedoman ({newsList.filter(n => n.category === 'pedoman').length})</span>
          </button>

          <button
            onClick={() => setSelectedCategory('infografis')}
            className={`px-3 py-2 rounded-xl font-semibold whitespace-nowrap flex items-center space-x-1.5 transition-all ${
              selectedCategory === 'infografis'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>Infografis ({newsList.filter(n => n.category === 'infografis').length})</span>
          </button>

          <button
            onClick={() => setSelectedCategory('gambar_pelaksanaan')}
            className={`px-3 py-2 rounded-xl font-semibold whitespace-nowrap flex items-center space-x-1.5 transition-all ${
              selectedCategory === 'gambar_pelaksanaan'
                ? 'bg-teal-600 text-white shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>Dokumentasi Kegiatan ({newsList.filter(n => n.category === 'gambar_pelaksanaan').length})</span>
          </button>
        </div>

      </div>

      {/* News List Content */}
      {filteredNews.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl border border-sky-100 text-center space-y-3">
          <Newspaper className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="text-sm font-bold text-slate-700">Tidak ada berita atau berkas yang ditemukan</p>
          <p className="text-xs text-slate-500">Coba kata kunci lain atau pilih kategori yang sesuai.</p>
        </div>
      ) : (
        <div className={
          selectedCategory === 'video_youtube'
            ? "grid grid-cols-1 md:grid-cols-2 gap-6"
            : "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
        }>
          {filteredNews.map((item) => {
            const embedId = item.youtubeEmbedId || extractYoutubeEmbedId(item.youtubeUrl);

            return (
              <div 
                key={item.id}
                className="bg-white rounded-2xl border border-sky-100 shadow-sm hover:shadow-md transition-all flex flex-col overflow-hidden group"
              >
                {/* Media Preview (Video / Image) */}
                {item.category === 'video_youtube' && embedId ? (
                  <div className="relative aspect-video bg-black shrink-0">
                    <iframe
                      src={`https://www.youtube.com/embed/${embedId}`}
                      title={item.title}
                      className="w-full h-full border-0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                ) : (item.imageUrls && item.imageUrls.length > 0) || item.imageUrl ? (
                  (() => {
                    const urls = item.imageUrls && item.imageUrls.length > 0 
                      ? item.imageUrls 
                      : (item.imageUrl ? [item.imageUrl] : []);
                    const currentIdx = cardImageIndices[item.id] || 0;
                    const activeUrl = urls[currentIdx] || urls[0];

                    return (
                      <div className="relative aspect-video bg-slate-100 overflow-hidden shrink-0 group">
                        <img 
                          src={activeUrl} 
                          alt={item.title} 
                          onClick={() => openGallery(item, currentIdx)}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 cursor-pointer"
                        />
                        
                        {/* Overlay hover indicator */}
                        <div 
                          onClick={() => openGallery(item, currentIdx)}
                          className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-bold space-x-1.5 cursor-pointer"
                        >
                          <Eye className="w-4 h-4" />
                          <span>Lihat Foto Utuh ({currentIdx + 1}/{urls.length})</span>
                        </div>

                        {/* Card level carousel slide controls if multiple images */}
                        {urls.length > 1 && (
                          <>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setCardImageIndices(prev => ({
                                  ...prev,
                                  [item.id]: (currentIdx - 1 + urls.length) % urls.length
                                }));
                              }}
                              className="absolute left-2 top-1/2 -translate-y-1/2 p-1.5 bg-slate-900/80 hover:bg-sky-600 text-white rounded-xl backdrop-blur-sm opacity-90 transition-all shadow-md hover:scale-110"
                              title="Foto Sebelumnya"
                            >
                              <ChevronLeft className="w-4 h-4" />
                            </button>

                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setCardImageIndices(prev => ({
                                  ...prev,
                                  [item.id]: (currentIdx + 1) % urls.length
                                }));
                              }}
                              className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 bg-slate-900/80 hover:bg-sky-600 text-white rounded-xl backdrop-blur-sm opacity-90 transition-all shadow-md hover:scale-110"
                              title="Foto Selanjutnya"
                            >
                              <ChevronRight className="w-4 h-4" />
                            </button>

                            <div className="absolute top-2 right-2 bg-slate-900/80 text-white px-2 py-0.5 rounded-md text-[10px] font-extrabold flex items-center space-x-1 backdrop-blur-sm shadow-sm pointer-events-none">
                              <ImageIcon className="w-3 h-3 text-sky-400" />
                              <span>{currentIdx + 1} / {urls.length}</span>
                            </div>
                          </>
                        )}
                      </div>
                    );
                  })()
                ) : null}

                {/* Body Content */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      {getCategoryBadge(item.category)}
                      <span className="text-[10px] text-slate-400 font-medium flex items-center space-x-1">
                        <Calendar className="w-3 h-3" />
                        <span>{item.publishedAt}</span>
                      </span>
                    </div>

                    <h3 className="text-sm font-extrabold text-slate-900 line-clamp-2 leading-snug">
                      {item.title}
                    </h3>

                    {item.description && (
                      <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed font-normal">
                        {item.description}
                      </p>
                    )}
                  </div>

                  {/* File Metadata & Actions */}
                  <div className="pt-3 border-t border-slate-100 space-y-3">
                    
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span className="flex items-center space-x-1 line-clamp-1 max-w-[170px]" title={item.uploadedBy}>
                        <User className="w-3 h-3 text-slate-400 shrink-0" />
                        <span>{item.uploadedBy || 'Pemkab Tanah Bumbu'}</span>
                      </span>
                      {item.fileSize && (
                        <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-mono font-bold text-[10px]">
                          {item.fileSize}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      {item.category === 'video_youtube' ? (
                        <a
                          href={item.youtubeUrl || `https://www.youtube.com/watch?v=${embedId}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 py-2 px-3 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl text-xs font-bold transition-colors flex items-center justify-center space-x-1.5 border border-rose-200/60"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Buka di YouTube</span>
                        </a>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleDownload(item)}
                          className="flex-1 py-2 px-3 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-1.5 shadow-sm"
                          title={
                            item.category === 'gambar_pelaksanaan' || item.category === 'infografis'
                              ? 'Unduh Foto Dokumentasi (PNG)'
                              : `Unduh File (${item.fileType?.toUpperCase() || 'FILE'})`
                          }
                        >
                          <FileDown className="w-4 h-4" />
                          <span>
                            {item.category === 'gambar_pelaksanaan' || item.category === 'infografis'
                              ? 'Unduh Foto (PNG)'
                              : `Unduh Berkas (${item.fileType?.toUpperCase() || 'FILE'})`}
                          </span>
                        </button>
                      )}

                      {/* Admin Controls */}
                      {currentUser.isSuperAdmin && (
                        <div className="flex items-center space-x-1 shrink-0">
                          {deletingId === item.id ? (
                            <div className="inline-flex items-center space-x-1 bg-rose-50 border border-rose-200 p-1 rounded-lg">
                              <span className="text-[10px] text-rose-700 font-bold px-1">Hapus?</span>
                              <button
                                type="button"
                                onClick={() => confirmDeleteItem(item.id, item.title)}
                                disabled={isDeletingId === item.id}
                                className="px-2 py-0.5 bg-rose-600 text-white text-[10px] font-bold rounded hover:bg-rose-700 transition-colors flex items-center space-x-1 disabled:opacity-70"
                              >
                                {isDeletingId === item.id ? (
                                  <Loader2 className="w-3 h-3 animate-spin text-white" />
                                ) : (
                                  <span>Ya</span>
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeletingId(null)}
                                className="px-2 py-0.5 bg-slate-200 text-slate-700 text-[10px] font-bold rounded hover:bg-slate-300 transition-colors"
                              >
                                Batal
                              </button>
                            </div>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => handleOpenModal(item)}
                                className="p-2 text-slate-500 hover:text-amber-700 hover:bg-amber-50 rounded-xl transition-colors"
                                title="Edit Berita / Informasi"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeletingId(item.id)}
                                className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                                title="Hapus Berita / Informasi"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </>
                          )}
                        </div>
                      )}

                    </div>

                  </div>

                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Image Gallery Lightbox Modal with Left/Right Slider Controls */}
      {galleryModal && galleryModal.urls.length > 0 && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
          <div className="relative w-full max-w-5xl max-h-[92vh] flex flex-col items-center justify-between space-y-3">
            
            {/* Header */}
            <div className="w-full flex items-center justify-between text-white border-b border-slate-800 pb-3 px-2">
              <div className="space-y-0.5 max-w-[70%]">
                <h3 className="text-sm sm:text-base font-extrabold line-clamp-1 text-slate-100">
                  {galleryModal.title}
                </h3>
                <p className="text-[11px] font-medium text-sky-400 flex items-center space-x-2">
                  <span>Foto {galleryModal.currentIndex + 1} dari {galleryModal.urls.length}</span>
                  {galleryModal.urls.length > 1 && (
                    <span className="text-slate-400 text-[10px] hidden sm:inline">(Gunakan panah kibor ← / → untuk menggeser)</span>
                  )}
                </p>
              </div>

              <div className="flex items-center space-x-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    const currentUrl = galleryModal.urls[galleryModal.currentIndex];
                    const filename = `${galleryModal.title.replace(/[^a-zA-Z0-9]/g, '_')}_Foto_${galleryModal.currentIndex + 1}.png`;
                    downloadSingleImageAsPng(currentUrl, filename);
                    showToast('Mengunduh foto dalam format PNG...');
                  }}
                  className="px-3 py-1.5 bg-sky-600 hover:bg-sky-500 text-white rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 shadow-md"
                  title="Unduh foto aktif ini sebagai PNG"
                >
                  <FileDown className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Unduh PNG</span>
                </button>

                <button
                  onClick={() => setGalleryModal(null)}
                  className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors"
                  title="Tutup (Esc)"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            {/* Main Image Stage with Left / Right Slider Controls */}
            <div className="relative w-full flex-1 flex items-center justify-center min-h-[300px] sm:min-h-[450px] overflow-hidden group select-none">
              
              {/* Image element */}
              <img 
                src={galleryModal.urls[galleryModal.currentIndex]} 
                alt={`${galleryModal.title} ${galleryModal.currentIndex + 1}`} 
                className="max-w-full max-h-[65vh] object-contain rounded-xl shadow-2xl transition-all duration-300"
              />

              {/* Left Arrow Slider Button */}
              {galleryModal.urls.length > 1 && (
                <button
                  type="button"
                  onClick={() => setGalleryModal(prev => prev ? {
                    ...prev,
                    currentIndex: (prev.currentIndex - 1 + prev.urls.length) % prev.urls.length
                  } : null)}
                  className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 p-3 bg-slate-900/80 hover:bg-sky-600 text-white rounded-2xl backdrop-blur-md transition-all shadow-xl hover:scale-110 active:scale-95 border border-white/10"
                  title="Geser ke Kiri (Sebelumnya)"
                >
                  <ChevronLeft className="w-6 h-6 sm:w-8 sm:h-8" />
                </button>
              )}

              {/* Right Arrow Slider Button */}
              {galleryModal.urls.length > 1 && (
                <button
                  type="button"
                  onClick={() => setGalleryModal(prev => prev ? {
                    ...prev,
                    currentIndex: (prev.currentIndex + 1) % prev.urls.length
                  } : null)}
                  className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 p-3 bg-slate-900/80 hover:bg-sky-600 text-white rounded-2xl backdrop-blur-md transition-all shadow-xl hover:scale-110 active:scale-95 border border-white/10"
                  title="Geser ke Kanan (Selanjutnya)"
                >
                  <ChevronRight className="w-6 h-6 sm:w-8 sm:h-8" />
                </button>
              )}
            </div>

            {/* Thumbnail Row Bar if Multiple Images */}
            {galleryModal.urls.length > 1 && (
              <div className="w-full flex items-center justify-center space-x-2 overflow-x-auto py-2 px-4 bg-slate-900/60 rounded-2xl backdrop-blur-sm max-w-xl">
                {galleryModal.urls.map((url, idx) => (
                  <button
                    key={idx}
                    onClick={() => setGalleryModal(prev => prev ? { ...prev, currentIndex: idx } : null)}
                    className={`relative w-12 h-12 rounded-lg overflow-hidden border-2 transition-all shrink-0 ${
                      idx === galleryModal.currentIndex 
                        ? 'border-sky-400 scale-105 shadow-md shadow-sky-500/30' 
                        : 'border-transparent opacity-50 hover:opacity-100'
                    }`}
                  >
                    <img src={url} alt={`Thumb ${idx + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}

          </div>
        </div>
      )}

      {/* Admin Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-5 border border-sky-100 max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95">
            
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-lg bg-amber-500 text-white flex items-center justify-center font-bold">
                  <Newspaper className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">
                    {editingItem ? 'Edit Berita / Media' : 'Tambah Berita / Dokumen Baru'}
                  </h3>
                  <p className="text-[11px] text-slate-500">Kelola informasi publik PUG bagi SKPD</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveItem} className="space-y-4 text-xs">
              
              <div>
                <label className="block font-bold text-slate-700 mb-1">Judul Informasi / Berkas / Video *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Contoh: Peraturan Bupati No. 18 Tahun 2024 tentang PUG"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 font-medium"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Kategori *</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as NewsCategory)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 font-semibold"
                  >
                    <option value="peraturan">Peraturan</option>
                    <option value="materi_ppt">Materi PPT</option>
                    <option value="pedoman">Pedoman</option>
                    <option value="infografis">Infografis</option>
                    <option value="gambar_pelaksanaan">Dokumentasi Kegiatan</option>
                    <option value="video_youtube">Video</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Tanggal Publikasi</label>
                  <input
                    type="date"
                    value={publishedAt}
                    onChange={(e) => setPublishedAt(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Sumber / Instansi Pengunggah</label>
                <input
                  type="text"
                  value={uploadedBy}
                  onChange={(e) => setUploadedBy(e.target.value)}
                  placeholder="Misal: Bappedalitbang Kab. Tanah Bumbu"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Keterangan Singkat</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Penjelasan singkat mengenai regulasi, isi slide, atau materi video..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 font-medium resize-none"
                />
              </div>

              {/* Conditional Youtube Input */}
              {category === 'video_youtube' ? (
                <div className="space-y-2 bg-rose-50/70 p-3 rounded-xl border border-rose-200">
                  <label className="block font-bold text-rose-900">Link Video YouTube *</label>
                  <input
                    type="url"
                    required
                    value={youtubeUrl}
                    onChange={(e) => setYoutubeUrl(e.target.value)}
                    placeholder="https://www.youtube.com/watch?v=... atau https://youtu.be/..."
                    className="w-full px-3 py-2 bg-white border border-rose-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500 font-mono text-xs"
                  />
                  {youtubeUrl && (
                    <div className="aspect-video bg-black rounded-lg overflow-hidden mt-2">
                      <iframe
                        src={`https://www.youtube.com/embed/${extractYoutubeEmbedId(youtubeUrl)}`}
                        title="Preview Embed"
                        className="w-full h-full border-0"
                      />
                    </div>
                  )}
                </div>
              ) : category === 'gambar_pelaksanaan' ? (
                <div className="space-y-3 bg-teal-50/60 p-3.5 rounded-xl border border-teal-200/80">
                  <div className="flex items-center justify-between">
                    <label className="block font-bold text-teal-900">Upload Dokumentasi Kegiatan (Multi-Gambar)</label>
                    <span className="text-[10px] text-teal-700 font-semibold">Mendukung banyak file</span>
                  </div>

                  <div className="flex items-center space-x-2">
                    <label className="flex-1 cursor-pointer bg-white border border-dashed border-teal-300 hover:border-teal-500 p-3 rounded-xl text-center transition-colors">
                      <Upload className="w-5 h-5 text-teal-600 mx-auto mb-1.5" />
                      <span className="text-[11px] font-bold text-teal-800 block">Pilih Gambar Kegiatan</span>
                      <span className="text-[10px] text-teal-600 font-medium">Bisa pilih lebih dari satu gambar</span>
                      <input type="file" multiple accept="image/*" onChange={handleMultipleFileUpload} className="hidden" />
                    </label>
                  </div>

                  {imageUrls.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-2">
                      {imageUrls.map((url, idx) => (
                        <div key={idx} className="relative group rounded-lg overflow-hidden border border-slate-200 bg-slate-100 aspect-video">
                          <img src={url} alt={`Preview ${idx + 1}`} className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => removeImageUrl(idx)}
                            className="absolute top-1 right-1 p-1 bg-rose-500 text-white rounded-md opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                /* Conditional File / Image Upload */
                <div className="space-y-3 bg-sky-50/60 p-3.5 rounded-xl border border-sky-200/80">
                  <div className="flex items-center justify-between">
                    <label className="block font-bold text-sky-900">Upload / Set File Berkas</label>
                    <span className="text-[10px] text-sky-700 font-semibold">Max 25MB</span>
                  </div>

                  <div className="flex items-center space-x-2">
                    <label className="flex-1 cursor-pointer bg-white border border-dashed border-sky-300 hover:border-sky-500 p-2.5 rounded-xl text-center transition-colors">
                      <Upload className="w-4 h-4 text-sky-600 mx-auto mb-1" />
                      <span className="text-[11px] font-bold text-sky-800">Pilih Berkas Komputer</span>
                      <input type="file" onChange={handleFileUpload} className="hidden" />
                    </label>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-600">Nama File</label>
                      <input
                        type="text"
                        value={fileName}
                        onChange={(e) => setFileName(e.target.value)}
                        placeholder="Perbup_No_18_2024.pdf"
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-600">Ukuran / Ekstensi</label>
                      <input
                        type="text"
                        value={fileSize}
                        onChange={(e) => setFileSize(e.target.value)}
                        placeholder="2.4 MB"
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs"
                      />
                    </div>
                  </div>

                  {category === 'infografis' && (
                    <div className="pt-2 border-t border-sky-200/60">
                      <label className="block text-[10px] font-bold text-slate-600 mb-1">URL Gambar Preview (Opsional)</label>
                      <input
                        type="url"
                        value={imageUrl}
                        onChange={(e) => setImageUrl(e.target.value)}
                        placeholder="https://..."
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs"
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Actions */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold rounded-xl text-xs transition-all shadow-md shadow-amber-500/20 flex items-center space-x-1.5 disabled:opacity-70"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-slate-950" />
                      <span>Menyimpan...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      <span>Simpan Berita</span>
                    </>
                  )}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
};
