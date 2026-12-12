import React, { useState, useRef } from 'react';
import { SKPDAccount, AnalysisTool, ProcessType, ToolFileCategory } from '../types';
import { 
  FolderDown, 
  FileSpreadsheet, 
  FileText, 
  Download, 
  Info, 
  CheckCircle2, 
  ExternalLink,
  ShieldAlert,
  Search,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Settings,
  Layers
} from 'lucide-react';

interface AnalysisToolsCenterProps {
  currentUser: SKPDAccount;
  tools: AnalysisTool[];
  onNavigateToMasterTools?: () => void;
}

const CATEGORY_LABELS: Record<ToolFileCategory, { label: string; bg: string; text: string; iconColor: string }> = {
  template: { label: 'Template', bg: 'bg-emerald-100', text: 'text-emerald-800', iconColor: 'text-emerald-600' },
  panduan: { label: 'Panduan', bg: 'bg-sky-100', text: 'text-sky-800', iconColor: 'text-sky-600' },
  juknis: { label: 'Juknis', bg: 'bg-purple-100', text: 'text-purple-800', iconColor: 'text-purple-600' },
  form: { label: 'Formulir', bg: 'bg-amber-100', text: 'text-amber-800', iconColor: 'text-amber-600' },
  instrumen: { label: 'Instrumen', bg: 'bg-indigo-100', text: 'text-indigo-800', iconColor: 'text-indigo-600' }
};

