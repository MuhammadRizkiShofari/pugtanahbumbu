import React, { useState } from 'react';
import { 
  AnalysisTool, 
  ProcessType, 
  ToolFile, 
  ToolFileCategory 
} from '../types';
import { 
  FolderDown, 
  Plus, 
  Edit3, 
  Trash2, 
  FileSpreadsheet, 
  FileText, 
  Upload, 
  X, 
  Check, 
  RotateCcw, 
  Search, 
  Info, 
  FileCode, 
  Download,
  AlertCircle,
  Sparkles,
  Layers,
  Loader2,
  CheckCircle2,
  Save
} from 'lucide-react';
import { INITIAL_ANALYSIS_TOOLS } from '../data/initialData';

interface MasterAnalysisToolsProps {
  tools: AnalysisTool[];
  onSaveTools: (updated: AnalysisTool[]) => void;
}

const PROCESS_OPTIONS: { code: ProcessType; label: string }[] = [
  { code: 'perencanaan', label: 'Perencanaan' },
  { code: 'penganggaran', label: 'Penganggaran' },
  { code: 'pelaksanaan', label: 'Pelaksanaan' },
  { code: 'pemantauan', label: 'Pemantauan' },
  { code: 'evaluasi', label: 'Evaluasi' },
  { code: 'pengawasan', label: 'Pengawasan' },
  { code: 'pelaporan', label: 'Pelaporan' }
];

const CATEGORY_OPTIONS: { code: ToolFileCategory; label: string; badgeBg: string; badgeText: string }[] = [
  { code: 'template', label: 'Template Formulir', badgeBg: 'bg-emerald-100', badgeText: 'text-emerald-800' },
  { code: 'panduan', label: 'Panduan Pengisian', badgeBg: 'bg-sky-100', badgeText: 'text-sky-800' },
  { code: 'juknis', label: 'Petunjuk Teknis (Juknis)', badgeBg: 'bg-purple-100', badgeText: 'text-purple-800' },
  { code: 'form', label: 'Formulir Isian', badgeBg: 'bg-amber-100', badgeText: 'text-amber-800' },
  { code: 'instrumen', label: 'Instrumen Penilaian', badgeBg: 'bg-indigo-100', badgeText: 'text-indigo-800' }
];

