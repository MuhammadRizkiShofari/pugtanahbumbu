import React, { useState } from 'react';
import { Question, ProofFieldRequirement, AnswerType } from '../types';
import { 
  Settings, 
  Plus, 
  Edit3, 
  Trash2, 
  Save, 
  X, 
  PlusCircle, 
  CheckCircle2, 
  Search,
  Sparkles,
  Loader2,
  ChevronUp,
  ChevronDown
} from 'lucide-react';

const COMPONENT_ORDER: Record<string, number> = {
  'KOMPONEN_1': 1,
  'KOMPONEN_2': 2,
  'KOMPONEN_3': 3,
  'KOMPONEN_4': 4,
  'KOMPONEN_5': 5,
  'KOMPONEN_6': 6,
  'KOMPONEN_7': 7,
  'KOMPONEN_INOVASI': 8,
};

const getComponentWeight = (code: string) => COMPONENT_ORDER[code] ?? 99;

const sortQuestionsByComponent = (qs: Question[]): Question[] => {
  return [...qs].sort((a, b) => getComponentWeight(a.componentCode) - getComponentWeight(b.componentCode));
};

interface MasterQuestionsManagerProps {
  questions: Question[];
  onSaveQuestions: (updated: Question[]) => void;
}

export const MasterQuestionsManager: React.FC<MasterQuestionsManagerProps> = ({
  questions,
  onSaveQuestions
}) => {
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [deletingQuestionId, setDeletingQuestionId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [isDeletingId, setIsDeletingId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<{ show: boolean; message: string }>({ show: false, message: '' });

  const sortedQuestions = sortQuestionsByComponent(questions);

  // Form state
  const [formData, setFormData] = useState<Question>({
    id: '',
    componentCode: 'KOMPONEN_1',
    componentName: 'KOMPONEN 1 — PERENCANAAN',
    indicatorCode: '1',
    indicatorName: 'Regulasi Perencanaan',
    code: '1.1',
    title: '',
    explanation: '',
    answerType: 'ya_tidak',
    proofFields: [
      { id: 'pf-1', label: 'Dokumen Pendukung (PDF)', allowedTypes: ['pdf'], isRequired: true }
    ]
  });

  const showToast = (message: string) => {
    setToastMessage({ show: true, message });
    setTimeout(() => setToastMessage({ show: false, message: '' }), 3000);
  };

  const handleStartEdit = (q: Question) => {
    if (editingQuestionId === q.id) {
      setEditingQuestionId(null);
      return;
    }
    setEditingQuestionId(q.id);
    setFormData(JSON.parse(JSON.stringify(q)));
    setIsCreating(false);
  };

  const handleStartCreate = () => {
    const newId = `p-custom-${Date.now()}`;
    setEditingQuestionId(null);
    setFormData({
      id: newId,
      componentCode: 'KOMPONEN_1',
      componentName: 'KOMPONEN 1 — PERENCANAAN',
      indicatorCode: '1',
      indicatorName: 'Indikator Baru',
      code: '1.X',
      title: '',
      explanation: '',
      answerType: 'ya_tidak',
      proofFields: [
        { id: `pf-${Date.now()}-1`, label: 'Dokumen Bukti Dukung (PDF)', allowedTypes: ['pdf'], isRequired: true }
      ]
    });
    setIsCreating(true);
  };

  const handleSaveForm = async () => {
    if (!formData.title.trim() || !formData.code.trim()) {
      showToast('Kode dan Judul Pertanyaan wajib diisi!');
      return;
    }

    setIsSaving(true);
    await new Promise(resolve => setTimeout(resolve, 600));

    let updatedQuestions: Question[];
    let msg = '';
    if (isCreating) {
      updatedQuestions = sortQuestionsByComponent([...sortedQuestions, formData]);
      msg = 'Indikator master baru berhasil ditambahkan!';
    } else {
      const mapped = sortedQuestions.map(q => q.id === formData.id ? formData : q);
      updatedQuestions = sortQuestionsByComponent(mapped);
      msg = `Indikator ${formData.code} berhasil diperbarui!`;
    }

    onSaveQuestions(updatedQuestions);
    setEditingQuestionId(null);
    setIsCreating(false);
    setIsSaving(false);
    showToast(msg);
  };

  const confirmDeleteQuestion = async (id: string) => {
    setIsDeletingId(id);
    await new Promise(resolve => setTimeout(resolve, 600));

    const updated = sortedQuestions.filter(q => q.id !== id);
    onSaveQuestions(updated);
    setDeletingQuestionId(null);
    setIsDeletingId(null);
    showToast('Indikator pertanyaan berhasil dihapus.');
  };

  const handleMoveUp = (qId: string) => {
    const globalIdx = sortedQuestions.findIndex(item => item.id === qId);
    if (globalIdx > 0 && sortedQuestions[globalIdx - 1].componentCode === sortedQuestions[globalIdx].componentCode) {
      const updated = [...sortedQuestions];
      const temp = updated[globalIdx];
      updated[globalIdx] = updated[globalIdx - 1];
      updated[globalIdx - 1] = temp;
      onSaveQuestions(updated);
      showToast(`Urutan indikator ${temp.code} berhasil dinaikkan.`);
    }
  };

  const handleMoveDown = (qId: string) => {
    const globalIdx = sortedQuestions.findIndex(item => item.id === qId);
    if (globalIdx < sortedQuestions.length - 1 && sortedQuestions[globalIdx + 1].componentCode === sortedQuestions[globalIdx].componentCode) {
      const updated = [...sortedQuestions];
      const temp = updated[globalIdx];
      updated[globalIdx] = updated[globalIdx + 1];
      updated[globalIdx + 1] = temp;
      onSaveQuestions(updated);
      showToast(`Urutan indikator ${temp.code} berhasil diturunkan.`);
    }
  };

  // Proof Field Handlers
  const handleAddProofField = () => {
    const newField: ProofFieldRequirement = {
      id: `pf-${Date.now()}`,
      label: 'Field Bukti Dukung Tambahan (PDF/Gambar)',
      allowedTypes: ['pdf', 'jpg', 'png'],
      isRequired: true
    };
    setFormData(prev => ({
      ...prev,
      proofFields: [...prev.proofFields, newField]
    }));
  };

  const handleRemoveProofField = (fieldId: string) => {
    setFormData(prev => ({
      ...prev,
      proofFields: prev.proofFields.filter(f => f.id !== fieldId)
    }));
  };

  const handleProofFieldChange = (fieldId: string, prop: keyof ProofFieldRequirement, val: any) => {
    setFormData(prev => ({
      ...prev,
      proofFields: prev.proofFields.map(f => f.id === fieldId ? { ...f, [prop]: val } : f)
    }));
  };

  const getComponentBadge = (cCode: string, cName: string) => {
    const badgeStyles: Record<string, string> = {
      KOMPONEN_1: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      KOMPONEN_2: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      KOMPONEN_3: 'bg-sky-50 text-sky-700 border-sky-200',
      KOMPONEN_4: 'bg-purple-50 text-purple-700 border-purple-200',
      KOMPONEN_5: 'bg-teal-50 text-teal-700 border-teal-200',
      KOMPONEN_6: 'bg-rose-50 text-rose-700 border-rose-200',
      KOMPONEN_7: 'bg-slate-100 text-slate-700 border-slate-200',
      KOMPONEN_INOVASI: 'bg-amber-100 text-amber-800 border-amber-300',
    };
    const style = badgeStyles[cCode] || 'bg-slate-100 text-slate-700 border-slate-200';
    return (
      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border uppercase tracking-wider ${style}`}>
        {cName}
      </span>
    );
  };

  const filteredQuestions = sortedQuestions.filter(q => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    return q.title.toLowerCase().includes(query) || q.code.toLowerCase().includes(query) || q.componentName.toLowerCase().includes(query);
  });

  const renderFormContent = () => (
    <div className="bg-slate-900 text-white rounded-2xl p-6 border border-slate-800 shadow-2xl space-y-5 my-2">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <h3 className="text-base font-bold text-amber-400 flex items-center space-x-2">
          <Sparkles className="w-4 h-4" />
          <span>{isCreating ? 'Tambah Indikator Master Baru' : `Edit Indikator ${formData.code}`}</span>
        </h3>
        <button
          type="button"
          onClick={() => { setEditingQuestionId(null); setIsCreating(false); }}
          className="p-1 text-slate-400 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <div>
          <label className="block text-slate-400 font-semibold mb-1">Kode Indikator (misal: 1.1 / 3.2):</label>
          <input
            type="text"
            value={formData.code}
            onChange={(e) => setFormData({ ...formData, code: e.target.value })}
            className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-white font-mono font-bold focus:border-amber-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-slate-400 font-semibold mb-1">Komponen PUG:</label>
          <select
            value={formData.componentCode}
            onChange={(e) => {
              const selectedCode = e.target.value;
              let name = 'KOMPONEN';
              if (selectedCode === 'KOMPONEN_1') name = 'KOMPONEN 1 — PERENCANAAN';
              if (selectedCode === 'KOMPONEN_2') name = 'KOMPONEN 2 — PENGANGGARAN';
              if (selectedCode === 'KOMPONEN_3') name = 'KOMPONEN 3 — PELAKSANAAN';
              if (selectedCode === 'KOMPONEN_4') name = 'KOMPONEN 4 — PEMANTAUAN';
              if (selectedCode === 'KOMPONEN_5') name = 'KOMPONEN 5 — EVALUASI';
              if (selectedCode === 'KOMPONEN_6') name = 'KOMPONEN 6 — PENGAWASAN';
              if (selectedCode === 'KOMPONEN_7') name = 'KOMPONEN 7 — PELAPORAN';
              if (selectedCode === 'KOMPONEN_INOVASI') name = 'KOMPONEN TAMBAHAN — INOVASI';

              setFormData({ ...formData, componentCode: selectedCode, componentName: name });
            }}
            className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-white focus:border-amber-500 focus:outline-none"
          >
            <option value="KOMPONEN_1">Komponen 1 — Perencanaan</option>
            <option value="KOMPONEN_2">Komponen 2 — Penganggaran</option>
            <option value="KOMPONEN_3">Komponen 3 — Pelaksanaan</option>
            <option value="KOMPONEN_4">Komponen 4 — Pemantauan</option>
            <option value="KOMPONEN_5">Komponen 5 — Evaluasi</option>
            <option value="KOMPONEN_6">Komponen 6 — Pengawasan</option>
            <option value="KOMPONEN_7">Komponen 7 — Pelaporan</option>
            <option value="KOMPONEN_INOVASI">Komponen Tambahan — Inovasi</option>
          </select>
        </div>

        <div className="md:col-span-2">
          <label className="block text-slate-400 font-semibold mb-1">Teks Judul Pertanyaan:</label>
          <input
            type="text"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-white font-bold focus:border-amber-500 focus:outline-none"
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-slate-400 font-semibold mb-1">Penjelasan / Definisi Operasional & Contoh:</label>
          <textarea
            rows={3}
            value={formData.explanation}
            onChange={(e) => setFormData({ ...formData, explanation: e.target.value })}
            className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-white focus:border-amber-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-slate-400 font-semibold mb-1">Jenis Input Jawaban:</label>
          <select
            value={formData.answerType}
            onChange={(e) => setFormData({ ...formData, answerType: e.target.value as AnswerType })}
            className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-white focus:border-amber-500 focus:outline-none"
          >
            <option value="ya_tidak">Ya / Tidak + Catatan Ringkas</option>
            <option value="angka">Input Angka / Persentase + Catatan</option>
            <option value="narasi">Teks Bebas / Narasi Uraian</option>
          </select>
        </div>
      </div>

      {/* Proof File Requirements Settings */}
      <div className="pt-3 border-t border-slate-800 space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-amber-300 uppercase">
            Daftar Field Bukti Dukung Wajib (Slot Upload):
          </label>
          <button
            type="button"
            onClick={handleAddProofField}
            className="text-xs text-amber-400 hover:text-amber-300 font-semibold flex items-center space-x-1"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Tambah Field Slot Upload</span>
          </button>
        </div>

        <div className="space-y-2">
          {formData.proofFields.map((field) => (
            <div key={field.id} className="p-3 bg-slate-800 rounded-xl border border-slate-700 flex flex-col md:flex-row items-center gap-3 text-xs">
              <div className="flex-1 w-full">
                <input
                  type="text"
                  value={field.label}
                  onChange={(e) => handleProofFieldChange(field.id, 'label', e.target.value)}
                  placeholder="Label Jenis Dokumen (misal: Foto Kegiatan)"
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white font-medium"
                />
              </div>

              <div className="flex items-center space-x-3 shrink-0">
                <label className="inline-flex items-center space-x-1.5 text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={field.isRequired}
                    onChange={(e) => handleProofFieldChange(field.id, 'isRequired', e.target.checked)}
                    className="rounded text-amber-500 focus:ring-amber-400"
                  />
                  <span>Wajib Upload</span>
                </label>

                <button
                  type="button"
                  onClick={() => handleRemoveProofField(field.id)}
                  className="p-1 text-slate-400 hover:text-rose-400"
                  title="Hapus Field"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-end space-x-2 pt-2">
        <button
          type="button"
          onClick={() => { setEditingQuestionId(null); setIsCreating(false); }}
          className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold hover:bg-slate-700"
        >
          Batal
        </button>
        <button
          type="button"
          onClick={handleSaveForm}
          disabled={isSaving}
          className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs shadow-lg shadow-amber-600/30 flex items-center space-x-1.5 disabled:opacity-70 disabled:cursor-not-allowed transition-all"
        >
          {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>{isSaving ? 'Menyimpan...' : 'Simpan Master'}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      
      {/* Toast Notification */}
      {toastMessage.show && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white border border-amber-500 px-4 py-3 rounded-xl shadow-2xl flex items-center space-x-2 text-xs font-semibold animate-bounce">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage.message}</span>
        </div>
      )}

      {/* Title & Actions Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center space-x-2">
            <Settings className="w-5 h-5 text-amber-500" />
            <span>Kelola Master Pertanyaan & Indikator PUG</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Super Admin dapat mengubah teks pertanyaan, menambah/mengubah definisi, serta mengatur field bukti dukung wajib per indikator.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={handleStartCreate}
            className="flex items-center space-x-2 bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-all shadow-md shadow-amber-600/20"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Indikator Baru</span>
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
        <input
          type="text"
          placeholder="Cari indikator master..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-white border border-slate-200 rounded-xl pl-9 pr-4 py-2.5 text-xs focus:outline-none focus:border-amber-500"
        />
      </div>

      {/* Create New Indicator Form */}
      {isCreating && renderFormContent()}

      {/* Questions Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                <th className="py-3 px-4">Kode</th>
                <th className="py-3 px-4">Komponen</th>
                <th className="py-3 px-4">Pertanyaan Indikator</th>
                <th className="py-3 px-4 text-center">Jumlah File Slot</th>
                <th className="py-3 px-4 text-right">Aksi Super Admin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredQuestions.map((q) => {
                const isEditingThis = editingQuestionId === q.id;
                const isDeletingThis = deletingQuestionId === q.id;

                const globalIdx = sortedQuestions.findIndex(item => item.id === q.id);
                const canMoveUp = globalIdx > 0 && sortedQuestions[globalIdx - 1].componentCode === q.componentCode;
                const canMoveDown = globalIdx < sortedQuestions.length - 1 && sortedQuestions[globalIdx + 1].componentCode === q.componentCode;

                return (
                  <React.Fragment key={q.id}>
                    <tr className={`hover:bg-slate-50 transition-colors ${isEditingThis ? 'bg-amber-50/80' : ''}`}>
                      <td className="py-3 px-4 font-mono font-bold text-slate-900">{q.code}</td>
                      <td className="py-3 px-4 text-slate-600 align-top pt-3.5">
                        {getComponentBadge(q.componentCode, q.componentName)}
                      </td>
                      <td className="py-3 px-4 font-semibold text-slate-800 max-w-md">
                        <div>{q.title}</div>
                        <div className="text-[10px] text-slate-400 line-clamp-1 font-normal mt-0.5">{q.explanation}</div>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded-full text-[10px]">
                          {q.proofFields.length} Field Bukti
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right space-x-2">
                        {isDeletingThis ? (
                          <div className="inline-flex items-center space-x-1 bg-rose-50 border border-rose-200 p-1 rounded-lg">
                            <span className="text-[10px] text-rose-700 font-bold px-1">Hapus?</span>
                            <button
                              type="button"
                              onClick={() => confirmDeleteQuestion(q.id)}
                              disabled={isDeletingId === q.id}
                              className="px-2.5 py-1 bg-rose-600 text-white text-[10px] font-bold rounded-lg hover:bg-rose-700 transition-colors flex items-center space-x-1 disabled:opacity-70 disabled:cursor-not-allowed"
                            >
                              {isDeletingId === q.id ? (
                                <>
                                  <Loader2 className="w-3 h-3 animate-spin" />
                                  <span>Proses...</span>
                                </>
                              ) : (
                                <span>Ya</span>
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingQuestionId(null)}
                              className="px-2 py-0.5 bg-slate-200 text-slate-700 text-[10px] font-bold rounded hover:bg-slate-300 transition-colors"
                            >
                              Batal
                            </button>
                          </div>
                        ) : (
                          <>
                            {/* Reorder Buttons (Move Up / Down within Component) */}
                            <div className="inline-flex items-center space-x-1 mr-1.5 border-r border-slate-200 pr-2">
                              <button
                                type="button"
                                onClick={() => handleMoveUp(q.id)}
                                disabled={!canMoveUp}
                                className="p-1.5 rounded-lg bg-slate-100 hover:bg-amber-100 text-slate-600 hover:text-amber-800 disabled:opacity-25 disabled:hover:bg-slate-100 disabled:hover:text-slate-600 transition-colors"
                                title={canMoveUp ? "Geser Ke Atas" : "Sudah di batas teratas kelompok komponen"}
                              >
                                <ChevronUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleMoveDown(q.id)}
                                disabled={!canMoveDown}
                                className="p-1.5 rounded-lg bg-slate-100 hover:bg-amber-100 text-slate-600 hover:text-amber-800 disabled:opacity-25 disabled:hover:bg-slate-100 disabled:hover:text-slate-600 transition-colors"
                                title={canMoveDown ? "Geser Ke Bawah" : "Sudah di batas terbawah kelompok komponen"}
                              >
                                <ChevronDown className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleStartEdit(q)}
                              className={`p-1.5 rounded-lg transition-colors inline-flex items-center space-x-1 text-xs font-semibold ${
                                isEditingThis
                                  ? 'bg-amber-600 text-white hover:bg-amber-700'
                                  : 'bg-slate-100 hover:bg-amber-100 text-slate-700 hover:text-amber-800'
                              }`}
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              <span>{isEditingThis ? 'Tutup' : 'Edit'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingQuestionId(q.id)}
                              className="p-1.5 bg-slate-100 hover:bg-rose-100 text-slate-500 hover:text-rose-700 rounded-lg transition-colors inline-flex items-center text-xs"
                              title="Hapus Pertanyaan Indikator"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                      </td>
                    </tr>

                    {/* Inline Edit Form rendered directly underneath the question row */}
                    {isEditingThis && (
                      <tr>
                        <td colSpan={5} className="p-2 sm:p-4 bg-slate-950/5 border-y-2 border-amber-500">
                          {renderFormContent()}
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

