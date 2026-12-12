import React, { useState, useEffect } from 'react';
import { SKPDAccount, Question, QuestionAnswer, TimelineEvent, MacroIndicator, PerformanceIndicator } from '../types';
import { DEFAULT_PERFORMANCE_INDICATORS } from '../utils/storage';
import { TanahBumbuLogo } from './TanahBumbuLogo';
import { 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  FileText, 
  ArrowRight, 
  Calendar, 
  TrendingUp, 
  Shield, 
  Building2, 
  ChevronRight,
  ChevronUp,
  ChevronDown,
  Download,
  AlertTriangle,
  Edit3,
  Plus,
  Trash2,
  Save,
  X,
  Loader2,
  Info,
  SlidersHorizontal,
  BarChart3,
  Check,
  Target,
  Eye,
  EyeOff
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer } from 'recharts';

interface DashboardOverviewProps {
  currentUser: SKPDAccount;
  selectedYear: number;
  questions: Question[];
  answers: QuestionAnswer[];
  skpds: SKPDAccount[];
  timelineEvents: TimelineEvent[];
  macroIndicators: MacroIndicator[];
  performanceIndicators?: PerformanceIndicator[];
  onNavigateToQuestionnaire: (componentCode?: string) => void;
  onNavigateToTools: () => void;
  onSaveTimelineEvents?: (events: TimelineEvent[]) => void;
  onSaveMacroIndicators?: (indicators: MacroIndicator[]) => void;
  onSavePerformanceIndicators?: (indicators: PerformanceIndicator[]) => void;
  onSaveAccounts?: (accounts: SKPDAccount[]) => void;
  onUpdateAccountContact?: (skpdId: string, contactPerson: string, phone: string) => void;
}

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({
  currentUser,
  selectedYear,
  questions,
  answers,
  skpds,
  timelineEvents,
  macroIndicators,
  performanceIndicators = DEFAULT_PERFORMANCE_INDICATORS,
  onNavigateToQuestionnaire,
  onNavigateToTools,
  onSaveTimelineEvents,
  onSaveMacroIndicators,
  onSavePerformanceIndicators,
  onSaveAccounts,
  onUpdateAccountContact
}) => {
  const currentAnswers = answers.filter(
    a => a.year === selectedYear && (currentUser.isSuperAdmin || a.skpdId === currentUser.id)
  );

  // SKPD Contact Person State
  const [showContactPerson, setShowContactPerson] = useState(false);
  const [editingContactSkpdId, setEditingContactSkpdId] = useState<string | null>(null);
  const [contactPersonInput, setContactPersonInput] = useState('');
  const [contactPhoneInput, setContactPhoneInput] = useState('');

  const handleStartEditContact = (skpd: SKPDAccount) => {
    setEditingContactSkpdId(skpd.id);
    setContactPersonInput(skpd.contactPerson || '');
    setContactPhoneInput(skpd.phone || '');
  };

  const handleSaveContact = (skpdId: string) => {
    if (onUpdateAccountContact) {
      onUpdateAccountContact(skpdId, contactPersonInput.trim(), contactPhoneInput.trim());
    } else if (onSaveAccounts) {
      const updated = skpds.map(s => {
        if (s.id === skpdId) {
          return {
            ...s,
            contactPerson: contactPersonInput.trim(),
            phone: contactPhoneInput.trim()
          };
        }
        return s;
      });
      onSaveAccounts(updated);
    }
    setEditingContactSkpdId(null);
    showToast('Kontak Person SKPD berhasil diperbarui');
  };

  const totalQuestions = questions.length;  
  const submittedCount = currentAnswers.filter(a => a.status === 'terkirim').length;
  const approvedCount = currentAnswers.filter(a => a.status === 'disetujui').length;
  const revisionCount = currentAnswers.filter(a => a.status === 'perlu_revisi').length;
  const draftCount = currentAnswers.filter(a => a.status === 'draft').length;

  const componentsList = [
    { code: 'KOMPONEN_1', name: '1. Perencanaan', process: 'perencanaan' },
    { code: 'KOMPONEN_2', name: '2. Penganggaran', process: 'penganggaran' },
    { code: 'KOMPONEN_3', name: '3. Pelaksanaan', process: 'pelaksanaan' },
    { code: 'KOMPONEN_4', name: '4. Pemantauan', process: 'pemantauan' },
    { code: 'KOMPONEN_5', name: '5. Evaluasi', process: 'evaluasi' },
    { code: 'KOMPONEN_6', name: '6. Pengawasan', process: 'pengawasan' },
    { code: 'KOMPONEN_7', name: '7. Pelaporan', process: 'pelaporan' },
    { code: 'KOMPONEN_INOVASI', name: '8. Inovasi PUG', process: 'pelaksanaan' }
  ];

  // Toast State
  const [toastMessage, setToastMessage] = useState<{title: string, type: 'success' | 'info'} | null>(null);

  const showToast = (title: string, type: 'success' | 'info' = 'success') => {
    setToastMessage({ title, type });
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Performance Indicators State
  const [indicatorsList, setIndicatorsList] = useState<PerformanceIndicator[]>(
    performanceIndicators.length > 0 ? performanceIndicators : DEFAULT_PERFORMANCE_INDICATORS
  );

  useEffect(() => {
    if (performanceIndicators && performanceIndicators.length > 0) {
      setIndicatorsList(performanceIndicators);
    }
  }, [performanceIndicators]);

  const [isEditingIndicators, setIsEditingIndicators] = useState(false);
  const [isSavingIndicators, setIsSavingIndicators] = useState(false);
  const [indicatorsFormData, setIndicatorsFormData] = useState<PerformanceIndicator[]>(indicatorsList);
  
  // Deleting spinner state
  const [deletingIndicatorId, setDeletingIndicatorId] = useState<string | null>(null);
  const [deletingYearKey, setDeletingYearKey] = useState<string | null>(null);

  // New Indicator Modal State
  const [isAddingNewIndicator, setIsAddingNewIndicator] = useState(false);
  const [newIndicatorCode, setNewIndicatorCode] = useState('');
  const [newIndicatorName, setNewIndicatorName] = useState('');
  const [newIndicatorUnit, setNewIndicatorUnit] = useState('Skor');
  const [newIndicatorHigherIsBetter, setNewIndicatorHigherIsBetter] = useState(true);
  const [newIndicatorColor, setNewIndicatorColor] = useState('#0ea5e9');

  const presetColors = [
    { label: 'Sky Blue', hex: '#0ea5e9' },
    { label: 'Indigo', hex: '#6366f1' },
    { label: 'Emerald', hex: '#10b981' },
    { label: 'Amber', hex: '#f59e0b' },
    { label: 'Rose', hex: '#f43f5e' },
    { label: 'Purple', hex: '#8b5cf6' },
    { label: 'Teal', hex: '#14b8a6' },
    { label: 'Pink', hex: '#ec4899' }
  ];

  const handleStartEditIndicators = () => {
    setIndicatorsFormData(JSON.parse(JSON.stringify(indicatorsList)));
    setIsEditingIndicators(true);
  };

  const handleUpdateIndicatorMeta = (index: number, field: keyof PerformanceIndicator, value: any) => {
    const updated = [...indicatorsFormData];
    updated[index] = { ...updated[index], [field]: value };
    setIndicatorsFormData(updated);
  };

  const handleUpdateYearlyValue = (indicatorIndex: number, yearIndex: number, field: 'year' | 'actual' | 'target', rawVal: string) => {
    const updated = [...indicatorsFormData];
    const yearly = [...updated[indicatorIndex].yearlyData];
    
    // Store parsed number or 0
    const numVal = rawVal === '' ? 0 : parseFloat(rawVal);
    yearly[yearIndex] = {
      ...yearly[yearIndex],
      [field]: isNaN(numVal) ? 0 : numVal
    };

    updated[indicatorIndex] = {
      ...updated[indicatorIndex],
      yearlyData: yearly
    };
    setIndicatorsFormData(updated);
  };

  const handleAddYearToIndicator = (indicatorIndex: number) => {
    const updated = [...indicatorsFormData];
    const existingYears = updated[indicatorIndex].yearlyData.map(y => y.year);
    const nextYear = existingYears.length > 0 ? Math.max(...existingYears) + 1 : new Date().getFullYear();
    
    updated[indicatorIndex].yearlyData.push({
      year: nextYear,
      actual: 0,
      target: 0
    });
    setIndicatorsFormData(updated);
  };

  const handleRemoveYearFromIndicator = (indicatorIndex: number, yearIndex: number) => {
    const key = `${indicatorIndex}-${yearIndex}`;
    setDeletingYearKey(key);

    setTimeout(() => {
      const updated = [...indicatorsFormData];
      updated[indicatorIndex].yearlyData.splice(yearIndex, 1);
      setIndicatorsFormData(updated);
      setDeletingYearKey(null);
    }, 350);
  };

  const handleMoveYearUp = (indicatorIndex: number, yearIndex: number) => {
    if (yearIndex <= 0) return;
    const updated = [...indicatorsFormData];
    const yearly = [...updated[indicatorIndex].yearlyData];
    const temp = yearly[yearIndex];
    yearly[yearIndex] = yearly[yearIndex - 1];
    yearly[yearIndex - 1] = temp;
    updated[indicatorIndex] = { ...updated[indicatorIndex], yearlyData: yearly };
    setIndicatorsFormData(updated);
  };

  const handleMoveYearDown = (indicatorIndex: number, yearIndex: number) => {
    const updated = [...indicatorsFormData];
    const yearly = [...updated[indicatorIndex].yearlyData];
    if (yearIndex >= yearly.length - 1) return;
    const temp = yearly[yearIndex];
    yearly[yearIndex] = yearly[yearIndex + 1];
    yearly[yearIndex + 1] = temp;
    updated[indicatorIndex] = { ...updated[indicatorIndex], yearlyData: yearly };
    setIndicatorsFormData(updated);
  };

  const handleSortYearsAscending = (indicatorIndex: number) => {
    const updated = [...indicatorsFormData];
    const sorted = [...updated[indicatorIndex].yearlyData].sort((a, b) => a.year - b.year);
    updated[indicatorIndex] = { ...updated[indicatorIndex], yearlyData: sorted };
    setIndicatorsFormData(updated);
    showToast('Urutan tahun disesuaikan otomatis (Ascending)');
  };

  const handleRemoveIndicator = (indicatorIndex: number) => {
    const indicator = indicatorsFormData[indicatorIndex];
    if (!indicator) return;
    setDeletingIndicatorId(indicator.id);

    setTimeout(() => {
      const indicatorName = indicator.name;
      const updated = [...indicatorsFormData];
      updated.splice(indicatorIndex, 1);
      setIndicatorsFormData(updated);
      setDeletingIndicatorId(null);
      showToast(`Indikator "${indicatorName}" berhasil dihapus`, 'info');
    }, 400);
  };

  const handleConfirmAddNewIndicator = () => {
    if (!newIndicatorName.trim()) {
      alert('Silakan masukkan nama indikator!');
      return;
    }

    const newId = `ind-${Date.now()}`;
    const code = newIndicatorCode.trim() || newIndicatorName.substring(0, 4).toUpperCase();
    
    // Take years from existing indicators or default 2024..2026
    const baseYears = indicatorsFormData[0]?.yearlyData.map(y => y.year) || [2024, 2025, 2026];

    const newIndicator: PerformanceIndicator = {
      id: newId,
      code: code,
      name: newIndicatorName.trim(),
      unit: newIndicatorUnit.trim() || 'Skor',
      higherIsBetter: newIndicatorHigherIsBetter,
      color: newIndicatorColor,
      isBuiltIn: false,
      yearlyData: baseYears.map(yr => ({ year: yr, actual: 0, target: 0 }))
    };

    setIndicatorsFormData([...indicatorsFormData, newIndicator]);
    setIsAddingNewIndicator(false);
    setNewIndicatorCode('');
    setNewIndicatorName('');
    setNewIndicatorUnit('Skor');
    showToast(`Indikator "${newIndicator.name}" berhasil ditambahkan!`);
  };

  const handleSaveIndicators = () => {
    setIsSavingIndicators(true);
    setTimeout(() => {
      // Save performance indicators
      if (onSavePerformanceIndicators) {
        onSavePerformanceIndicators(indicatorsFormData);
      }

      // Also construct legacy macroIndicators for IPG and IKG if handler exists
      if (onSaveMacroIndicators) {
        const ipgInd = indicatorsFormData.find(i => i.id === 'ipg' || i.code === 'IPG');
        const ikgInd = indicatorsFormData.find(i => i.id === 'ikg' || i.code === 'IKG');
        
        // Collect all unique years
        const allYears = Array.from(new Set([
          ...(ipgInd?.yearlyData.map(d => d.year) || []),
          ...(ikgInd?.yearlyData.map(d => d.year) || [])
        ])).sort();

        const legacyMacros: MacroIndicator[] = allYears.map(yr => {
          const ipgVal = ipgInd?.yearlyData.find(d => d.year === yr);
          const ikgVal = ikgInd?.yearlyData.find(d => d.year === yr);
          return {
            year: yr,
            ipg: ipgVal ? Number(ipgVal.actual) : 0,
            targetIpg: ipgVal ? Number(ipgVal.target) : 0,
            ikg: ikgVal ? Number(ikgVal.actual) : 0,
            targetIkg: ikgVal ? Number(ikgVal.target) : 0,
            lastUpdated: new Date().toISOString().split('T')[0]
          };
        });

        onSaveMacroIndicators(legacyMacros);
      }

      setIndicatorsList(indicatorsFormData);
      setIsSavingIndicators(false);
      setIsEditingIndicators(false);
      showToast('Data Indikator Kinerja berhasil disimpan!');
    }, 800);
  };

  // Timeline State
  const sortedTimeline = [...timelineEvents].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  const [isEditingTimeline, setIsEditingTimeline] = useState(false);
  const [isSavingTimeline, setIsSavingTimeline] = useState(false);
  const [timelineFormData, setTimelineFormData] = useState<TimelineEvent[]>(sortedTimeline);

  const handleAddTimeline = () => {
    setTimelineFormData([...timelineFormData, { id: `evt-${Date.now()}`, title: '', date: new Date().toISOString().split('T')[0], description: '', status: 'upcoming', category: 'deadline' }]);
  };

  const handleUpdateTimeline = (index: number, field: keyof TimelineEvent, value: string) => {
    const newData = [...timelineFormData];
    newData[index] = { ...newData[index], [field]: value };
    setTimelineFormData(newData);
  };

  const handleRemoveTimeline = (index: number) => {
    const newData = [...timelineFormData];
    newData.splice(index, 1);
    setTimelineFormData(newData);
    showToast('Agenda berhasil dihapus', 'info');
  };

  const handleSaveTimeline = () => {
    setIsSavingTimeline(true);
    setTimeout(() => {
      if (onSaveTimelineEvents) {
        onSaveTimelineEvents(timelineFormData);
      }
      setIsSavingTimeline(false);
      setIsEditingTimeline(false);
      showToast('Agenda berhasil disimpan');
    }, 800);
  };

  return (
    <div className="space-y-6">
      
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-sky-950 via-sky-900 to-indigo-950 p-6 md:p-8 text-white border border-sky-800/80 shadow-lg">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-72 h-72 bg-sky-400/10 rounded-full blur-3xl pointer-events-none"></div>
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start space-x-4">
            <div className="shrink-0 hidden sm:block bg-white/95 p-2.5 rounded-2xl border border-sky-200 shadow-md">
              <TanahBumbuLogo className="w-14 h-16 drop-shadow-sm" />
            </div>
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center space-x-2 bg-sky-900/80 border border-sky-400/40 text-sky-200 text-xs px-3 py-1 rounded-full font-semibold">
                <Shield className="w-3.5 h-3.5 text-sky-300" />
                <span>Sistem Pelaporan Mandiri PUG / APE Kab. Tanah Bumbu Tahun {selectedYear}</span>
              </div>
              <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight">
                Selamat Datang, <span className="text-sky-300">{currentUser.name}</span>
              </h1>
              <p className="text-sky-100/90 text-xs sm:text-sm leading-relaxed font-normal">
                Portal pengumpulan bukti dukung penyelenggaraan Pengarusutamaan Gender (PUG) Kabupaten Tanah Bumbu. Silakan pastikan seluruh bukti dukung wajib per pertanyaan telah terunggah untuk persiapan Anugerah Parahita Ekapraya (APE) Kemen PPPA RI.
              </p>
            </div>
          </div>
          
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <button
              onClick={() => onNavigateToQuestionnaire()}
              className="flex items-center justify-center space-x-2 bg-sky-500 hover:bg-sky-400 text-white font-bold text-xs px-5 py-3.5 rounded-xl shadow-lg hover:shadow-sky-500/30 transition-all border border-sky-300/40"
            >
              <FileText className="w-4 h-4" />
              <span>Isi Bukti Dukung</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            
            <button
              onClick={onNavigateToTools}
              className="flex items-center justify-center space-x-2 bg-white/10 hover:bg-white/20 text-white text-xs px-4 py-3.5 rounded-xl transition-all border border-white/20 backdrop-blur-sm font-semibold"
            >
              <Download className="w-4 h-4 text-sky-300" />
              <span>Unduh Alat Analisis GAP/GAB</span>
            </button>
          </div>
        </div>
      </div>

      {/* PERFORMANCE INDICATORS SECTION (SEPARATED CHARTS) */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-5 rounded-2xl border border-sky-100 shadow-sm">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-sky-50 rounded-xl border border-sky-100 text-sky-600">
              <TrendingUp className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-900">Indikator Kinerja</h2>
              <p className="text-xs text-slate-500">
                Grafik capaian realisasi dan target RPJMD per indikator kinerja
              </p>
            </div>
          </div>

          {currentUser.isSuperAdmin && (
            <div className="flex items-center space-x-2">
              <button
                onClick={() => {
                  if (isEditingIndicators) {
                    setIsEditingIndicators(false);
                  } else {
                    handleStartEditIndicators();
                  }
                }}
                className="flex items-center space-x-1.5 text-xs bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-xl font-bold transition-all shadow-sm"
              >
                {isEditingIndicators ? <X className="w-4 h-4 text-rose-400" /> : <Edit3 className="w-4 h-4 text-sky-400" />}
                <span>{isEditingIndicators ? 'Tutup Pengelola' : 'Kelola Indikator & Capaian'}</span>
              </button>
            </div>
          )}
        </div>

        {/* ADMIN EDITING PANEL */}
        {isEditingIndicators && currentUser.isSuperAdmin ? (
          <div className="bg-slate-900 text-white p-6 rounded-3xl border border-slate-800 shadow-xl space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-base font-bold text-sky-400 flex items-center space-x-2">
                  <SlidersHorizontal className="w-5 h-5" />
                  <span>Pengelola Indikator Kinerja Utama & Target RPJMD</span>
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Tambah indikator baru, sesuaikan nama, satuan, dan angka capaian/target per tahun.
                </p>
              </div>

              <button
                onClick={() => setIsAddingNewIndicator(true)}
                className="flex items-center space-x-1.5 text-xs bg-sky-500 hover:bg-sky-400 text-white px-3.5 py-2 rounded-xl font-bold transition-all shadow-md"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Indikator Baru</span>
              </button>
            </div>

            {/* FORM MODAL / CARD FOR ADDING NEW INDICATOR */}
            {isAddingNewIndicator && (
              <div className="bg-slate-800/90 p-5 rounded-2xl border border-sky-500/40 space-y-4 animate-in fade-in zoom-in-95 duration-200">
                <div className="flex items-center justify-between border-b border-slate-700 pb-2">
                  <span className="text-xs font-bold text-sky-300 uppercase tracking-wider">Form Tambah Indikator Kinerja Baru</span>
                  <button onClick={() => setIsAddingNewIndicator(false)} className="text-slate-400 hover:text-white">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Kode Indikator</label>
                    <input 
                      type="text" 
                      placeholder="e.g. IDG" 
                      value={newIndicatorCode}
                      onChange={e => setNewIndicatorCode(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white font-bold uppercase focus:border-sky-400 focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-slate-300 font-semibold mb-1">Nama Indikator Kinerja</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Indeks Pemberdayaan Gender (IDG)" 
                      value={newIndicatorName}
                      onChange={e => setNewIndicatorName(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white focus:border-sky-400 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Satuan</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Skor / %" 
                      value={newIndicatorUnit}
                      onChange={e => setNewIndicatorUnit(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white focus:border-sky-400 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-2">
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Orientasi Target</label>
                    <select
                      value={newIndicatorHigherIsBetter ? 'true' : 'false'}
                      onChange={e => setNewIndicatorHigherIsBetter(e.target.value === 'true')}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white focus:border-sky-400 focus:outline-none"
                    >
                      <option value="true">Makin Tinggi Makin Baik</option>
                      <option value="false">Makin Rendah Makin Baik</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Warna Grafik</label>
                    <div className="flex items-center space-x-2 pt-1">
                      {presetColors.map(c => (
                        <button
                          key={c.hex}
                          type="button"
                          onClick={() => setNewIndicatorColor(c.hex)}
                          className={`w-6 h-6 rounded-full border-2 transition-transform ${newIndicatorColor === c.hex ? 'border-white scale-125' : 'border-transparent opacity-70 hover:opacity-100'}`}
                          style={{ backgroundColor: c.hex }}
                          title={c.label}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex justify-end space-x-2 pt-3 border-t border-slate-700">
                  <button 
                    onClick={() => setIsAddingNewIndicator(false)}
                    className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-white text-xs font-semibold rounded-lg"
                  >
                    Batal
                  </button>
                  <button 
                    onClick={handleConfirmAddNewIndicator}
                    className="px-4 py-1.5 bg-sky-500 hover:bg-sky-400 text-white text-xs font-bold rounded-lg shadow"
                  >
                    Tambah Indikator
                  </button>
                </div>
              </div>
            )}

            {/* INDICATORS EDITING LIST */}
            <div className="space-y-6">
              {indicatorsFormData.map((ind, indIdx) => (
                <div key={ind.id} className="bg-slate-800/60 p-5 rounded-2xl border border-slate-700/80 space-y-4">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-700 pb-3">
                    <div className="flex items-center space-x-2">
                      <span className="px-2.5 py-1 rounded text-xs font-bold text-white uppercase" style={{ backgroundColor: ind.color || '#0ea5e9' }}>
                        {ind.code}
                      </span>
                      <input 
                        type="text" 
                        value={ind.name}
                        onChange={e => handleUpdateIndicatorMeta(indIdx, 'name', e.target.value)}
                        className="bg-slate-900 border border-slate-700 text-white font-bold text-sm px-3 py-1 rounded-lg w-72 focus:border-sky-400 focus:outline-none"
                      />
                    </div>

                    <div className="flex items-center space-x-3 text-xs">
                      <div className="flex items-center space-x-1">
                        <span className="text-slate-400">Satuan:</span>
                        <input 
                          type="text" 
                          value={ind.unit}
                          onChange={e => handleUpdateIndicatorMeta(indIdx, 'unit', e.target.value)}
                          className="bg-slate-900 border border-slate-700 text-slate-200 text-xs px-2 py-1 rounded w-28 focus:border-sky-400 focus:outline-none"
                        />
                      </div>

                      <button
                        onClick={() => handleRemoveIndicator(indIdx)}
                        disabled={deletingIndicatorId === ind.id}
                        className="text-rose-400 hover:bg-rose-950/60 p-1.5 rounded-lg border border-rose-800/50 transition-colors disabled:opacity-60"
                        title="Hapus Indikator Ini"
                      >
                        {deletingIndicatorId === ind.id ? (
                          <Loader2 className="w-4 h-4 animate-spin text-rose-400" />
                        ) : (
                          <Trash2 className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* YEARLY DATA TABLE FOR THIS INDICATOR */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-slate-700 text-slate-400 font-semibold">
                          <th className="py-2 px-3 w-28">Tahun</th>
                          <th className="py-2 px-3">Capaian Realisasi</th>
                          <th className="py-2 px-3">Target RPJMD</th>
                          <th className="py-2 px-3 text-right w-28">Aksi / Urutan</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-700/50">
                        {ind.yearlyData.map((dataPt, yrIdx) => (
                          <tr key={yrIdx}>
                            <td className="py-2 px-3">
                              <input 
                                type="number" 
                                value={dataPt.year}
                                onChange={e => handleUpdateYearlyValue(indIdx, yrIdx, 'year', e.target.value)}
                                className="w-20 bg-slate-900 border border-slate-700 rounded text-sky-300 font-bold px-2 py-1 focus:border-sky-400 focus:outline-none"
                              />
                            </td>
                            <td className="py-2 px-3">
                              <input 
                                type="number" 
                                step="any"
                                value={dataPt.actual === 0 ? '' : dataPt.actual}
                                placeholder="0"
                                onChange={e => handleUpdateYearlyValue(indIdx, yrIdx, 'actual', e.target.value)}
                                className="w-32 bg-slate-900 border border-slate-700 rounded text-emerald-400 font-extrabold px-2.5 py-1 focus:border-sky-400 focus:outline-none"
                              />
                            </td>
                            <td className="py-2 px-3">
                              <input 
                                type="number" 
                                step="any"
                                value={dataPt.target === 0 ? '' : dataPt.target}
                                placeholder="0"
                                onChange={e => handleUpdateYearlyValue(indIdx, yrIdx, 'target', e.target.value)}
                                className="w-32 bg-slate-900 border border-slate-700 rounded text-slate-200 font-bold px-2.5 py-1 focus:border-sky-400 focus:outline-none"
                              />
                            </td>
                            <td className="py-2 px-3 text-right">
                              <div className="flex items-center justify-end space-x-1">
                                <button
                                  type="button"
                                  onClick={() => handleMoveYearUp(indIdx, yrIdx)}
                                  disabled={yrIdx === 0}
                                  className="p-1 text-slate-400 hover:text-sky-300 hover:bg-slate-700/80 rounded disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
                                  title="Geser Tahun Ke Atas"
                                >
                                  <ChevronUp className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleMoveYearDown(indIdx, yrIdx)}
                                  disabled={yrIdx === ind.yearlyData.length - 1}
                                  className="p-1 text-slate-400 hover:text-sky-300 hover:bg-slate-700/80 rounded disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
                                  title="Geser Tahun Ke Bawah"
                                >
                                  <ChevronDown className="w-4 h-4" />
                                </button>
                                <button 
                                  onClick={() => handleRemoveYearFromIndicator(indIdx, yrIdx)}
                                  disabled={deletingYearKey === `${indIdx}-${yrIdx}`}
                                  className="text-slate-400 hover:text-rose-400 p-1.5 rounded hover:bg-slate-700 disabled:opacity-50 transition-colors ml-1"
                                  title="Hapus Tahun"
                                >
                                  {deletingYearKey === `${indIdx}-${yrIdx}` ? (
                                    <Loader2 className="w-3.5 h-3.5 animate-spin text-rose-400" />
                                  ) : (
                                    <Trash2 className="w-3.5 h-3.5" />
                                  )}
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="pt-2 flex items-center justify-between">
                    <button 
                      onClick={() => handleAddYearToIndicator(indIdx)}
                      className="text-xs text-sky-400 hover:text-sky-300 font-semibold flex items-center space-x-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Tambah Tahun untuk {ind.code}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSortYearsAscending(indIdx)}
                      className="text-[11px] text-slate-400 hover:text-sky-300 flex items-center space-x-1 bg-slate-900/60 hover:bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-700/70 transition-colors"
                      title="Urutkan dari tahun terkecil ke terbesar"
                    >
                      <SlidersHorizontal className="w-3 h-3" />
                      <span>Urutkan Tahun (Asc)</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* SAVE BUTTON BAR */}
            <div className="flex items-center justify-between border-t border-slate-800 pt-4">
              <button 
                onClick={() => setIsEditingIndicators(false)}
                className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-4 py-2 rounded-xl font-semibold transition-colors"
              >
                Batal
              </button>

              <button 
                onClick={handleSaveIndicators}
                disabled={isSavingIndicators}
                className="flex items-center space-x-2 text-xs bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-2.5 rounded-xl shadow-lg font-extrabold transition-all disabled:opacity-70"
              >
                {isSavingIndicators ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                <span>{isSavingIndicators ? 'Menyimpan Changes...' : 'Simpan Perubahan Indikator'}</span>
              </button>
            </div>
          </div>
        ) : (
          /* DISPLAY SEPARATED CHARTS GRID */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {indicatorsList.map((indicator) => {
              const sortedYearly = [...indicator.yearlyData].sort((a, b) => a.year - b.year);
              const prevYear = selectedYear - 1;

              const prevYearVal = sortedYearly.find(y => y.year === prevYear) 
                || sortedYearly.filter(y => y.year < selectedYear).pop() 
                || sortedYearly[0];

              const currentYearVal = sortedYearly.find(y => y.year === selectedYear) 
                || sortedYearly[sortedYearly.length - 1];

              const chartData = sortedYearly.map(y => ({
                ...y,
                actual: y.year < selectedYear ? y.actual : null
              }));

              return (
                <div 
                  key={indicator.id}
                  className="bg-white rounded-2xl border border-sky-100 p-4 shadow-sm space-y-3 hover:shadow-md transition-shadow flex flex-col justify-between"
                >
                  {/* Indicator Header */}
                  <div className="flex flex-col gap-2 border-b border-slate-100 pb-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center space-x-1.5 flex-wrap">
                        <span 
                          className="px-2 py-0.5 rounded text-[10px] font-extrabold text-white uppercase tracking-wider shrink-0"
                          style={{ backgroundColor: indicator.color || '#0ea5e9' }}
                        >
                          {indicator.code}
                        </span>
                        <h3 className="text-xs sm:text-sm font-bold text-slate-900 leading-snug line-clamp-1">{indicator.name}</h3>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[10px] text-slate-500 line-clamp-1">
                        {indicator.unit} • <span className="font-medium text-slate-600">{indicator.higherIsBetter !== false ? 'Makin Tinggi Baik' : 'Makin Rendah Baik'}</span>
                      </p>

                      {/* Selected Year Summary pill */}
                      <div className="flex items-center space-x-2 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-200/80 shrink-0">
                        <div>
                          <div className="text-[8px] uppercase tracking-wider text-slate-400 font-bold">Cap {prevYearVal ? prevYearVal.year : prevYear}</div>
                          <div className="text-sm font-black text-slate-900 leading-none">
                            {prevYearVal && prevYearVal.actual !== undefined ? prevYearVal.actual : '-'}
                          </div>
                        </div>
                        <div className="h-4 w-px bg-slate-200"></div>
                        <div>
                          <div className="text-[8px] uppercase tracking-wider text-slate-400 font-bold">Target {selectedYear}</div>
                          <div className="text-[11px] font-bold text-slate-600 leading-none">
                            {currentYearVal ? currentYearVal.target : '-'}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Dedicated Line Chart */}
                  <div className="h-44 bg-slate-50/50 rounded-xl border border-slate-100 p-2 pt-3">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={chartData} margin={{ top: 8, right: 10, left: -18, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                        <XAxis 
                          dataKey="year" 
                          axisLine={false} 
                          tickLine={false} 
                          tick={{ fontSize: 10, fill: '#64748b' }} 
                          dy={3} 
                        />
                        <YAxis 
                          domain={[0, 'auto']} 
                          axisLine={false} 
                          tickLine={false} 
                          tick={{ fontSize: 10, fill: '#64748b' }} 
                        />
                        <RechartsTooltip 
                          contentStyle={{ 
                            borderRadius: '10px', 
                            border: 'none', 
                            fontSize: '11px',
                            padding: '6px 10px',
                            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)' 
                          }} 
                        />
                        <Line 
                          type="monotone" 
                          name={`${indicator.code} Realisasi`} 
                          dataKey="actual" 
                          stroke={indicator.color || '#0ea5e9'} 
                          strokeWidth={2.5} 
                          dot={{ r: 4, strokeWidth: 1.5, fill: '#fff' }} 
                          activeDot={{ r: 6 }} 
                        />
                        <Line 
                          type="monotone" 
                          name={`${indicator.code} Target`} 
                          dataKey="target" 
                          stroke={indicator.color || '#0ea5e9'} 
                          strokeWidth={1.5} 
                          strokeDasharray="4 4" 
                          opacity={0.6} 
                          dot={{ r: 2.5 }} 
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Top Full Width Block: Timeline & Agenda Calendar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center space-x-2">
            <Calendar className="w-5 h-5 text-emerald-600" />
            <h2 className="text-base font-bold text-slate-900">Kalender Agenda PUG {selectedYear}</h2>
          </div>
          {currentUser.isSuperAdmin && (
            <button
              onClick={() => { setIsEditingTimeline(!isEditingTimeline); setTimelineFormData(sortedTimeline); }}
              className="flex items-center space-x-1.5 text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg font-semibold transition-colors"
            >
              {isEditingTimeline ? <X className="w-4 h-4" /> : <Edit3 className="w-4 h-4" />}
              <span>{isEditingTimeline ? 'Batal' : 'Kelola Agenda'}</span>
            </button>
          )}
        </div>

        {isEditingTimeline && currentUser.isSuperAdmin ? (
           <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-4">
             <div className="space-y-3">
               {timelineFormData.map((t, idx) => (
                 <div key={idx} className="bg-white p-3 rounded-lg border border-slate-200 flex flex-col sm:flex-row gap-3 items-start">
                    <div className="w-32 shrink-0">
                      <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Tanggal</label>
                      <input type="date" value={t.date} onChange={e => handleUpdateTimeline(idx, 'date', e.target.value)} className="w-full text-xs p-1.5 border rounded" />
                    </div>
                    <div className="flex-1 space-y-2 w-full">
                      <div>
                        <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Judul Agenda</label>
                        <input type="text" value={t.title} onChange={e => handleUpdateTimeline(idx, 'title', e.target.value)} className="w-full text-xs p-1.5 border rounded font-semibold" />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Keterangan</label>
                        <input type="text" value={t.description} onChange={e => handleUpdateTimeline(idx, 'description', e.target.value)} className="w-full text-xs p-1.5 border rounded text-slate-600" />
                      </div>
                      <div className="flex space-x-2">
                         <select value={t.category} onChange={e => handleUpdateTimeline(idx, 'category', e.target.value as any)} className="text-xs p-1.5 border rounded w-1/2">
                           <option value="deadline">Deadline</option>
                           <option value="verifikasi">Verifikasi</option>
                           <option value="evaluasi">Evaluasi</option>
                           <option value="pengumuman">Pengumuman</option>
                         </select>
                         <select value={t.status} onChange={e => handleUpdateTimeline(idx, 'status', e.target.value as any)} className="text-xs p-1.5 border rounded w-1/2">
                           <option value="upcoming">Akan Datang</option>
                           <option value="ongoing">Sedang Berjalan</option>
                           <option value="completed">Selesai</option>
                         </select>
                      </div>
                    </div>
                    <div className="shrink-0 pt-5">
                      <button onClick={() => handleRemoveTimeline(idx)} className="text-rose-500 hover:bg-rose-50 p-2 rounded-lg border border-rose-100"><Trash2 className="w-4 h-4" /></button>
                    </div>
                 </div>
               ))}
             </div>
             <div className="flex items-center justify-between mt-2 pt-4 border-t border-slate-200">
              <button onClick={handleAddTimeline} className="flex items-center space-x-1 text-xs bg-sky-50 text-sky-700 px-3 py-1.5 rounded-lg border border-sky-200 hover:bg-sky-100 font-semibold">
                <Plus className="w-4 h-4" /> <span>Tambah Agenda</span>
              </button>
              <button onClick={handleSaveTimeline} disabled={isSavingTimeline} className="flex items-center space-x-1 text-xs bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-1.5 rounded-lg shadow font-bold transition-colors disabled:opacity-70">
                {isSavingTimeline ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                <span>{isSavingTimeline ? 'Menyimpan...' : 'Simpan Perubahan'}</span>
              </button>
            </div>
           </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {sortedTimeline.map((event) => {
              const dateObj = new Date(event.date);
              const day = dateObj.getDate().toString().padStart(2, '0');
              const monthStr = dateObj.toLocaleString('id-ID', { month: 'short' }).toUpperCase();
              
              const isOngoing = event.status === 'ongoing';
              const isDeadline = event.category === 'deadline';

              return (
                <div 
                  key={event.id}
                  className={`flex items-stretch rounded-xl border overflow-hidden transition-all ${
                    isOngoing 
                      ? 'bg-emerald-50/60 border-emerald-200 shadow-sm' 
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {/* Calendar Box */}
                  <div className={`flex flex-col items-center justify-center min-w-[70px] p-2 border-r ${
                    isOngoing ? 'bg-emerald-100/50 border-emerald-200' : 'bg-slate-50 border-slate-100'
                  }`}>
                    <span className="text-[10px] font-bold text-slate-500">{monthStr}</span>
                    <span className={`text-2xl font-black leading-none my-1 ${
                      isDeadline ? 'text-amber-600' : isOngoing ? 'text-emerald-700' : 'text-slate-700'
                    }`}>{day}</span>
                  </div>
                  {/* Event Details */}
                  <div className="p-3 flex-1 flex flex-col justify-center">
                    <div className="flex items-center space-x-2 mb-1">
                      <span className={`inline-block text-[9px] font-bold px-1.5 py-0.5 rounded ${
                        isDeadline 
                          ? 'bg-amber-100 text-amber-800 border border-amber-200' 
                          : 'bg-sky-100 text-sky-800 border border-sky-200'
                      }`}>
                        {event.category.toUpperCase()}
                      </span>
                      {isOngoing && <span className="flex h-2 w-2 relative">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                      </span>}
                    </div>
                    <h4 className="text-[13px] font-bold text-slate-900 leading-tight">{event.title}</h4>
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </div>

      {/* Side-by-Side Grid: Component Progress (3 cols) + SKPD Progress Table (9 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Component Progress List (3 cols) */}
        <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-sm sm:text-base font-bold text-slate-900">Progres per Komponen PUG</h2>
            </div>
            {currentUser?.isSuperAdmin && (
              <button 
                onClick={() => onNavigateToQuestionnaire()}
                className="text-[11px] text-sky-600 hover:text-sky-700 font-semibold bg-sky-50 hover:bg-sky-100 px-2.5 py-1 rounded-lg transition-colors shrink-0"
              >
                Detail
              </button>
            )}
          </div>

          <div className="space-y-3">
            {componentsList.map((comp) => {
              const compQuestions = questions.filter(q => q.componentCode === comp.code);
              const compTotal = compQuestions.length;
              if (compTotal === 0) return null;

              const compQIds = compQuestions.map(q => q.id);
              const compAnswers = currentAnswers.filter(a => compQIds.includes(a.questionId) && (a.status === 'terkirim' || a.status === 'disetujui'));
              const compSubmitted = compAnswers.length;
              
              const percent = Math.round((compSubmitted / compTotal) * 100);
              const isAdmin = currentUser?.isSuperAdmin;

              return (
                <div 
                  key={comp.code} 
                  onClick={isAdmin ? () => onNavigateToQuestionnaire(comp.code) : undefined}
                  className={`group bg-slate-50 border border-slate-100 rounded-xl p-3 sm:p-3.5 transition-all ${
                    isAdmin && compTotal > 0 
                      ? 'hover:border-emerald-200 hover:ring-1 hover:ring-emerald-500 hover:shadow-md cursor-pointer hover:bg-white' 
                      : 'cursor-default'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className={`text-xs font-bold text-slate-800 ${isAdmin ? 'group-hover:text-emerald-700' : ''} transition-colors line-clamp-1`}>
                      {comp.name}
                    </span>
                    <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full shrink-0 ${
                      percent === 100 
                        ? 'bg-emerald-100 text-emerald-800' 
                        : percent > 0 
                          ? 'bg-blue-100 text-blue-800' 
                          : 'bg-slate-200 text-slate-600'
                    }`}>
                      {percent}%
                    </span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden mb-1.5">
                    <div 
                      className={`h-1.5 rounded-full transition-all duration-300 ${
                        percent === 100 ? 'bg-emerald-600' : 'bg-teal-500'
                      }`}
                      style={{ width: `${percent}%` }}
                    ></div>
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-slate-500">
                    <span>Terisi: {compSubmitted}/{compTotal} Pertanyaan</span>
                    {isAdmin && (
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* SKPD Submission Status Table (9 cols - Expanded) */}
        <div className="lg:col-span-9 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between border-b border-slate-100 pb-3 gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-900">Rekap Progres Pengisian Per SKPD</h2>
                <p className="text-xs text-slate-500">Daftar Perangkat Daerah dan status pengiriman bukti dukung PUG</p>
              </div>
              <div className="flex items-center space-x-2 shrink-0">
                {currentUser?.isSuperAdmin && (
                  <button
                    onClick={() => setShowContactPerson(!showContactPerson)}
                    className="flex items-center space-x-1.5 text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-xl font-semibold transition-colors"
                    title={showContactPerson ? "Sembunyikan Kolom Kontak Person" : "Tampilkan Kolom Kontak Person"}
                  >
                    {showContactPerson ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5 text-slate-500" />
                        <span>Sembunyikan Kontak</span>
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5 text-slate-500" />
                        <span>Tampilkan Kontak</span>
                      </>
                    )}
                  </button>
                )}
                <span className="text-xs bg-slate-100 text-slate-700 px-2.5 py-1 rounded-full font-medium">
                  {skpds.length - 1} SKPD
                </span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                    <th className="py-2.5 px-3 min-w-[210px]">Nama SKPD</th>
                    <th className="py-2.5 px-3 w-[120px]">Pengampu Proses</th>
                    <th className="py-2.5 px-3 min-w-[180px]">Status Isian</th>
                    {currentUser?.isSuperAdmin && showContactPerson && (
                      <th className="py-2.5 px-3 min-w-[210px] text-left">Kontak Person</th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {skpds.filter(s => !s.isSuperAdmin).map((skpd) => {
                    const targetQuestions = questions.filter(q => {
                      if (skpd.processType === 'semua') return true;
                      const qProcess = q.defaultAssignedProcess || 'semua';
                      return qProcess === 'semua' || qProcess === skpd.processType;
                    });
                    const totalSkpdQuestions = targetQuestions.length > 0 ? targetQuestions.length : questions.length;

                    const skpdAnswers = currentAnswers.filter(a => a.skpdId === skpd.id);
                    const countDone = skpdAnswers.filter(a => a.status === 'terkirim' || a.status === 'disetujui').length;
                    const percent = Math.min(100, Math.round((countDone / totalSkpdQuestions) * 100));

                    return (
                      <tr key={skpd.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-2.5 px-3 font-semibold text-slate-900">
                          <div className="flex items-center space-x-2">
                            <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span className="font-semibold text-slate-900 leading-snug">{skpd.name}</span>
                          </div>
                        </td>
                        <td className="py-2.5 px-3 text-slate-600 capitalize">
                          <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded border border-slate-200 text-[10px] font-medium whitespace-nowrap">
                            {skpd.processType}
                          </span>
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="space-y-1">
                            <div className="flex items-center justify-between gap-1.5 text-[10px]">
                              <span className="font-bold text-slate-800 whitespace-nowrap">
                                {countDone}/{totalSkpdQuestions} Pertanyaan Terkirim
                              </span>
                              <span className={`font-extrabold px-1.5 py-0.2 rounded-full shrink-0 ${
                                percent === 100 
                                  ? 'bg-emerald-100 text-emerald-800' 
                                  : percent > 0 
                                    ? 'bg-sky-100 text-sky-800' 
                                    : 'bg-slate-100 text-slate-600'
                              }`}>
                                {percent}%
                              </span>
                            </div>
                            <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden border border-slate-200/60">
                              <div 
                                className={`h-1.5 rounded-full transition-all duration-300 ${
                                  percent === 100 ? 'bg-emerald-600' : percent > 0 ? 'bg-teal-500' : 'bg-slate-300'
                                }`}
                                style={{ width: `${percent}%` }}
                              ></div>
                            </div>
                          </div>
                        </td>
                        {currentUser?.isSuperAdmin && showContactPerson && (
                          <td className="py-2.5 px-3 text-slate-600 text-[11px]">
                            {editingContactSkpdId === skpd.id ? (
                              <div className="flex items-center space-x-1.5 bg-sky-50/80 p-1.5 rounded-lg border border-sky-300">
                                <div className="space-y-1 flex-1 min-w-0">
                                  <input
                                    type="text"
                                    value={contactPersonInput}
                                    onChange={(e) => setContactPersonInput(e.target.value)}
                                    placeholder="Jabatan/Nama Kontak"
                                    className="w-full text-[11px] px-2 py-0.5 border border-slate-300 rounded bg-white font-medium focus:ring-1 focus:ring-sky-500 focus:outline-none"
                                  />
                                  <input
                                    type="text"
                                    value={contactPhoneInput}
                                    onChange={(e) => setContactPhoneInput(e.target.value)}
                                    placeholder="No. Telp / HP"
                                    className="w-full text-[11px] px-2 py-0.5 border border-slate-300 rounded bg-white font-mono focus:ring-1 focus:ring-sky-500 focus:outline-none"
                                  />
                                </div>
                                <div className="flex flex-col space-y-1 shrink-0">
                                  <button
                                    onClick={() => handleSaveContact(skpd.id)}
                                    className="p-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded transition-colors"
                                    title="Simpan Kontak"
                                  >
                                    <Check className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => setEditingContactSkpdId(null)}
                                    className="p-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded transition-colors"
                                    title="Batal"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div className="flex items-center justify-between group/contact">
                                <div className="leading-tight min-w-0 pr-2">
                                  <p className="font-semibold text-slate-800 line-clamp-1">{skpd.contactPerson || '-'}</p>
                                  <p className="text-[10px] text-slate-500 font-mono">{skpd.phone || '-'}</p>
                                </div>
                                <button
                                  onClick={() => handleStartEditContact(skpd)}
                                  className="opacity-0 group-hover/contact:opacity-100 p-1 text-slate-400 hover:text-sky-600 hover:bg-sky-50 rounded transition-all shrink-0"
                                  title="Edit Kontak Person"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            )}
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

      </div>

      {/* Floating Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 animate-in fade-in slide-in-from-bottom-4 duration-300">
          <div className={`flex items-center space-x-2 px-5 py-3.5 rounded-xl shadow-lg border ${
            toastMessage.type === 'success' 
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800' 
              : 'bg-sky-50 border-sky-200 text-sky-800'
          }`}>
            {toastMessage.type === 'success' ? <CheckCircle2 className="w-5 h-5 text-emerald-600" /> : <Info className="w-5 h-5 text-sky-600" />}
            <span className="font-bold text-sm">{toastMessage.title}</span>
          </div>
        </div>
      )}
    </div>
  );
};
