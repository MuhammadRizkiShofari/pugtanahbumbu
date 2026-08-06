import React, { useState } from 'react';
import { SKPDAccount, ProcessType } from '../types';
import { 
  Users, 
  UserPlus, 
  Building2, 
  Phone, 
  Edit3, 
  Trash2, 
  Save, 
  X, 
  ShieldCheck, 
  CheckCircle2,
  Search,
  Loader2,
  ChevronUp,
  ChevronDown
} from 'lucide-react';

const PROCESS_ORDER: Record<string, number> = {
  'semua': 0,
  'perencanaan': 1,
  'penganggaran': 2,
  'pelaksanaan': 3,
  'pemantauan': 4,
  'evaluasi': 5,
  'pengawasan': 6,
  'pelaporan': 7,
};

const getProcessWeight = (processType: ProcessType) => PROCESS_ORDER[processType] ?? 99;

const sortAccountsByProcess = (accs: SKPDAccount[]): SKPDAccount[] => {
  return [...accs].sort((a, b) => getProcessWeight(a.processType) - getProcessWeight(b.processType));
};

interface SkpdAccountManagerProps {
  accounts: SKPDAccount[];
  onSaveAccounts: (updated: SKPDAccount[]) => void;
}

export const SkpdAccountManager: React.FC<SkpdAccountManagerProps> = ({
  accounts,
  onSaveAccounts
}) => {
  const [editingAccountId, setEditingAccountId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [deletingAccountId, setDeletingAccountId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [isDeletingId, setIsDeletingId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<{ show: boolean; message: string }>({ show: false, message: '' });

  const sortedAccounts = sortAccountsByProcess(accounts);

  const [formData, setFormData] = useState<SKPDAccount>({
    id: '',
    username: '',
    name: '',
    code: '',
    processType: 'pelaksanaan',
    contactPerson: '',
    phone: ''
  });

  const showToast = (msg: string) => {
    setToastMessage({ show: true, message: msg });
    setTimeout(() => {
      setToastMessage({ show: false, message: '' });
    }, 3000);
  };

  const handleStartEdit = (acc: SKPDAccount) => {
    setEditingAccountId(acc.id);
    setFormData({ ...acc });
    setIsCreating(false);
  };

  const handleStartCreate = () => {
    const newId = `skpd-${Date.now()}`;
    setEditingAccountId(null);
    setFormData({
      id: newId,
      username: '',
      name: '',
      code: '',
      processType: 'pelaksanaan',
      contactPerson: '',
      phone: ''
    });
    setIsCreating(true);
  };

  const handleSaveForm = async () => {
    if (!formData.username.trim() || !formData.name.trim() || !formData.code.trim()) {
      showToast('Username, Nama SKPD, dan Kode SKPD wajib diisi!');
      return;
    }

    setIsSaving(true);
    await new Promise(resolve => setTimeout(resolve, 600));

    let updatedList: SKPDAccount[];
    let msg = '';
    if (isCreating) {
      updatedList = sortAccountsByProcess([...sortedAccounts, formData]);
      msg = 'Akun SKPD baru berhasil ditambahkan!';
    } else {
      const mapped = sortedAccounts.map(a => a.id === formData.id ? formData : a);
      updatedList = sortAccountsByProcess(mapped);
      msg = `Akun SKPD ${formData.name} berhasil diperbarui!`;
    }

    onSaveAccounts(updatedList);
    setEditingAccountId(null);
    setIsCreating(false);
    setIsSaving(false);
    showToast(msg);
  };

  const confirmDeleteAccount = async (id: string) => {
    setIsDeletingId(id);
    await new Promise(resolve => setTimeout(resolve, 600));

    const updatedList = sortedAccounts.filter(a => a.id !== id);
    onSaveAccounts(updatedList);
    setDeletingAccountId(null);
    setIsDeletingId(null);
    showToast('Akun SKPD berhasil dihapus.');
  };

  const handleMoveUp = (accId: string) => {
    const globalIdx = sortedAccounts.findIndex(item => item.id === accId);
    if (globalIdx > 0 && sortedAccounts[globalIdx - 1].processType === sortedAccounts[globalIdx].processType) {
      const updated = [...sortedAccounts];
      const temp = updated[globalIdx];
      updated[globalIdx] = updated[globalIdx - 1];
      updated[globalIdx - 1] = temp;
      onSaveAccounts(updated);
      showToast(`Urutan akun ${temp.code || temp.name} berhasil dinaikkan.`);
    }
  };

  const handleMoveDown = (accId: string) => {
    const globalIdx = sortedAccounts.findIndex(item => item.id === accId);
    if (globalIdx < sortedAccounts.length - 1 && sortedAccounts[globalIdx + 1].processType === sortedAccounts[globalIdx].processType) {
      const updated = [...sortedAccounts];
      const temp = updated[globalIdx];
      updated[globalIdx] = updated[globalIdx + 1];
      updated[globalIdx + 1] = temp;
      onSaveAccounts(updated);
      showToast(`Urutan akun ${temp.code || temp.name} berhasil diturunkan.`);
    }
  };

  const filteredAccounts = sortedAccounts.filter(acc => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      acc.name.toLowerCase().includes(q) ||
      acc.username.toLowerCase().includes(q) ||
      acc.code.toLowerCase().includes(q) ||
      acc.processType.toLowerCase().includes(q) ||
      (acc.contactPerson && acc.contactPerson.toLowerCase().includes(q))
    );
  });

  const getProcessBadge = (pType: ProcessType, isSuper?: boolean) => {
    if (isSuper || pType === 'semua') {
      return (
        <span className="bg-amber-100 text-amber-800 px-2.5 py-0.5 rounded-full text-[10px] font-bold border border-amber-300 inline-flex items-center space-x-1">
          <ShieldCheck className="w-3 h-3 text-amber-600" />
          <span>Semua Proses (Super Admin)</span>
        </span>
      );
    }

    const badgeStyles: Record<string, string> = {
      perencanaan: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      penganggaran: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      pelaksanaan: 'bg-sky-50 text-sky-700 border-sky-200',
      pemantauan: 'bg-purple-50 text-purple-700 border-purple-200',
      evaluasi: 'bg-teal-50 text-teal-700 border-teal-200',
      pengawasan: 'bg-rose-50 text-rose-700 border-rose-200',
      pelaporan: 'bg-slate-100 text-slate-700 border-slate-200',
    };

    const style = badgeStyles[pType] || 'bg-slate-100 text-slate-700 border-slate-200';

    return (
      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold border capitalize ${style}`}>
        Proses {pType}
      </span>
    );
  };

  const renderFormInputs = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
      <div>
        <label className="block text-slate-400 font-semibold mb-1">Username Login:</label>
        <input
          type="text"
          value={formData.username}
          onChange={(e) => setFormData({ ...formData, username: e.target.value })}
          placeholder="misal: dinsos_tanbu"
          className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-white font-mono font-bold focus:border-amber-500 focus:outline-none"
        />
      </div>

      <div>
        <label className="block text-slate-400 font-semibold mb-1">Kata Sandi (Password Login):</label>
        <input
          type="text"
          value={formData.password || ''}
          onChange={(e) => setFormData({ ...formData, password: e.target.value })}
          placeholder="misal: tanbu123 (Kosongkan = default username123)"
          className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-amber-300 font-mono font-bold focus:border-amber-500 focus:outline-none"
        />
      </div>

      <div>
        <label className="block text-slate-400 font-semibold mb-1">Kode Singkatan SKPD:</label>
        <input
          type="text"
          value={formData.code}
          onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
          placeholder="misal: DINSOS"
          className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-white font-mono font-bold focus:border-amber-500 focus:outline-none uppercase"
        />
      </div>

      <div className="md:col-span-2">
        <label className="block text-slate-400 font-semibold mb-1">Nama Lengkap SKPD / Unit Kerja:</label>
        <input
          type="text"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="misal: Dinas Sosial Kabupaten Tanah Bumbu"
          className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-white font-bold focus:border-amber-500 focus:outline-none"
        />
      </div>

      <div>
        <label className="block text-slate-400 font-semibold mb-1">Pemetaan Proses PUG Utama:</label>
        <select
          value={formData.processType}
          onChange={(e) => setFormData({ ...formData, processType: e.target.value as ProcessType })}
          className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-white focus:border-amber-500 focus:outline-none capitalize font-semibold"
        >
          <option value="perencanaan">1. Perencanaan (Bappeda)</option>
          <option value="penganggaran">2. Penganggaran (BPKAD)</option>
          <option value="pelaksanaan">3. Pelaksanaan (SKPD Teknis)</option>
          <option value="pemantauan">4. Pemantauan (Pokja PUG)</option>
          <option value="evaluasi">5. Evaluasi (DP3AP2KB)</option>
          <option value="pengawasan">6. Pengawasan (Inspektorat)</option>
          <option value="pelaporan">7. Pelaporan (Pj Lakip / Setda)</option>
          <option value="semua">Semua Proses (Super Admin)</option>
        </select>
      </div>

      <div>
        <label className="block text-slate-400 font-semibold mb-1">Nama Kontak Person (CP):</label>
        <input
          type="text"
          value={formData.contactPerson || ''}
          onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
          placeholder="misal: Kabid Penanganan Fakir Miskin"
          className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-white focus:border-amber-500 focus:outline-none"
        />
      </div>

      <div className="md:col-span-2">
        <label className="block text-slate-400 font-semibold mb-1">Nomor HP / WhatsApp CP:</label>
        <input
          type="text"
          value={formData.phone || ''}
          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          placeholder="misal: 0812-3456-7890"
          className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-white font-mono focus:border-amber-500 focus:outline-none"
        />
      </div>
    </div>
  );

  return (
    <div className="space-y-6 relative">
      {/* Toast Notification */}
      {toastMessage.show && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-2xl border border-amber-500/40 flex items-center space-x-3 animate-bounce">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span className="text-xs font-semibold">{toastMessage.message}</span>
        </div>
      )}
      
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center space-x-2">
            <Users className="w-5 h-5 text-amber-500" />
            <span>Kelola Akun Pengguna SKPD</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Super Admin dapat mengelola kredensial login, data penanggung jawab (CP), dan pemetaan proses PUG secara otomatis terurut.
          </p>
        </div>

        <button
          type="button"
          onClick={handleStartCreate}
          className="flex items-center space-x-2 bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-all shadow-md shadow-amber-600/20 shrink-0"
        >
          <UserPlus className="w-4 h-4" />
          <span>Buat Akun SKPD Baru</span>
        </button>
      </div>

      {/* Top Creation Form Card (When Creating) */}
      {isCreating && (
        <div className="bg-slate-900 text-white rounded-2xl p-6 border border-slate-800 shadow-2xl space-y-4 animate-fadeIn">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-base font-bold text-amber-400 flex items-center space-x-2">
              <UserPlus className="w-5 h-5" />
              <span>Buat Akun SKPD Baru</span>
            </h3>
            <button
              type="button"
              onClick={() => setIsCreating(false)}
              className="p-1 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {renderFormInputs()}

          <div className="flex justify-end space-x-2 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setIsCreating(false)}
              className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold hover:bg-slate-700 transition-colors"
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
              <span>{isSaving ? 'Menyimpan...' : 'Simpan Akun SKPD'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Accounts List & Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm space-y-4 p-4">
        
        {/* Search & Counter Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-2 pt-2">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari berdasarkan nama SKPD, kode, username, atau CP..."
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:bg-white focus:border-amber-500 focus:outline-none"
            />
          </div>
          <div className="text-xs text-slate-500 font-medium">
            Total Akun Registered: <span className="font-bold text-slate-800">{accounts.length} SKPD</span>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-xl border border-slate-100">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                <th className="py-3 px-4">Nama SKPD & Kode</th>
                <th className="py-3 px-4">Username Login</th>
                <th className="py-3 px-4">Kelompok Proses Utama</th>
                <th className="py-3 px-4">Kontak Person (CP)</th>
                <th className="py-3 px-4 text-right">Aksi & Urutan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredAccounts.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400 italic">
                    Tidak ada data akun SKPD yang sesuai pencarian.
                  </td>
                </tr>
              ) : (
                filteredAccounts.map((acc) => {
                  const isEditingThis = editingAccountId === acc.id;
                  const isDeletingThis = deletingAccountId === acc.id;

                  const globalIdx = sortedAccounts.findIndex(item => item.id === acc.id);
                  const canMoveUp = globalIdx > 0 && sortedAccounts[globalIdx - 1].processType === acc.processType;
                  const canMoveDown = globalIdx < sortedAccounts.length - 1 && sortedAccounts[globalIdx + 1].processType === acc.processType;

                  return (
                    <React.Fragment key={acc.id}>
                      <tr className={`hover:bg-slate-50 transition-colors ${isEditingThis ? 'bg-amber-50/80' : ''}`}>
                        <td className="py-3.5 px-4 font-bold text-slate-900">
                          <div className="flex items-center space-x-2">
                            <Building2 className="w-4 h-4 text-slate-400 shrink-0" />
                            <div>
                              <div className="flex items-center space-x-2">
                                <span>{acc.name}</span>
                                {acc.code && (
                                  <span className="text-[10px] font-mono bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-bold">
                                    {acc.code}
                                  </span>
                                )}
                              </div>
                              {acc.isSuperAdmin && (
                                <span className="inline-block mt-0.5 bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded text-[9px] border border-amber-300">
                                  SUPER ADMIN
                                </span>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-emerald-700 font-bold">
                          {acc.username}
                        </td>
                        <td className="py-3.5 px-4">
                          {getProcessBadge(acc.processType, acc.isSuperAdmin)}
                        </td>
                        <td className="py-3.5 px-4 text-slate-600 font-mono text-[11px]">
                          {acc.contactPerson ? (
                            <div>
                              <span className="font-sans font-semibold text-slate-800">{acc.contactPerson}</span>
                              {acc.phone && <span className="block text-slate-400 text-[10px]">{acc.phone}</span>}
                            </div>
                          ) : (
                            <span className="text-slate-400 italic">-</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          {isDeletingThis ? (
                            <div className="inline-flex items-center space-x-1.5 bg-rose-50 p-1.5 rounded-lg border border-rose-200">
                              <span className="text-[10px] text-rose-800 font-bold px-1">Hapus?</span>
                              <button
                                type="button"
                                onClick={() => confirmDeleteAccount(acc.id)}
                                disabled={isDeletingId === acc.id}
                                className="px-2.5 py-1 bg-rose-600 text-white text-[10px] font-bold rounded-lg hover:bg-rose-700 transition-colors flex items-center space-x-1 disabled:opacity-70 disabled:cursor-not-allowed"
                              >
                                {isDeletingId === acc.id ? (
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
                                onClick={() => setDeletingAccountId(null)}
                                className="px-2 py-1 bg-slate-200 text-slate-700 text-[10px] font-bold rounded-lg hover:bg-slate-300 transition-colors"
                              >
                                Batal
                              </button>
                            </div>
                          ) : (
                            <div className="inline-flex items-center space-x-1.5">
                              {/* Reorder Buttons (Move Up / Down within Process Group) */}
                              <div className="inline-flex items-center space-x-1 mr-1 border-r border-slate-200 pr-2">
                                <button
                                  type="button"
                                  onClick={() => handleMoveUp(acc.id)}
                                  disabled={!canMoveUp}
                                  className="p-1.5 rounded-lg bg-slate-100 hover:bg-amber-100 text-slate-600 hover:text-amber-800 disabled:opacity-25 disabled:hover:bg-slate-100 disabled:hover:text-slate-600 transition-colors"
                                  title={canMoveUp ? "Geser Ke Atas" : "Sudah di batas teratas kelompok proses"}
                                >
                                  <ChevronUp className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleMoveDown(acc.id)}
                                  disabled={!canMoveDown}
                                  className="p-1.5 rounded-lg bg-slate-100 hover:bg-amber-100 text-slate-600 hover:text-amber-800 disabled:opacity-25 disabled:hover:bg-slate-100 disabled:hover:text-slate-600 transition-colors"
                                  title={canMoveDown ? "Geser Ke Bawah" : "Sudah di batas terbawah kelompok proses"}
                                >
                                  <ChevronDown className="w-3.5 h-3.5" />
                                </button>
                              </div>

                              <button
                                type="button"
                                onClick={() => handleStartEdit(acc)}
                                className="p-1.5 bg-slate-100 hover:bg-amber-100 text-slate-700 hover:text-amber-800 rounded-lg transition-colors inline-flex items-center space-x-1 text-xs font-semibold"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                                <span>Edit</span>
                              </button>
                              {!acc.isSuperAdmin && (
                                <button
                                  type="button"
                                  onClick={() => setDeletingAccountId(acc.id)}
                                  className="p-1.5 bg-slate-100 hover:bg-rose-100 text-slate-500 hover:text-rose-700 rounded-lg transition-colors inline-flex items-center text-xs"
                                  title="Hapus Akun"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          )}
                        </td>
                      </tr>

                      {/* Inline Expanded Edit Form */}
                      {isEditingThis && (
                        <tr className="bg-slate-900 text-white">
                          <td colSpan={5} className="p-5 border-y-2 border-amber-500">
                            <div className="space-y-4">
                              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                                <h4 className="text-xs font-bold text-amber-400 flex items-center space-x-2">
                                  <Edit3 className="w-4 h-4" />
                                  <span>Edit Data Akun SKPD: {acc.name}</span>
                                </h4>
                                <button
                                  type="button"
                                  onClick={() => setEditingAccountId(null)}
                                  className="p-1 text-slate-400 hover:text-white"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </div>

                              {renderFormInputs()}

                              <div className="flex justify-end space-x-2 pt-2 border-t border-slate-800">
                                <button
                                  type="button"
                                  onClick={() => setEditingAccountId(null)}
                                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold hover:bg-slate-700 transition-colors"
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
                                  <span>{isSaving ? 'Menyimpan...' : 'Simpan Akun SKPD'}</span>
                                </button>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
