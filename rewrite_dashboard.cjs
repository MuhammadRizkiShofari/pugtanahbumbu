const fs = require('fs');

const code = `
import React, { useState } from 'react';
import { SKPDAccount, Question, QuestionAnswer, TimelineEvent, MacroIndicator } from '../types';
import { TanahBumbuLogo } from './TanahBumbuLogo';
import { 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  FileEdit, 
  FileText, 
  ArrowRight, 
  Calendar, 
  TrendingUp, 
  Shield, 
  Building2, 
  CheckCheck,
  ChevronRight,
  Download,
  AlertTriangle,
  Edit3,
  Plus,
  Trash2,
  Save,
  X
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
  onNavigateToQuestionnaire: (componentCode?: string) => void;
  onNavigateToTools: () => void;
  onSaveTimelineEvents?: (events: TimelineEvent[]) => void;
  onSaveMacroIndicators?: (indicators: MacroIndicator[]) => void;
}

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({
  currentUser,
  selectedYear,
  questions,
  answers,
  skpds,
  timelineEvents,
  macroIndicators,
  onNavigateToQuestionnaire,
  onNavigateToTools,
  onSaveTimelineEvents,
  onSaveMacroIndicators
}) => {
  const currentAnswers = answers.filter(a => a.year === selectedYear);

  const totalQuestions = questions.length;  
  const submittedCount = currentAnswers.filter(a => a.status === 'terkirim').length;
  const approvedCount = currentAnswers.filter(a => a.status === 'disetujui').length;
  const revisionCount = currentAnswers.filter(a => a.status === 'perlu_revisi').length;
  const draftCount = currentAnswers.filter(a => a.status === 'draft').length;
  const unanswerCount = totalQuestions - (submittedCount + approvedCount + revisionCount + draftCount);
  const completionPercentage = totalQuestions > 0 
    ? Math.round(((submittedCount + approvedCount) / totalQuestions) * 100) 
    : 0;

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

  const sortedMacroIndicators = [...macroIndicators].sort((a, b) => a.year - b.year);
  const currentMacro = sortedMacroIndicators.find(m => m.year === selectedYear) || sortedMacroIndicators[sortedMacroIndicators.length - 1] || { year: selectedYear, ipg: 0, ikg: 0, targetIpg: 0, targetIkg: 0, lastUpdated: '' };

  const [isEditingMacro, setIsEditingMacro] = useState(false);
  const [macroFormData, setMacroFormData] = useState<MacroIndicator[]>(sortedMacroIndicators);

  const handleAddMacro = () => {
    const newYear = macroFormData.length > 0 ? Math.max(...macroFormData.map(m => m.year)) + 1 : new Date().getFullYear();
    setMacroFormData([...macroFormData, { year: newYear, ipg: 0, ikg: 0, targetIpg: 0, targetIkg: 0, lastUpdated: new Date().toISOString().split('T')[0] }]);
  };

  const handleUpdateMacro = (index: number, field: keyof MacroIndicator, value: string | number) => {
    const newData = [...macroFormData];
    newData[index] = { ...newData[index], [field]: typeof value === 'string' && field !== 'lastUpdated' ? parseFloat(value) || 0 : value };
    setMacroFormData(newData);
  };

  const handleRemoveMacro = (index: number) => {
    const newData = [...macroFormData];
    newData.splice(index, 1);
    setMacroFormData(newData);
  };

  const handleSaveMacro = () => {
    if (onSaveMacroIndicators) {
      onSaveMacroIndicators(macroFormData);
    }
    setIsEditingMacro(false);
  };

  // Timeline State
  const sortedTimeline = [...timelineEvents].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  const [isEditingTimeline, setIsEditingTimeline] = useState(false);
  const [timelineFormData, setTimelineFormData] = useState<TimelineEvent[]>(sortedTimeline);

  const handleAddTimeline = () => {
    setTimelineFormData([...timelineFormData, { id: \`evt-\${Date.now()}\`, title: '', date: new Date().toISOString().split('T')[0], description: '', status: 'upcoming', category: 'deadline' }]);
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
  };

  const handleSaveTimeline = () => {
    if (onSaveTimelineEvents) {
      onSaveTimelineEvents(timelineFormData);
    }
    setIsEditingTimeline(false);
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

      {/* Macro Indicators Chart & Editor */}
      <div className="bg-white rounded-2xl border border-sky-100 p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center space-x-2">
            <TrendingUp className="w-5 h-5 text-sky-600" />
            <h2 className="text-base font-bold text-slate-900">Indikator Kinerja Utama (IPG & IKG)</h2>
          </div>
          {currentUser.isSuperAdmin && (
            <button
              onClick={() => { setIsEditingMacro(!isEditingMacro); setMacroFormData(sortedMacroIndicators); }}
              className="flex items-center space-x-1.5 text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg font-semibold transition-colors"
            >
              {isEditingMacro ? <X className="w-4 h-4" /> : <Edit3 className="w-4 h-4" />}
              <span>{isEditingMacro ? 'Batal' : 'Kelola Data Capaian'}</span>
            </button>
          )}
        </div>

        {isEditingMacro && currentUser.isSuperAdmin ? (
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-4">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-300 text-slate-600">
                    <th className="py-2 px-2">Tahun</th>
                    <th className="py-2 px-2">IPG Capaian</th>
                    <th className="py-2 px-2">IPG Target</th>
                    <th className="py-2 px-2">IKG Capaian</th>
                    <th className="py-2 px-2">IKG Target</th>
                    <th className="py-2 px-2 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {macroFormData.map((m, idx) => (
                    <tr key={idx} className="border-b border-slate-200/60">
                      <td className="py-2 px-2">
                        <input type="number" value={m.year} onChange={(e) => handleUpdateMacro(idx, 'year', e.target.value)} className="w-20 px-2 py-1 border rounded bg-white text-slate-800" />
                      </td>
                      <td className="py-2 px-2">
                        <input type="number" step="0.01" value={m.ipg} onChange={(e) => handleUpdateMacro(idx, 'ipg', e.target.value)} className="w-20 px-2 py-1 border rounded bg-white text-slate-800" />
                      </td>
                      <td className="py-2 px-2">
                        <input type="number" step="0.01" value={m.targetIpg} onChange={(e) => handleUpdateMacro(idx, 'targetIpg', e.target.value)} className="w-20 px-2 py-1 border rounded bg-white text-slate-800" />
                      </td>
                      <td className="py-2 px-2">
                        <input type="number" step="0.001" value={m.ikg} onChange={(e) => handleUpdateMacro(idx, 'ikg', e.target.value)} className="w-20 px-2 py-1 border rounded bg-white text-slate-800" />
                      </td>
                      <td className="py-2 px-2">
                        <input type="number" step="0.001" value={m.targetIkg} onChange={(e) => handleUpdateMacro(idx, 'targetIkg', e.target.value)} className="w-20 px-2 py-1 border rounded bg-white text-slate-800" />
                      </td>
                      <td className="py-2 px-2 text-right">
                        <button onClick={() => handleRemoveMacro(idx)} className="text-rose-500 hover:bg-rose-50 p-1.5 rounded"><Trash2 className="w-4 h-4" /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex items-center justify-between mt-2">
              <button onClick={handleAddMacro} className="flex items-center space-x-1 text-xs bg-sky-50 text-sky-700 px-3 py-1.5 rounded-lg border border-sky-200 hover:bg-sky-100 font-semibold">
                <Plus className="w-4 h-4" /> <span>Tambah Tahun</span>
              </button>
              <button onClick={handleSaveMacro} className="flex items-center space-x-1 text-xs bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-1.5 rounded-lg shadow font-bold transition-colors">
                <Save className="w-4 h-4" /> <span>Simpan Perubahan</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="col-span-1 space-y-4 flex flex-col justify-center">
               {/* Current Stats */}
               <div className="bg-sky-50 rounded-2xl border border-sky-100 p-5 shadow-sm space-y-2">
                <div className="text-xs text-sky-700 font-bold uppercase tracking-wider">Tahun {currentMacro.year}</div>
                <div className="text-3xl font-extrabold text-slate-900">
                  {currentMacro.ipg} <span className="text-xs text-slate-500 font-medium">IPG</span>
                </div>
                <div className="text-[11px] text-slate-600 flex items-center justify-between">
                  <span>Target: <strong className="text-slate-800">{currentMacro.targetIpg}</strong></span>
                </div>
              </div>
              <div className="bg-indigo-50 rounded-2xl border border-indigo-100 p-5 shadow-sm space-y-2">
                <div className="text-xs text-indigo-700 font-bold uppercase tracking-wider">Tahun {currentMacro.year}</div>
                <div className="text-3xl font-extrabold text-slate-900">
                  {currentMacro.ikg} <span className="text-xs text-slate-500 font-medium">IKG</span>
                </div>
                <div className="text-[11px] text-slate-600 flex items-center justify-between">
                  <span>Target: <strong className="text-slate-800">{currentMacro.targetIkg}</strong></span>
                </div>
              </div>
            </div>
            
            <div className="col-span-1 md:col-span-2 h-64 bg-slate-50 rounded-2xl border border-slate-100 p-4">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={sortedMacroIndicators} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="year" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748b' }} dy={10} />
                  <YAxis yAxisId="left" domain={['auto', 'auto']} axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748b' }} dx={-10} />
                  <YAxis yAxisId="right" orientation="right" domain={['auto', 'auto']} axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748b' }} />
                  <RechartsTooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                  <Line yAxisId="left" type="monotone" name="IPG Capaian" dataKey="ipg" stroke="#0ea5e9" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} />
                  <Line yAxisId="left" type="monotone" name="IPG Target" dataKey="targetIpg" stroke="#7dd3fc" strokeWidth={2} strokeDasharray="5 5" dot={false} />
                  <Line yAxisId="right" type="monotone" name="IKG Capaian" dataKey="ikg" stroke="#6366f1" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} />
                  <Line yAxisId="right" type="monotone" name="IKG Target" dataKey="targetIkg" stroke="#a5b4fc" strokeWidth={2} strokeDasharray="5 5" dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>

      {/* Main Grid Section: Component Breakdown + Timeline Calendar */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        
        {/* Component Progress List */}
        <div className="xl:col-span-1 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">Progres per Komponen PUG</h2>
            </div>
            <button 
              onClick={() => onNavigateToQuestionnaire()}
              className="text-xs text-sky-600 hover:text-sky-700 font-semibold bg-sky-50 hover:bg-sky-100 px-3 py-1.5 rounded-lg transition-colors"
            >
              Lihat Detail
            </button>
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

              return (
                <div 
                  key={comp.code} 
                  onClick={() => onNavigateToQuestionnaire(comp.code)}
                  className={\`group bg-slate-50 border border-slate-100 rounded-xl p-4 transition-all \${compTotal > 0 ? 'hover:border-emerald-200 hover:ring-1 hover:ring-emerald-500 hover:shadow-md cursor-pointer hover:bg-white' : ''}\`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-slate-800 group-hover:text-emerald-700 transition-colors">
                      {comp.name}
                    </span>
                    <span className={\`text-[11px] font-bold px-2 py-0.5 rounded-full \${
                      percent === 100 
                        ? 'bg-emerald-100 text-emerald-800' 
                        : percent > 0 
                          ? 'bg-blue-100 text-blue-800' 
                          : 'bg-slate-200 text-slate-600'
                    }\`}>
                      {percent}%
                    </span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden mb-2">
                    <div 
                      className={\`h-2 rounded-full transition-all duration-300 \${
                        percent === 100 ? 'bg-emerald-600' : 'bg-teal-500'
                      }\`}
                      style={{ width: \`\${percent}%\` }}
                    ></div>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>Terisi: {compSubmitted} dari {compTotal} Pertanyaan</span>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Timeline & Agenda Calendar */}
        <div className="xl:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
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
                <button onClick={handleSaveTimeline} className="flex items-center space-x-1 text-xs bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-1.5 rounded-lg shadow font-bold transition-colors">
                  <Save className="w-4 h-4" /> <span>Simpan Perubahan</span>
                </button>
              </div>
             </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {sortedTimeline.map((event) => {
                const dateObj = new Date(event.date);
                const day = dateObj.getDate().toString().padStart(2, '0');
                const monthStr = dateObj.toLocaleString('id-ID', { month: 'short' }).toUpperCase();
                
                const isOngoing = event.status === 'ongoing';
                const isDeadline = event.category === 'deadline';

                return (
                  <div 
                    key={event.id}
                    className={\`flex items-stretch rounded-xl border overflow-hidden transition-all \${
                      isOngoing 
                        ? 'bg-emerald-50/60 border-emerald-200 shadow-sm' 
                        : 'bg-white border-slate-200 hover:border-slate-300'
                    }\`}
                  >
                    {/* Calendar Box */}
                    <div className={\`flex flex-col items-center justify-center min-w-[70px] p-2 border-r \${
                      isOngoing ? 'bg-emerald-100/50 border-emerald-200' : 'bg-slate-50 border-slate-100'
                    }\`}>
                      <span className="text-[10px] font-bold text-slate-500">{monthStr}</span>
                      <span className={\`text-2xl font-black leading-none my-1 \${
                        isDeadline ? 'text-amber-600' : isOngoing ? 'text-emerald-700' : 'text-slate-700'
                      }\`}>{day}</span>
                    </div>
                    {/* Event Details */}
                    <div className="p-3 flex-1 flex flex-col justify-center">
                      <div className="flex items-center space-x-2 mb-1">
                        <span className={\`inline-block text-[9px] font-bold px-1.5 py-0.5 rounded \${
                          isDeadline 
                            ? 'bg-amber-100 text-amber-800 border border-amber-200' 
                            : 'bg-sky-100 text-sky-800 border border-sky-200'
                        }\`}>
                          {event.category.toUpperCase()}
                        </span>
                        {isOngoing && <span className="flex h-2 w-2 relative">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                        </span>}
                      </div>
                      <h4 className="text-[13px] font-bold text-slate-900 leading-tight mb-1">{event.title}</h4>
                      <p className="text-[11px] text-slate-600 leading-snug line-clamp-2">{event.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Quick Notice Card */}
          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start space-x-2 mt-4">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
            <div>
              <div className="font-bold mb-0.5">Aturan Penting Pengunggahan File</div>
              <p className="text-[11px] text-amber-800 leading-relaxed">
                Tombol <strong>"Kirim / Submit"</strong> hanya aktif apabila seluruh field file bukti dukung wajib pada suatu pertanyaan telah lengkap diunggah.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* SKPD Submission Status Table (Admin view ONLY) */}
      {currentUser.isSuperAdmin && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">Rekap Progres Pengisian Per SKPD</h2>
              <p className="text-xs text-slate-500">Daftar Perangkat Daerah dan status pengiriman bukti dukung PUG (Akses Khusus Admin)</p>
            </div>
            <span className="text-xs bg-slate-100 text-slate-700 px-3 py-1 rounded-full font-medium">
              {skpds.length - 1} Perangkat Daerah Terdaftar
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                  <th className="py-3 px-4">Nama SKPD</th>
                  <th className="py-3 px-4">Pengampu Proses</th>
                  <th className="py-3 px-4 text-center">Status Isian</th>
                  <th className="py-3 px-4 text-center">Kontak Person</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {skpds.filter(s => !s.isSuperAdmin).map((skpd) => {
                  // Find answers from this SKPD if any
                  const skpdAnswers = currentAnswers.filter(a => a.skpdId === skpd.id);
                  const countDone = skpdAnswers.filter(a => a.status === 'terkirim' || a.status === 'disetujui').length;

                  return (
                    <tr key={skpd.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4 font-semibold text-slate-900 flex items-center space-x-2">
                        <Building2 className="w-4 h-4 text-slate-400" />
                        <span>{skpd.name}</span>
                      </td>
                      <td className="py-3 px-4 text-slate-600 capitalize">
                        <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded border border-slate-200 text-[11px]">
                          {skpd.processType}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        {countDone > 0 ? (
                          <span className="bg-emerald-100 text-emerald-800 font-bold px-2.5 py-0.5 rounded-full text-[10px] inline-flex items-center space-x-1">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>{countDone} Pertanyaan Terkirim</span>
                          </span>
                        ) : (
                          <span className="bg-slate-100 text-slate-600 px-2.5 py-0.5 rounded-full text-[10px] inline-flex items-center space-x-1">
                            <Clock className="w-3 h-3" />
                            <span>Belum Mengirim</span>
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-center text-slate-500 font-mono text-[11px]">
                        {skpd.contactPerson || '-'} ({skpd.phone || '-'})
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => onNavigateToQuestionnaire()}
                          className="text-xs text-emerald-700 hover:text-emerald-900 font-semibold underline"
                        >
                          Lihat Isian
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
`

fs.writeFileSync('src/components/DashboardOverview.tsx', code);