export const AnalysisToolsCenter: React.FC<AnalysisToolsCenterProps> = ({
  currentUser,
  tools,
  onNavigateToMasterTools
}) => {
  const [filterProcess, setFilterProcess] = useState<string>(
    currentUser.isSuperAdmin ? 'ALL' : currentUser.processType
  );
  const [showAllTools, setShowAllTools] = useState<boolean>(currentUser.isSuperAdmin);

  const toolsTabsRef = useRef<HTMLDivElement>(null);
  const scrollToolsTabs = (direction: 'left' | 'right') => {
    if (toolsTabsRef.current) {
      const amount = direction === 'left' ? -280 : 280;
      toolsTabsRef.current.scrollBy({ left: amount, behavior: 'smooth' });
    }
  };

  const processesList = [
    { code: 'ALL', label: 'Semua Alat Analisis' },
    { code: 'perencanaan', label: 'Perencanaan (GAP)' },
    { code: 'penganggaran', label: 'Penganggaran (GAB / GBS)' },
    { code: 'pelaksanaan', label: 'Pelaksanaan (GR Procurement & Services)' },
    { code: 'pemantauan', label: 'Pemantauan (GMC)' },
    { code: 'evaluasi', label: 'Evaluasi (GET)' },
    { code: 'pengawasan', label: 'Pengawasan (GAT)' },
    { code: 'pelaporan', label: 'Pelaporan (GAR)' }
  ];

  const filteredTools = tools.filter(tool => {
    if (!showAllTools && !currentUser.isSuperAdmin && tool.processCode !== currentUser.processType) {
      return false;
    }
    if (filterProcess !== 'ALL' && tool.processCode !== filterProcess) {
      return false;
    }
    return true;
  });

  const handleDownloadFile = (fileName: string, fileUrl?: string, dataUrl?: string) => {
    const url = fileUrl || dataUrl;
    if (url) {
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      alert(`Berkas "${fileName}" belum diunggah ke server oleh Admin PUG.`);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-sky-950 via-sky-900 to-indigo-950 text-white rounded-3xl p-6 sm:p-8 border border-sky-800 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center space-x-2 bg-sky-900/80 border border-sky-400/40 text-sky-200 text-xs px-3 py-1 rounded-full font-semibold">
            <FolderDown className="w-3.5 h-3.5 text-sky-300" />
            <span>Pusat Unduhan Alat Analisis PUG (Download Center)</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">
            Instrumen & Template Alat Analisis PUG
          </h1>
          <p className="text-xs sm:text-sm text-sky-100/90 leading-relaxed">
            Unduh template formulir, petunjuk teknis, dan instrumen pelaksanaan analisis gender (GAP, GAB, GMC, GET, GAT, GAR) yang disesuaikan dengan tahapan proses pembangunan daerah.
          </p>
        </div>

        <div className="shrink-0 space-y-2">
          {currentUser.isSuperAdmin ? (
            <button
              onClick={onNavigateToMasterTools}
              className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold rounded-2xl text-xs flex items-center space-x-2 transition-all shadow-md"
            >
              <Layers className="w-4 h-4" />
              <span>Kelola Master Alat Analisis</span>
            </button>
          ) : (
            <div className="bg-sky-900/70 p-3.5 rounded-2xl border border-sky-700 space-y-2 text-xs">
              <p className="text-sky-200 font-medium">Akses Utama SKPD Anda:</p>
              <p className="font-bold text-sky-300 capitalize flex items-center space-x-1">
                <CheckCircle2 className="w-4 h-4 text-sky-300" />
                <span>Proses {currentUser.processType}</span>
              </p>
              <button
                onClick={() => setShowAllTools(!showAllTools)}
                className="text-[11px] text-sky-200 underline font-semibold hover:text-white transition-colors"
              >
                {showAllTools ? 'Batasi Sesuai Proses Saya' : 'Lihat Semua Alat Lintas Proses'}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Filter Tabs with Left/Right Navigation Buttons */}
      <div className="flex items-center space-x-1.5 bg-sky-50 p-1.5 rounded-2xl border border-sky-200 shadow-sm">
        <button
          type="button"
          onClick={() => scrollToolsTabs('left')}
          className="p-2.5 rounded-xl bg-white text-slate-700 hover:bg-sky-600 hover:text-white shadow-sm border border-sky-200 transition-all shrink-0 flex items-center justify-center font-bold"
          title="Geser Pilihan Alat Analisis ke Kiri"
          aria-label="Geser Pilihan Alat Analisis ke Kiri"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div 
          ref={toolsTabsRef}
          className="flex items-center space-x-2 overflow-x-auto py-0.5 scroll-smooth text-xs flex-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
        >
          {processesList.map(proc => (
            <button
              key={proc.code}
              onClick={() => setFilterProcess(proc.code)}
              className={`px-4 py-2.5 rounded-xl font-bold shrink-0 transition-all border ${
                filterProcess === proc.code
                  ? 'bg-sky-600 text-white border-sky-500 shadow-md ring-2 ring-sky-500/30'
                  : 'bg-white text-slate-700 border-sky-100 hover:border-sky-300 hover:bg-sky-100/60'
              }`}
            >
              {proc.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => scrollToolsTabs('right')}
          className="p-2.5 rounded-xl bg-white text-slate-700 hover:bg-sky-600 hover:text-white shadow-sm border border-sky-200 transition-all shrink-0 flex items-center justify-center font-bold"
          title="Geser Pilihan Alat Analisis ke Kanan"
          aria-label="Geser Pilihan Alat Analisis ke Kanan"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Tools Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredTools.map((tool) => {
          const hasFilesArray = tool.files && tool.files.length > 0;

          return (
            <div 
              key={tool.id}
              className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="bg-slate-900 text-emerald-400 font-mono text-xs font-bold px-3 py-1 rounded-lg border border-slate-800">
                    {tool.code}
                  </span>
                  <span className="text-xs bg-slate-100 text-slate-700 px-2.5 py-1 rounded-full font-medium capitalize">
                    Proses: {tool.processName}
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-slate-900">{tool.title}</h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">{tool.description}</p>
                </div>
              </div>

              {/* Downloadable Files List */}
              <div className="pt-4 border-t border-slate-100 space-y-2">
                {hasFilesArray ? (
                  tool.files!.map(file => {
                    const catStyle = CATEGORY_LABELS[file.category] || CATEGORY_LABELS.template;
                    return (
                      <div key={file.id} className="flex items-center justify-between bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-xs">
                        <div className="flex items-center space-x-2 truncate pr-2">
                          <FileSpreadsheet className={`w-4 h-4 ${catStyle.iconColor} shrink-0`} />
                          <span className="font-medium text-slate-800 truncate" title={file.name}>{file.name}</span>
                        </div>
                        <button
                          onClick={() => handleDownloadFile(file.name, file.fileUrl, file.dataUrl)}
                          className={`px-3 py-1.5 font-bold rounded-lg text-[11px] flex items-center space-x-1 shrink-0 transition-colors shadow-sm ${
                            file.category === 'template' 
                              ? 'bg-emerald-600 hover:bg-emerald-500 text-white' 
                              : 'bg-slate-800 hover:bg-slate-700 text-white'
                          }`}
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Unduh {catStyle.label}</span>
                        </button>
                      </div>
                    );
                  })
                ) : (
                  <>
                    {tool.templateFileName && (
                      <div className="flex items-center justify-between bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-xs">
                        <div className="flex items-center space-x-2 truncate">
                          <FileSpreadsheet className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span className="font-medium text-slate-800 truncate">{tool.templateFileName}</span>
                        </div>
                        <button
                          onClick={() => handleDownloadFile(tool.templateFileName!)}
                          className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg text-xs flex items-center space-x-1 shrink-0 transition-colors shadow-sm"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Template</span>
                        </button>
                      </div>
                    )}

                    {tool.guideFileName && (
                      <div className="flex items-center justify-between bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-xs">
                        <div className="flex items-center space-x-2 truncate">
                          <FileText className="w-4 h-4 text-sky-600 shrink-0" />
                          <span className="font-medium text-slate-800 truncate">{tool.guideFileName}</span>
                        </div>
                        <button
                          onClick={() => handleDownloadFile(tool.guideFileName!)}
                          className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white font-bold rounded-lg text-xs flex items-center space-x-1 shrink-0 transition-colors"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Panduan</span>
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
};