export const MasterAnalysisTools: React.FC<MasterAnalysisToolsProps> = ({
  tools,
  onSaveTools
}) => {
  const [filterProcess, setFilterProcess] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // Modal & Loading State
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingTool, setEditingTool] = useState<AnalysisTool | null>(null);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [deletingToolId, setDeletingToolId] = useState<string | null>(null);
  const [isDeletingId, setIsDeletingId] = useState<string | null>(null);

  // Form State
  const [code, setCode] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [processCode, setProcessCode] = useState<ProcessType>('perencanaan');
  const [attachedFiles, setAttachedFiles] = useState<ToolFile[]>([]);

  // File Upload Sub-form State
  const [customFileName, setCustomFileName] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ToolFileCategory>('template');

  // Toast notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleOpenAddModal = () => {
    setEditingTool(null);
    setCode('');
    setTitle('');
    setDescription('');
    setProcessCode('perencanaan');
    setAttachedFiles([]);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (tool: AnalysisTool) => {
    setEditingTool(tool);
    setCode(tool.code);
    setTitle(tool.title);
    setDescription(tool.description);
    setProcessCode(tool.processCode);

    // Merge existing template/guide if files array is empty
    if (tool.files && tool.files.length > 0) {
      setAttachedFiles(tool.files);
    } else {
      const initialFiles: ToolFile[] = [];
      if (tool.templateFileName) {
        initialFiles.push({
          id: 'tf-temp-' + Date.now(),
          name: tool.templateFileName,
          category: 'template'
        });
      }
      if (tool.guideFileName) {
        initialFiles.push({
          id: 'tf-guide-' + Date.now(),
          name: tool.guideFileName,
          category: 'panduan'
        });
      }
      setAttachedFiles(initialFiles);
    }

    setIsModalOpen(true);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;

    const file = fileList[0];
    const reader = new FileReader();

    reader.onload = () => {
      const newFile: ToolFile = {
        id: 'file-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
        name: file.name,
        category: selectedCategory,
        dataUrl: reader.result as string,
        fileType: file.type || file.name.split('.').pop()?.toUpperCase() || 'FILE',
        size: file.size,
        uploadedAt: new Date().toISOString()
      };
      setAttachedFiles(prev => [...prev, newFile]);
      e.target.value = ''; // Reset input
      showToast(`Berkas "${file.name}" berhasil diunggah.`);
    };

    reader.readAsDataURL(file);
  };

  const handleAddManualFileName = () => {
    if (!customFileName.trim()) return;
    const newFile: ToolFile = {
      id: 'file-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
      name: customFileName.trim(),
      category: selectedCategory,
      uploadedAt: new Date().toISOString()
    };
    setAttachedFiles(prev => [...prev, newFile]);
    setCustomFileName('');
    showToast(`File "${newFile.name}" berhasil ditambahkan.`);
  };

  const handleRemoveFile = (fileId: string) => {
    setAttachedFiles(prev => prev.filter(f => f.id !== fileId));
  };

  const handleSaveTool = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || !title.trim() || !description.trim()) {
      alert('Mohon lengkapi kode alat, nama alat, dan deskripsi!');
      return;
    }

    setIsSaving(true);

    setTimeout(() => {
      const processLabel = PROCESS_OPTIONS.find(p => p.code === processCode)?.label || 'Perencanaan';
      const firstTemplate = attachedFiles.find(f => f.category === 'template')?.name || '';
      const firstGuide = attachedFiles.find(f => f.category === 'panduan' || f.category === 'juknis')?.name || '';

      const newToolData: AnalysisTool = {
        id: editingTool ? editingTool.id : 'tool-' + Date.now(),
        code: code.trim().toUpperCase(),
        title: title.trim(),
        description: description.trim(),
        processCode: processCode,
        processName: processLabel,
        templateFileName: firstTemplate,
        guideFileName: firstGuide,
        files: attachedFiles
      };

      let updatedList: AnalysisTool[];
      if (editingTool) {
        updatedList = tools.map(t => t.id === editingTool.id ? newToolData : t);
        showToast(`Perubahan Alat Analisis "${newToolData.title}" berhasil disimpan.`);
      } else {
        updatedList = [...tools, newToolData];
        showToast(`Alat Analisis "${newToolData.title}" berhasil ditambahkan.`);
      }

      onSaveTools(updatedList);
      setIsSaving(false);
      setIsModalOpen(false);
    }, 400);
  };

  const confirmDeleteTool = (toolId: string, toolTitle: string) => {
    setIsDeletingId(toolId);
    setTimeout(() => {
      const updated = tools.filter(t => t.id !== toolId);
      onSaveTools(updated);
      setIsDeletingId(null);
      setDeletingToolId(null);
      showToast(`Alat Analisis "${toolTitle}" telah berhasil dihapus.`);
    }, 400);
  };

  const handleResetToDefault = () => {
    if (window.confirm('Kembalikan daftar Alat Analisis ke data standar bawaan sistem? Semua perubahan custom akan di-reset.')) {
      onSaveTools(INITIAL_ANALYSIS_TOOLS);
      showToast('Master Alat Analisis telah di-reset ke data bawaan.');
    }
  };

  // Filtered List
  const filteredTools = tools.filter(t => {
    if (filterProcess !== 'ALL' && t.processCode !== filterProcess) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        t.code.toLowerCase().includes(q) ||
        t.title.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.processName.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6 pb-12">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white border border-amber-500 px-4 py-3 rounded-xl shadow-2xl flex items-center space-x-2 text-xs font-semibold animate-bounce">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-amber-950 via-slate-900 to-amber-900 text-white rounded-3xl p-6 sm:p-8 border border-amber-800/60 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center space-x-2 bg-amber-900/80 border border-amber-400/40 text-amber-200 text-xs px-3 py-1 rounded-full font-semibold">
            <Layers className="w-3.5 h-3.5 text-amber-300" />
            <span>Pengelolaan Master PUG (Super Admin)</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">
            Master Alat Analisis PUG
          </h1>
          <p className="text-xs sm:text-sm text-amber-100/90 leading-relaxed">
            Kelola instrumen analisis gender (GAP, GAB, GMC, GET, GAT, GAR, dll), sesuaikan tahapan proses pembangunan, dan unggah template/petunjuk teknis yang dapat diunduh seluruh Perangkat Daerah.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            onClick={handleResetToDefault}
            className="px-3.5 py-2.5 bg-slate-800/90 hover:bg-slate-800 text-amber-200 border border-amber-700/50 hover:text-white rounded-xl text-xs font-bold flex items-center space-x-1.5 transition-all"
            title="Reset ke Data Bawaan"
          >
            <RotateCcw className="w-4 h-4 text-amber-400" />
            <span>Reset Data Bawaan</span>
          </button>

          <button
            onClick={handleOpenAddModal}
            className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold rounded-xl text-xs flex items-center space-x-2 transition-all shadow-md hover:shadow-lg"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Tambah Alat Analisis</span>
          </button>
        </div>
      </div>

      {/* Controls: Process Filters & Search */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        
        {/* Process Filter Badges */}
        <div className="flex items-center space-x-1.5 overflow-x-auto py-1 text-xs no-scrollbar">
          <button
            onClick={() => setFilterProcess('ALL')}
            className={`px-3 py-1.5 rounded-xl font-bold shrink-0 transition-all ${
              filterProcess === 'ALL'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Semua Proses ({tools.length})
          </button>

          {PROCESS_OPTIONS.map(proc => {
            const count = tools.filter(t => t.processCode === proc.code).length;
            return (
              <button
                key={proc.code}
                onClick={() => setFilterProcess(proc.code)}
                className={`px-3 py-1.5 rounded-xl font-bold shrink-0 transition-all ${
                  filterProcess === proc.code
                    ? 'bg-amber-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {proc.label} ({count})
              </button>
            );
          })}
        </div>

        {/* Search Input */}
        <div className="relative min-w-[240px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari kode/nama alat..."
            className="w-full text-xs pl-9 pr-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Master Tools Cards List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredTools.map((tool) => {
          const filesCount = tool.files && tool.files.length > 0
            ? tool.files.length
            : ((tool.templateFileName ? 1 : 0) + (tool.guideFileName ? 1 : 0));

          return (
            <div 
              key={tool.id}
              className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="bg-slate-900 text-amber-400 font-mono text-xs font-bold px-3 py-1 rounded-lg border border-slate-800">
                    {tool.code}
                  </span>
                  
                  <div className="flex items-center space-x-2">
                    <span className="text-xs bg-amber-50 text-amber-900 border border-amber-200 px-2.5 py-1 rounded-full font-semibold capitalize">
                      Proses: {tool.processName}
                    </span>

                    {deletingToolId === tool.id ? (
                      <div className="inline-flex items-center space-x-1 bg-rose-50 border border-rose-200 p-1 rounded-lg">
                        <span className="text-[10px] text-rose-700 font-bold px-1">Hapus?</span>
                        <button
                          type="button"
                          onClick={() => confirmDeleteTool(tool.id, tool.title)}
                          disabled={isDeletingId === tool.id}
                          className="px-2.5 py-1 bg-rose-600 text-white text-[10px] font-bold rounded-lg hover:bg-rose-700 transition-colors flex items-center space-x-1 disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                          {isDeletingId === tool.id ? (
                            <>
                              <Loader2 className="w-3 h-3 animate-spin text-white" />
                              <span>Proses...</span>
                            </>
                          ) : (
                            <span>Ya</span>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingToolId(null)}
                          className="px-2 py-0.5 bg-slate-200 text-slate-700 text-[10px] font-bold rounded hover:bg-slate-300 transition-colors"
                        >
                          Batal
                        </button>
                      </div>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => handleOpenEditModal(tool)}
                          className="p-1.5 text-slate-500 hover:text-amber-700 hover:bg-amber-50 rounded-lg transition-colors"
                          title="Edit Alat Analisis"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingToolId(tool.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                          title="Hapus Alat Analisis"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="text-base font-bold text-slate-900">{tool.title}</h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">{tool.description}</p>
                </div>
              </div>

              {/* File Attachments List Summary */}
              <div className="pt-4 border-t border-slate-100 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-slate-700 mb-1">
                  <span>Berkas Lampiran ({filesCount} berkas):</span>
                  <span className="text-[10px] text-slate-400 font-normal">Dapat diunduh SKPD</span>
                </div>

                {tool.files && tool.files.length > 0 ? (
                  <div className="space-y-2">
                    {tool.files.map(file => {
                      const catInfo = CATEGORY_OPTIONS.find(c => c.code === file.category) || CATEGORY_OPTIONS[0];
                      return (
                        <div key={file.id} className="flex items-center justify-between bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-xs">
                          <div className="flex items-center space-x-2 truncate pr-2">
                            <FileSpreadsheet className="w-4 h-4 text-slate-600 shrink-0" />
                            <span className="font-medium text-slate-800 truncate">{file.name}</span>
                          </div>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${catInfo.badgeBg} ${catInfo.badgeText} shrink-0`}>
                            {catInfo.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="space-y-2">
                    {tool.templateFileName && (
                      <div className="flex items-center justify-between bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-xs">
                        <div className="flex items-center space-x-2 truncate">
                          <FileSpreadsheet className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span className="font-medium text-slate-800 truncate">{tool.templateFileName}</span>
                        </div>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 shrink-0">
                          Template
                        </span>
                      </div>
                    )}
                    {tool.guideFileName && (
                      <div className="flex items-center justify-between bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-xs">
                        <div className="flex items-center space-x-2 truncate">
                          <FileText className="w-4 h-4 text-sky-600 shrink-0" />
                          <span className="font-medium text-slate-800 truncate">{tool.guideFileName}</span>
                        </div>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-sky-100 text-sky-800 shrink-0">
                          Panduan
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>

            </div>
          );
        })}

        {filteredTools.length === 0 && (
          <div className="col-span-full bg-white p-12 rounded-2xl border border-dashed border-slate-300 text-center space-y-3">
            <FolderDown className="w-10 h-10 text-slate-400 mx-auto" />
            <p className="text-sm font-bold text-slate-700">Tidak ada Alat Analisis yang cocok.</p>
            <p className="text-xs text-slate-500">Coba ubah kata kunci pencarian atau ganti filter proses.</p>
          </div>
        )}
      </div>

      {/* Modal Add / Edit Analysis Tool */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl space-y-6 animate-in fade-in zoom-in-95 my-8">
            
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    {editingTool ? 'Edit Alat Analisis PUG' : 'Tambah Alat Analisis Baru'}
                  </h2>
                  <p className="text-xs text-slate-500">Pengaturan kode, deskripsi, proses, dan berkas lampiran</p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveTool} className="space-y-5">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Kode Singkat Alat <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="Contoh: GAP, GAB, GMC, GET"
                    required
                    className="w-full text-xs px-3.5 py-2.5 border border-slate-300 rounded-xl font-mono uppercase focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Tahapan Proses <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={processCode}
                    onChange={(e) => setProcessCode(e.target.value as ProcessType)}
                    className="w-full text-xs px-3.5 py-2.5 border border-slate-300 rounded-xl bg-white font-medium focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  >
                    {PROCESS_OPTIONS.map(p => (
                      <option key={p.code} value={p.code}>
                        Proses: {p.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Nama Lengkap Alat Analisis <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Contoh: Gender Analysis Pathway (GAP)"
                  required
                  className="w-full text-xs px-3.5 py-2.5 border border-slate-300 rounded-xl font-medium focus:ring-2 focus:ring-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Deskripsi / Keterangan Alat <span className="text-rose-500">*</span>
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  placeholder="Jelaskan fungsi alat ini dan instruksi singkat untuk SKPD..."
                  required
                  className="w-full text-xs p-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:outline-none"
                />
              </div>

              {/* Attached Files Section */}
              <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl space-y-4">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-800 flex items-center space-x-1.5">
                    <FolderDown className="w-4 h-4 text-amber-600" />
                    <span>Upload & Lampiran File (Template, Panduan, Juknis, Form, Instrumen)</span>
                  </label>
                  <span className="text-[10px] text-slate-500 font-semibold">
                    {attachedFiles.length} berkas terlampir
                  </span>
                </div>

                {/* Sub-form to Add File */}
                <div className="bg-white p-3 rounded-xl border border-slate-200">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">Kategori File</label>
                      <select
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value as ToolFileCategory)}
                        className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white focus:ring-1 focus:ring-amber-500 focus:outline-none"
                      >
                        {CATEGORY_OPTIONS.map(c => (
                          <option key={c.code} value={c.code}>{c.label}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">Unggah Berkas Langsung</label>
                      <label className="flex items-center justify-center px-3 py-2 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 rounded-lg cursor-pointer text-xs font-bold transition-colors">
                        <Upload className="w-3.5 h-3.5 mr-1.5 text-amber-700" />
                        <span>Pilih & Upload File</span>
                        <input
                          type="file"
                          onChange={handleFileUpload}
                          className="hidden"
                          accept=".pdf,.xlsx,.xls,.docx,.doc"
                        />
                      </label>
                    </div>
                  </div>
                </div>

                {/* List of Attached Files */}
                {attachedFiles.length > 0 ? (
                  <div className="space-y-2">
                    {attachedFiles.map((f) => {
                      const catInfo = CATEGORY_OPTIONS.find(c => c.code === f.category) || CATEGORY_OPTIONS[0];
                      return (
                        <div key={f.id} className="flex items-center justify-between bg-white p-2.5 rounded-xl border border-slate-200 text-xs">
                          <div className="flex items-center space-x-2 truncate pr-2">
                            <FileSpreadsheet className="w-4 h-4 text-emerald-600 shrink-0" />
                            <div className="truncate">
                              <p className="font-semibold text-slate-800 truncate">{f.name}</p>
                              {f.dataUrl && (
                                <p className="text-[10px] text-emerald-600 font-bold">✓ Terunggah sebagai Data Binary</p>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center space-x-2 shrink-0">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${catInfo.badgeBg} ${catInfo.badgeText}`}>
                              {catInfo.label}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleRemoveFile(f.id)}
                              className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors"
                              title="Hapus File"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-400 italic text-center py-2">
                    Belum ada berkas lampiran. Unggah atau tambahkan file template/panduan di atas.
                  </p>
                )}

              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-6 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold rounded-xl text-xs transition-all shadow-md shadow-amber-500/30 flex items-center space-x-2 disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-slate-950" />
                      <span>Menyimpan...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      <span>Simpan Alat Analisis</span>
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
