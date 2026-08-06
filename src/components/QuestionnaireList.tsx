import React, { useState, useRef, useEffect } from 'react';
import { SKPDAccount, Question, QuestionAnswer, ProofFile, SubmissionStatus } from '../types';
import { initAuth, googleSignIn, getAccessToken } from '../utils/firebase';
import { uploadFileToDrive, deleteFileFromDrive } from '../utils/drive';
import { 
  FileText, 
  Upload, 
  CheckCircle2, 
  AlertCircle, 
  HelpCircle, 
  FileCheck, 
  FileX, 
  Trash2, 
  Eye, 
  Save, 
  Send, 
  Info, 
  ChevronDown, 
  ChevronUp, 
  ChevronLeft,
  Loader2,
  ChevronRight,
  Search, 
  Filter, 
  AlertTriangle,
  MessageSquare,
  Building2,
  Clock,
  Sparkles,
  FileEdit
} from 'lucide-react';

interface QuestionnaireListProps {
  currentUser: SKPDAccount;
  selectedYear: number;
  questions: Question[];
  answers: QuestionAnswer[];
  initialComponentFilter?: string;
  onSaveAnswer: (answer: QuestionAnswer) => void;
  onVerifyAnswer: (questionId: string, status: SubmissionStatus, adminNote?: string) => void;
}

export const QuestionnaireList: React.FC<QuestionnaireListProps> = ({
  currentUser,
  selectedYear,
  questions,
  answers,
  initialComponentFilter = 'ALL',
  onSaveAnswer,
  onVerifyAnswer
}) => {
  const defaultComp = initialComponentFilter === 'ALL' && !currentUser.isSuperAdmin ? (() => {
    switch(currentUser.processType) {
      case 'perencanaan': return 'KOMPONEN_1';
      case 'penganggaran': return 'KOMPONEN_2';
      case 'pelaksanaan': return 'KOMPONEN_3';
      case 'pemantauan': return 'KOMPONEN_4';
      case 'evaluasi': return 'KOMPONEN_5';
      case 'pengawasan': return 'KOMPONEN_6';
      case 'pelaporan': return 'KOMPONEN_7';
      default: return 'ALL';
    }
  })() : initialComponentFilter;

  const [selectedComponent, setSelectedComponent] = useState<string>(defaultComp);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [needsAuth, setNeedsAuth] = useState<boolean>(true);
  const [isLoggingIn, setIsLoggingIn] = useState<boolean>(false);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [isSavingDraft, setIsSavingDraft] = useState<Record<string, boolean>>({});
  const [isSubmitting, setIsSubmitting] = useState<Record<string, boolean>>({});
  const [isVerifying, setIsVerifying] = useState<Record<string, string>>({});
  const [toastMessage, setToastMessage] = useState<{show: boolean; type: 'success' | 'error'; message: string}>({show: false, type: 'success', message: ''});

  useEffect(() => {
    const unsubscribe = initAuth(
      () => setNeedsAuth(false),
      () => setNeedsAuth(true)
    );
    return () => unsubscribe();
  }, []);

  const handleGoogleLogin = async () => {
    setIsLoggingIn(true);
    try {
      const result = await googleSignIn();
      if (result) {
        setNeedsAuth(false);
      }
    } catch (err) {
      console.error('Google Sign In failed:', err);
    } finally {
      setIsLoggingIn(false);
    }
  };

  // Ref and handler for horizontal scrolling of component tabs
  const compTabsRef = useRef<HTMLDivElement>(null);
  const scrollCompTabs = (direction: 'left' | 'right') => {
    if (compTabsRef.current) {
      const amount = direction === 'left' ? -280 : 280;
      compTabsRef.current.scrollBy({ left: amount, behavior: 'smooth' });
    }
  };
  
  // Expanded question explanations state
  const [expandedExplanations, setExpandedExplanations] = useState<Record<string, boolean>>({});

  // Expanded questions state (collapsed by default)
  const [expandedQuestions, setExpandedQuestions] = useState<Record<string, boolean>>({});

  // Active edit state per questionId
  const [editingAnswers, setEditingAnswers] = useState<Record<string, Partial<QuestionAnswer>>>({});

  // Admin note editing state per questionId
  const [adminNotes, setAdminNotes] = useState<Record<string, string>>({});

  // Validation warning modal state
  const [validationModal, setValidationModal] = useState<{
    isOpen: boolean;
    questionTitle: string;
    missingFields: string[];
  }>({
    isOpen: false,
    questionTitle: '',
    missingFields: []
  });

  // Confirm delete modal state
  const [confirmDeleteModal, setConfirmDeleteModal] = useState<{
    isOpen: boolean;
    fileToRemove: ProofFile | null;
    qId: string;
    proofFieldId: string;
  }>({
    isOpen: false,
    fileToRemove: null,
    qId: '',
    proofFieldId: ''
  });

  const toggleExplanation = (id: string) => {
    setExpandedExplanations(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleQuestion = (id: string) => {
    setExpandedQuestions(prev => ({ ...prev, [id]: !prev[id] }));
  };

  // Components list for tabs
  const componentsList = [
    { code: 'ALL', name: 'Semua Komponen' },
    { code: 'KOMPONEN_1', name: 'Komponen 1: Perencanaan' },
    { code: 'KOMPONEN_2', name: 'Komponen 2: Penganggaran' },
    { code: 'KOMPONEN_3', name: 'Komponen 3: Pelaksanaan' },
    { code: 'KOMPONEN_4', name: 'Komponen 4: Pemantauan' },
    { code: 'KOMPONEN_5', name: 'Komponen 5: Evaluasi' },
    { code: 'KOMPONEN_6', name: 'Komponen 6: Pengawasan' },
    { code: 'KOMPONEN_7', name: 'Komponen 7: Pelaporan' },
    { code: 'KOMPONEN_INOVASI', name: 'Komponen 8: Inovasi PUG' }
  ];

  // Helper to get answer for a question
  const getAnswerForQuestion = (qId: string): QuestionAnswer => {
    const existing = answers.find(a => a.questionId === qId && a.year === selectedYear);
    if (existing) return existing;

    return {
      questionId: qId,
      skpdId: currentUser.id,
      year: selectedYear,
      booleanAnswer: undefined,
      numericAnswer: '',
      narrationAnswer: '',
      files: [],
      status: 'belum_diisi',
      updatedAt: new Date().toISOString(),
      updatedBy: currentUser.name
    };
  };

  // Handle local state edit changes
  const handleInputChange = (qId: string, field: keyof QuestionAnswer, value: any) => {
    const currentAns = editingAnswers[qId] || getAnswerForQuestion(qId);
    setEditingAnswers(prev => ({
      ...prev,
      [qId]: {
        ...currentAns,
        [field]: value,
        updatedAt: new Date().toISOString(),
        updatedBy: currentUser.name
      }
    }));
  };

  // Mock File Upload Handler for proof fields
  const handleFileUpload = async (qId: string, proofFieldId: string, fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const file = fileList[0];

    try {
      setIsUploading(true);
      const driveFileId = await uploadFileToDrive(file);

      const newProofFile: ProofFile = {
        id: driveFileId,
        proofFieldId: proofFieldId,
        name: file.name,
        size: file.size,
        type: file.type || 'application/octet-stream',
        uploadedAt: new Date().toLocaleString('id-ID'),
        uploadedBy: currentUser.name
      };

      const currentAns = editingAnswers[qId] || getAnswerForQuestion(qId);
      const existingFiles = currentAns.files || [];
      
      const updatedFiles = [
        ...existingFiles.filter(f => f.proofFieldId !== proofFieldId),
        newProofFile
      ];

      setEditingAnswers(prev => ({
        ...prev,
        [qId]: {
          ...currentAns,
          files: updatedFiles,
          updatedAt: new Date().toISOString(),
          updatedBy: currentUser.name
        }
      }));

      setToastMessage({ show: true, type: 'success', message: 'File bukti dukung berhasil diunggah!' });
      setTimeout(() => setToastMessage({ show: false, type: 'success', message: '' }), 3000);
    } catch (err) {
      console.error('File upload failed:', err);
      setToastMessage({ show: true, type: 'error', message: 'Gagal mengunggah file. Silakan coba lagi.' });
      setTimeout(() => setToastMessage({ show: false, type: 'error', message: '' }), 3000);
    } finally {
      setIsUploading(false);
    }
  };

  // Remove uploaded file
  const handleRemoveFileClick = (qId: string, proofFieldId: string) => {
    const currentAns = editingAnswers[qId] || getAnswerForQuestion(qId);
    const existingFiles = currentAns.files || [];
    const fileToRemove = existingFiles.find(f => f.proofFieldId === proofFieldId);
    
    if (fileToRemove) {
      setConfirmDeleteModal({
        isOpen: true,
        fileToRemove,
        qId,
        proofFieldId
      });
    }
  };

  const confirmRemoveFile = async () => {
    const { qId, proofFieldId, fileToRemove } = confirmDeleteModal;
    if (!fileToRemove) return;

    try {
      setIsUploading(true);
      await deleteFileFromDrive(fileToRemove.id);
      
      const currentAns = editingAnswers[qId] || getAnswerForQuestion(qId);
      const existingFiles = currentAns.files || [];
      const updatedFiles = existingFiles.filter(f => f.proofFieldId !== proofFieldId);

      setEditingAnswers(prev => ({
        ...prev,
        [qId]: {
          ...currentAns,
          files: updatedFiles,
          updatedAt: new Date().toISOString(),
          updatedBy: currentUser.name
        }
      }));
      setConfirmDeleteModal({ isOpen: false, fileToRemove: null, qId: '', proofFieldId: '' });
    } catch (err) {
      console.error('Failed to delete file from Drive:', err);
      alert('Gagal menghapus file dari Google Drive. Pastikan Anda sudah login.');
    } finally {
      setIsUploading(false);
    }
  };


  const clearEditingState = (qId: string) => {
    setEditingAnswers(prev => {
      const copy = { ...prev };
      delete copy[qId];
      return copy;
    });
  };

  const handleVerifyClick = async (qId: string, status: SubmissionStatus, storedAnsNote?: string) => {
    setIsVerifying(prev => ({ ...prev, [qId]: status }));
    const note = adminNotes[qId] ?? storedAnsNote;
    
    // Simulate short network delay for better UX
    await new Promise(resolve => setTimeout(resolve, 800));
    
    onVerifyAnswer(qId, status, note);
    clearEditingState(qId);
    setIsVerifying(prev => ({ ...prev, [qId]: '' }));
    
    setToastMessage({ show: true, type: 'success', message: status === 'disetujui' ? 'Dokumen berhasil disetujui!' : 'Permintaan revisi berhasil dikirim!' });
    setTimeout(() => setToastMessage({ show: false, type: 'success', message: '' }), 3000);
  };
  // Save Draft
  const handleSaveDraft = async (q: Question) => {
    setIsSavingDraft(prev => ({ ...prev, [q.id]: true }));
    const ansToSave = (editingAnswers[q.id] || getAnswerForQuestion(q.id)) as QuestionAnswer;
    
    // Simulate short network delay for better UX
    await new Promise(resolve => setTimeout(resolve, 800));
    
    onSaveAnswer({
      ...ansToSave,
      status: ansToSave.status === 'disetujui' ? 'disetujui' : (ansToSave.status === 'perlu_revisi' ? 'perlu_revisi' : 'draft'),
      updatedAt: new Date().toISOString(),
      updatedBy: currentUser.name
    });
    clearEditingState(q.id);
    setIsSavingDraft(prev => ({ ...prev, [q.id]: false }));
    
    setToastMessage({ show: true, type: 'success', message: 'Draf jawaban berhasil disimpan!' });
    setTimeout(() => setToastMessage({ show: false, type: 'success', message: '' }), 3000);
  };

  // Submit Answer with Strict Proof Fields Validation
  const handleSubmitAnswer = async (q: Question) => {
    setIsSubmitting(prev => ({ ...prev, [q.id]: true }));
    const ansToSave = (editingAnswers[q.id] || getAnswerForQuestion(q.id)) as QuestionAnswer;
    const currentFiles = ansToSave.files || [];

    // Check mandatory required proof fields
    const isTidak = q.answerType === 'ya_tidak' && ansToSave.booleanAnswer === 'tidak';

    const missingFields: string[] = [];
    if (!isTidak) {
      q.proofFields.forEach(field => {
      if (field.isRequired) {
        const hasFile = currentFiles.some(f => f.proofFieldId === field.id);
        if (!hasFile) {
          missingFields.push(field.label);
        }
      }
    });
    }

    if (missingFields.length > 0) {
      // Trigger strict validation modal!
      setIsSubmitting(prev => ({ ...prev, [q.id]: false }));
      setValidationModal({
        isOpen: true,
        questionTitle: `${q.code} - ${q.title}`,
        missingFields
      });
      return;
    }

    // Simulate short network delay for better UX
    await new Promise(resolve => setTimeout(resolve, 800));

    // Pass validation, save as 'terkirim'
    onSaveAnswer({
      ...ansToSave,
      status: 'terkirim',
      updatedAt: new Date().toISOString(),
      updatedBy: currentUser.name
    });
    clearEditingState(q.id);
    setIsSubmitting(prev => ({ ...prev, [q.id]: false }));
    
    setToastMessage({ show: true, type: 'success', message: 'Bukti dukung berhasil dikirim!' });
    setTimeout(() => setToastMessage({ show: false, type: 'success', message: '' }), 3000);
  };

  // Filter questions
  const filteredQuestions = questions.filter(q => {
    // Process restriction filter (like Alat Analisis)
    if (!currentUser.isSuperAdmin) {
      const qProcess = q.defaultAssignedProcess || 'semua';
      if (qProcess !== 'semua' && qProcess !== currentUser.processType) {
        return false;
      }
    }

    // Component filter
    if (selectedComponent !== 'ALL' && q.componentCode !== selectedComponent) return false;

    // Search query filter
    if (searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase();
      const matchTitle = q.title.toLowerCase().includes(query);
      const matchCode = q.code.toLowerCase().includes(query);
      const matchComp = q.componentName.toLowerCase().includes(query);
      if (!matchTitle && !matchCode && !matchComp) return false;
    }

    // Status filter
    if (statusFilter !== 'ALL') {
      const ans = getAnswerForQuestion(q.id);
      if (statusFilter === 'BELUM_DIISI' && ans.status !== 'belum_diisi') return false;
      if (statusFilter === 'DRAFT' && ans.status !== 'draft') return false;
      if (statusFilter === 'TERKIRIM' && ans.status !== 'terkirim') return false;
      if (statusFilter === 'PERLU_REVISI' && ans.status !== 'perlu_revisi') return false;
      if (statusFilter === 'DISETUJUI' && ans.status !== 'disetujui') return false;
    }

    return true;
  });

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage.show && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-50 animate-in fade-in slide-in-from-top-5 duration-300">
          <div className={`px-4 py-3 rounded-xl shadow-lg border flex items-center space-x-2 ${
            toastMessage.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-800'
          }`}>
            {toastMessage.type === 'success' ? <CheckCircle2 className="w-5 h-5 text-emerald-500" /> : <AlertCircle className="w-5 h-5 text-red-500" />}
            <span className="text-sm font-semibold">{toastMessage.message}</span>
          </div>
        </div>
      )}
      {needsAuth && (
        <div className="bg-sky-50 border border-sky-200 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <Upload className="w-8 h-8 text-sky-600 p-1.5 bg-sky-100 rounded-lg" />
            <div>
              <h3 className="text-sm font-bold text-slate-800">Hubungkan Google Drive</h3>
              <p className="text-xs text-slate-600">Anda perlu login ke Google untuk dapat mengunggah file bukti dukung ke folder SI-PUG secara otomatis.</p>
            </div>

          </div>

          <button
            onClick={handleGoogleLogin}
            disabled={isLoggingIn}
            className="shrink-0 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold py-2 px-4 rounded-xl text-xs flex items-center space-x-2 transition-all shadow-sm disabled:opacity-50"
          >
            <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="w-4 h-4">
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
              <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
              <path fill="none" d="M0 0h48v48H0z"></path>
            </svg>
            <span>{isLoggingIn ? 'Memproses...' : 'Sign in with Google'}</span>
          </button>
        </div>

      )}

      {/* Header Title Banner with SKPD Process Access Toggle */}
      <div className="bg-gradient-to-r from-sky-950 via-sky-900 to-indigo-950 text-white p-6 rounded-3xl border border-sky-800 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <div className="inline-flex items-center space-x-2 bg-sky-900/80 border border-sky-400/40 text-sky-200 text-xs px-3 py-1 rounded-full font-semibold">
            <FileText className="w-3.5 h-3.5 text-sky-300" />
            <span>Form Bukti Dukung & Evaluasi Mandiri ({selectedYear})</span>
          </div>

          <h1 className="text-xl font-extrabold tracking-tight">
            Indikator & Bukti Dukung PUG Kab. Tanah Bumbu
          </h1>
          <p className="text-xs text-sky-100/90 leading-relaxed">
            Silakan lengkapi narasi/jawaban dan unggah file bukti dukung resmi untuk setiap indikator PUG.
          </p>
        </div>


        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
          {!currentUser.isSuperAdmin ? (
            <div className="bg-sky-900/70 p-3.5 rounded-2xl border border-sky-700 space-y-1.5 text-xs">
              <p className="text-sky-200 font-medium">Akses Utama SKPD Anda:</p>
              <p className="font-bold text-sky-300 capitalize flex items-center space-x-1.5 text-lg">
                <CheckCircle2 className="w-5 h-5 text-sky-300" />
                <span>Proses {currentUser.processType}</span>
              </p>
            </div>

          ) : (
            <div className="bg-amber-950/60 p-3.5 rounded-2xl border border-amber-800/60 text-xs space-y-1 text-amber-200">
              <p className="font-bold flex items-center space-x-1 text-amber-300">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>Akses Super Admin</span>
              </p>
              <p className="text-[11px] text-amber-200/80">Akses penuh seluruh indikator komponen SKPD.</p>
            </div>

          )}

          {/* Search Bar */}
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-sky-300 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Cari indikator..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-sky-900/60 border border-sky-700 text-white rounded-xl pl-9 pr-4 py-2 text-xs focus:bg-sky-900 focus:outline-none focus:border-sky-400 transition-all placeholder:text-sky-300/70"
            />
          </div>

        </div>

      </div>


      {/* Component Tabs Scrollbar with Left/Right Navigation Buttons */}
      {currentUser.isSuperAdmin && (
        <div className="flex items-center space-x-1.5 bg-sky-50 p-1.5 rounded-2xl border border-sky-200 shadow-sm">
        <button
          type="button"
          onClick={() => scrollCompTabs('left')}
          className="p-2.5 rounded-xl bg-white text-slate-700 hover:bg-sky-600 hover:text-white shadow-sm border border-sky-200 transition-all shrink-0 flex items-center justify-center font-bold"
          title="Geser Pilihan Komponen ke Kiri"
          aria-label="Geser Pilihan Komponen ke Kiri"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div 
          ref={compTabsRef}
          className="flex items-center space-x-2 overflow-x-auto py-0.5 scroll-smooth text-xs flex-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
        >
          {componentsList.map(comp => (
            <button
              key={comp.code}
              onClick={() => setSelectedComponent(comp.code)}
              className={`px-4 py-2.5 rounded-xl font-bold shrink-0 transition-all border ${
                selectedComponent === comp.code
                  ? 'bg-sky-600 text-white border-sky-500 shadow-md ring-2 ring-sky-500/30'
                  : 'bg-white text-slate-700 border-sky-100 hover:border-sky-300 hover:bg-sky-100/60'
              }`}
            >
              {comp.name}
            </button>
          ))}
        </div>


        <button
          type="button"
          onClick={() => scrollCompTabs('right')}
          className="p-2.5 rounded-xl bg-white text-slate-700 hover:bg-sky-600 hover:text-white shadow-sm border border-sky-200 transition-all shrink-0 flex items-center justify-center font-bold"
          title="Geser Pilihan Komponen ke Kanan"
          aria-label="Geser Pilihan Komponen ke Kanan"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
        </div>
      )}


      {/* Status Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-100 p-3 rounded-xl text-xs border border-slate-200">
        <div className="flex items-center space-x-1.5 overflow-x-auto">
          <span className="text-slate-500 font-medium mr-2">Filter Status:</span>
          {[
            { id: 'ALL', label: 'Semua Status' },
            { id: 'BELUM_DIISI', label: 'Belum Diisi' },
            { id: 'DRAFT', label: 'Draft' },
            { id: 'TERKIRIM', label: 'Terkirim' },
            { id: 'PERLU_REVISI', label: 'Perlu Revisi' },
            { id: 'DISETUJUI', label: 'Disetujui' }
          ].map(st => (
            <button
              key={st.id}
              onClick={() => { setStatusFilter(st.id); setExpandedQuestions({}); }}
              className={`px-3 py-1 rounded-lg transition-all text-xs font-medium ${
                statusFilter === st.id
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-200'
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>


        <div className="text-slate-500 font-medium text-[11px]">
          Menampilkan <strong>{filteredQuestions.length}</strong> dari {questions.length} pertanyaan
        </div>

      </div>


      {/* Questions List */}
      <div className="space-y-6">
        {filteredQuestions.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
            <FileX className="w-10 h-10 text-slate-300 mx-auto" />
            <h3 className="text-base font-bold text-slate-800">Tidak Ada Indikator Ditemukan</h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Tidak ada pertanyaan yang sesuai dengan filter komponen atau kata kunci pencarian Anda.
            </p>
          </div>

        ) : (
          filteredQuestions.map((q, idx) => {
            const storedAns = getAnswerForQuestion(q.id);
            const draftState = editingAnswers[q.id] || storedAns;
            const currentFiles = draftState.files || [];
            
            const isExExpanded = expandedExplanations[q.id] ?? true;

            const isTidak = q.answerType === 'ya_tidak' && draftState.booleanAnswer === 'tidak';
            // Check if all required proof files are present
            const isLocked = storedAns.status === 'terkirim' || storedAns.status === 'disetujui';
            const isMissingRequiredFiles = !isTidak && q.proofFields.some(pf => 
              pf.isRequired && !currentFiles.some(f => f.proofFieldId === pf.id)
            );

            return (
              <div 
                key={q.id}
                className={`bg-white rounded-2xl border shadow-sm transition-all overflow-hidden ${
                  storedAns.status === 'disetujui'
                    ? 'border-emerald-300 ring-1 ring-emerald-200'
                    : storedAns.status === 'perlu_revisi'
                      ? 'border-amber-300 ring-1 ring-amber-200'
                      : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                {/* Question Header */}
                <div 
                  onClick={() => toggleQuestion(q.id)}
                  className="bg-slate-50/90 border-b border-slate-200 p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-3 cursor-pointer hover:bg-slate-100 transition-colors"
                >
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className="bg-slate-900 text-emerald-300 font-mono text-xs font-bold px-2.5 py-0.5 rounded-md border border-slate-800">
                        {q.code}
                      </span>
                      <span className="text-xs font-semibold text-slate-500">{q.componentName}</span>
                    </div>

                    <h3 className="text-sm sm:text-base font-bold text-slate-900 leading-snug pr-8">
                      {q.title}
                    </h3>
                  </div>


                  {/* Submission Status Badge & Toggle */}
                  <div className="shrink-0 flex items-center space-x-3">
                    {storedAns.status === 'disetujui' && (
                      <span className="bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold px-3 py-1 rounded-full text-xs flex items-center space-x-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Disetujui Admin</span>
                      </span>
                    )}
                    {storedAns.status === 'terkirim' && (
                      <span className="bg-blue-100 text-blue-800 border border-blue-300 font-bold px-3 py-1 rounded-full text-xs flex items-center space-x-1.5">
                        <Clock className="w-3.5 h-3.5" />
                        <span>Terkirim (Menunggu Review)</span>
                      </span>
                    )}
                    {storedAns.status === 'perlu_revisi' && (
                      <span className="bg-amber-100 text-amber-800 border border-amber-300 font-bold px-3 py-1 rounded-full text-xs flex items-center space-x-1.5">
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>Perlu Revisi</span>
                      </span>
                    )}
                    {storedAns.status === 'draft' && (
                      <span className="bg-slate-200 text-slate-700 border border-slate-300 font-bold px-3 py-1 rounded-full text-xs flex items-center space-x-1.5">
                        <FileEdit className="w-3.5 h-3.5" />
                        <span>Tersimpan Draf</span>
                      </span>
                    )}
                    {storedAns.status === 'belum_diisi' && (
                      <span className="bg-slate-100 text-slate-500 border border-slate-200 font-medium px-3 py-1 rounded-full text-xs">
                        Belum Diisi
                      </span>
                    )}
                    
                    <div className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-400">
                      {expandedQuestions[q.id] ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </div>

                  </div>

                </div>


                {/* Question Body */}
                {expandedQuestions[q.id] && (
                <div className="p-5 sm:p-6 space-y-6">
                  
                  {/* Collapsible Explanation Box */}
                  <div className="rounded-xl bg-slate-50 border border-slate-200/80 overflow-hidden">
                    <button
                      onClick={() => toggleExplanation(q.id)}
                      className="w-full px-4 py-2.5 flex items-center justify-between text-left text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
                    >
                      <div className="flex items-center space-x-2">
                        <Info className="w-4 h-4 text-emerald-600" />
                        <span>Penjelasan, Definisi Operasional & Contoh Bukti Dukung</span>
                      </div>

                      {isExExpanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                    </button>
                    {isExExpanded && (
                      <div className="px-4 py-3 border-t border-slate-200 text-xs text-slate-600 leading-relaxed bg-white">
                        <p>{q.explanation}</p>
                      </div>

                    )}
                  </div>


                  {/* Admin Revision Notes (if status is perlu_revisi) */}
                  {storedAns.adminNote && (
                    <div className="p-4 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs space-y-1">
                      <div className="flex items-center space-x-1.5 font-bold">
                        <MessageSquare className="w-4 h-4 text-amber-600" />
                        <span>Catatan Revisi dari Admin PUG:</span>
                      </div>

                      <p className="text-amber-800 italic pl-5.5">&quot;{storedAns.adminNote}&quot;</p>
                    </div>

                  )}

                  {/* Dynamic Answer Fields */}
                  <div className="space-y-4">
                    <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                      1. Isian / Narasi Jawaban:
                    </h4>

                    {/* Ya/Tidak Type */}
                    {q.answerType === 'ya_tidak' && (
                      <div className="space-y-3">
                        <div className="flex items-center space-x-6">
                          <label className="inline-flex items-center space-x-2 cursor-pointer">
                            <input
                              type="radio"
                              disabled={isLocked}
                              name={`yt-${q.id}`}
                              value="ya"
                              checked={draftState.booleanAnswer === 'ya'}
                              onChange={() => handleInputChange(q.id, 'booleanAnswer', 'ya')}
                              className="w-4 h-4 text-emerald-600 focus:ring-emerald-500"
                            />
                            <span className="text-xs font-bold text-slate-800">Ya (Ada / Dilaksanakan)</span>
                          </label>
                          <label className="inline-flex items-center space-x-2 cursor-pointer">
                            <input
                              type="radio"
                              disabled={isLocked}
                              name={`yt-${q.id}`}
                              value="tidak"
                              checked={draftState.booleanAnswer === 'tidak'}
                              onChange={() => handleInputChange(q.id, 'booleanAnswer', 'tidak')}
                              className="w-4 h-4 text-emerald-600 focus:ring-emerald-500"
                            />
                            <span className="text-xs font-bold text-slate-800">Tidak (Belum Ada / Tidak)</span>
                          </label>
                        </div>


                        <div>
                          <label className="block text-[11px] font-medium text-slate-600 mb-1">
                            Penjelasan singkat / ringkasan implementasi:
                          </label>
                          <textarea
                            rows={2}
                            disabled={isLocked}
                            value={draftState.narrationAnswer || ''}
                            onChange={(e) => handleInputChange(q.id, 'narrationAnswer', e.target.value)}
                            placeholder="Jelaskan ringkas bentuk regulasi/kegiatan yang dilaksanakan..."
                            className="w-full text-xs p-3 border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500 bg-slate-50/50"
                          />
                        </div>

                      </div>

                    )}

                    {/* Angka Type */}
                    {q.answerType === 'angka' && (
                      <div className="space-y-3">
                        <div className="max-w-xs">
                          <label className="block text-[11px] font-medium text-slate-600 mb-1">
                            Nilai Angka / Persentase / Jumlah:
                          </label>
                          <input
                            type="text"
                            value={draftState.numericAnswer || ''}
                            onChange={(e) => handleInputChange(q.id, 'numericAnswer', e.target.value)}
                            placeholder="Masukkan angka/persentase (misal: 15 / 85%)"
                            className="w-full text-xs p-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500 font-mono font-bold text-slate-800"
                          />
                        </div>


                        <div>
                          <label className="block text-[11px] font-medium text-slate-600 mb-1">
                            Catatan / Penjelasan data numerik:
                          </label>
                          <textarea
                            rows={2}
                            disabled={isLocked}
                            value={draftState.narrationAnswer || ''}
                            onChange={(e) => handleInputChange(q.id, 'narrationAnswer', e.target.value)}
                            placeholder="Penjelasan sumber data / rumus perhitungan..."
                            className="w-full text-xs p-3 border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500 bg-slate-50/50"
                          />
                        </div>

                      </div>

                    )}

                    {/* Narasi Type */}
                    {q.answerType === 'narasi' && (
                      <div>
                        <label className="block text-[11px] font-medium text-slate-600 mb-1">
                          Uraian / Narasi Lengkap:
                        </label>
                        <textarea
                          rows={4}
                          value={draftState.narrationAnswer || ''}
                          onChange={(e) => handleInputChange(q.id, 'narrationAnswer', e.target.value)}
                          placeholder="Uraikan secara rinci pelaksanaan, dampak, dan output yang dicapai..."
                          className="w-full text-xs p-3 border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500 bg-slate-50/50"
                        />
                      </div>

                    )}

                  </div>


                  {/* Multi-Field Proof Files Upload Section */}
                  {!isTidak && (
                  <div className="space-y-3 pt-2 border-t border-slate-100">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                        2. Unggah Bukti Dukung Wajib (Dipecah per Jenis File):
                      </h4>
                      {isMissingRequiredFiles && (
                        <span className="text-[10px] bg-rose-50 text-rose-700 font-semibold px-2 py-0.5 rounded border border-rose-200">
                          Ada file wajib belum diunggah
                        </span>
                      )}
                    </div>


                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {q.proofFields.map((field) => {
                        const existingFile = currentFiles.find(f => f.proofFieldId === field.id);

                        return (
                          <div 
                            key={field.id}
                            className={`p-3.5 rounded-xl border transition-all ${
                              existingFile 
                                ? 'bg-emerald-50/40 border-emerald-200' 
                                : field.isRequired 
                                  ? 'bg-amber-50/30 border-amber-200' 
                                  : 'bg-slate-50 border-slate-200'
                            }`}
                          >
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-xs font-bold text-slate-800 flex items-center space-x-1">
                                <span>{field.label}</span>
                                {field.isRequired && <span className="text-rose-500 font-bold">*</span>}
                              </span>
                              <span className="text-[10px] text-slate-400 uppercase font-mono">
                                ({field.allowedTypes.join(', ')})
                              </span>
                            </div>


                            {existingFile ? (
                              <div className="bg-white p-2.5 rounded-lg border border-emerald-300 flex items-center justify-between">
                                <div className="flex items-center space-x-2 overflow-hidden">
                                  <FileCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                                  <div className="truncate">
                                    <p className="text-xs font-bold text-slate-800 truncate">{existingFile.name}</p>
                                    <p className="text-[10px] text-slate-400">
                                      {(existingFile.size / 1024).toFixed(1)} KB • Diunggah {existingFile.uploadedAt}
                                    </p>
                                  </div>

                                </div>

                                <div className="flex items-center space-x-1 shrink-0">
                                  {existingFile.id.startsWith('drive_sim_') || existingFile.id.startsWith('local_') ? (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setToastMessage({ show: true, type: 'success', message: `File "${existingFile.name}" tersimpan secara aman di SI-PUG.` });
                                        setTimeout(() => setToastMessage({ show: false, type: 'success', message: '' }), 3000);
                                      }}
                                      className="p-1 text-slate-500 hover:text-emerald-600 transition-colors"
                                      title="Preview File (Tersimpan)"
                                    >
                                      <Eye className="w-3.5 h-3.5" />
                                    </button>
                                  ) : (
                                    <a
                                      href={`https://drive.google.com/file/d/${existingFile.id}/view`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="p-1 text-slate-500 hover:text-emerald-600 transition-colors"
                                      title="Preview / Unduh di Google Drive"
                                    >
                                      <Eye className="w-3.5 h-3.5" />
                                    </a>
                                  )}
                                  {!isLocked && (
                                    <button
                                      onClick={() => handleRemoveFileClick(q.id, field.id)}
                                      className="p-1 text-slate-400 hover:text-rose-600 transition-colors"
                                      title="Hapus File"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                </div>

                              </div>

                            ) : (
                              <label className={`flex items-center justify-center space-x-2 p-3 bg-white border border-dashed border-slate-300 rounded-lg text-xs transition-all ${
                                needsAuth || isUploading || isLocked ? 'opacity-50 cursor-not-allowed text-slate-400' : 'cursor-pointer hover:border-emerald-500 text-slate-600 hover:text-emerald-700 group'
                              }`}>
                                <Upload className={`w-4 h-4 ${needsAuth || isUploading || isLocked ? 'text-slate-400' : 'text-slate-400 group-hover:text-emerald-600'}`} />
                                <span>{isLocked ? 'Terkunci' : isUploading ? 'Mengunggah...' : (needsAuth ? 'Login untuk Unggah' : 'Pilih / Unggah File')}</span>
                                <input
                                  type="file"
                                  className="hidden"
                                  disabled={needsAuth || isUploading || isLocked}
                                  onChange={(e) => handleFileUpload(q.id, field.id, e.target.files)}
                                />
                              </label>
                            )}
                          </div>

                        );
                      })}
                    </div>

                  </div>


                  )}
                  {/* Actions Footer for SKPD */}
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-slate-100">
                    <div className="text-[11px] text-slate-400">
                      Terakhir diperbarui: {storedAns.updatedAt ? new Date(storedAns.updatedAt).toLocaleString('id-ID') : 'Belum pernah'}
                    </div>


                    <div className="flex items-center space-x-2 w-full sm:w-auto justify-end">
                      {storedAns.status === 'terkirim' ? (
                        <div className="px-4 py-2 rounded-xl bg-sky-50 text-sky-700 text-xs font-bold border border-sky-200 flex items-center space-x-2">
                          <Clock className="w-4 h-4" />
                          <span>Menunggu Verifikasi Admin</span>
                        </div>
                      ) : storedAns.status === 'disetujui' ? (
                        <div className="px-4 py-2 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200 flex items-center space-x-2">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Jawaban Telah Disetujui</span>
                        </div>
                      ) : (
                        <>
                          <button
                            onClick={() => handleSaveDraft(q)}
                            disabled={isSavingDraft[q.id]}
                            className="flex-1 sm:flex-none flex items-center justify-center space-x-1.5 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-all border border-slate-200 disabled:opacity-70 disabled:cursor-not-allowed"
                          >
                            {isSavingDraft[q.id] ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                            <span>{isSavingDraft[q.id] ? 'Menyimpan...' : (storedAns.status === 'perlu_revisi' ? 'Simpan Draf Revisi' : 'Simpan Draf')}</span>
                          </button>

                          <button
                            onClick={() => handleSubmitAnswer(q)}
                            disabled={isSubmitting[q.id]}
                            className={`flex-1 sm:flex-none flex items-center justify-center space-x-1.5 px-5 py-2 rounded-xl text-xs font-bold text-white transition-all shadow-md disabled:opacity-70 disabled:cursor-not-allowed ${
                              isMissingRequiredFiles
                                ? 'bg-amber-600 hover:bg-amber-700 shadow-amber-600/20'
                                : 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/20'
                            }`}
                          >
                            {isSubmitting[q.id] ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                            <span>{isSubmitting[q.id] ? 'Mengirim...' : 'Kirim Bukti Dukung'}</span>
                          </button>
                        </>
                      )}
                    </div>

                  </div>


                  {/* Super Admin Review Verification Box */}
                  {currentUser.isSuperAdmin && (
                    <div className="mt-4 p-4 rounded-xl bg-slate-900 text-white space-y-3 border border-slate-800 shadow-lg">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <Sparkles className="w-4 h-4 text-amber-400" />
                          <span className="text-xs font-bold text-amber-300">Panel Verifikasi Admin PUG</span>
                        </div>

                        <span className="text-[10px] text-slate-400 font-mono">Role: Super Admin</span>
                      </div>


                      <div className="space-y-2">
                        <textarea
                          rows={2}
                          value={adminNotes[q.id] ?? (storedAns.adminNote || '')}
                          onChange={(e) => setAdminNotes(prev => ({ ...prev, [q.id]: e.target.value }))}
                          placeholder="Masukkan catatan evaluasi / alasan revisi untuk SKPD..."
                          className="w-full text-xs p-2.5 bg-slate-800 border border-slate-700 rounded-lg text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-500"
                        />

                                                <div className="flex flex-col sm:flex-row items-center justify-end gap-2 w-full sm:w-auto">
                          <button
                            onClick={() => handleVerifyClick(q.id, 'perlu_revisi', storedAns.adminNote)}
                            disabled={isVerifying[q.id] === 'perlu_revisi' || isVerifying[q.id] === 'disetujui'}
                            className="flex-1 sm:flex-none flex items-center justify-center space-x-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-400 text-xs font-semibold transition-all border border-slate-700 disabled:opacity-70 disabled:cursor-not-allowed"
                          >
                            {isVerifying[q.id] === 'perlu_revisi' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                            <span>{isVerifying[q.id] === 'perlu_revisi' ? 'Memproses...' : 'Minta Revisi SKPD'}</span>
                          </button>
                          <button
                            onClick={() => handleVerifyClick(q.id, 'disetujui', storedAns.adminNote)}
                            disabled={isVerifying[q.id] === 'perlu_revisi' || isVerifying[q.id] === 'disetujui'}
                            className="flex-1 sm:flex-none flex items-center justify-center space-x-1.5 px-5 py-2 rounded-xl text-xs font-bold text-white transition-all shadow-md bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/20 disabled:opacity-70 disabled:cursor-not-allowed"
                          >
                            {isVerifying[q.id] === 'disetujui' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                            <span>{isVerifying[q.id] === 'disetujui' ? 'Memproses...' : 'Setujui Dokumen'}</span>
                          </button>
                        </div>

                      </div>

                    </div>

                  )}

                </div>

                )}
              </div>

            );
          })
        )}
      </div>


      {/* Validation Warning Modal */}
      {validationModal.isOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-rose-200 animate-in fade-in zoom-in duration-200">
            <div className="flex items-start space-x-3 text-rose-600">
              <AlertTriangle className="w-6 h-6 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-base font-bold text-slate-900">Pengiriman Ditolak Sistem!</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Seluruh field bukti dukung wajib harus diunggah sebelum status dapat diubah menjadi <strong>&quot;Terkirim&quot;</strong>.
                </p>
              </div>

            </div>


            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl space-y-2">
              <p className="text-xs font-bold text-rose-900">
                Dokumen Kurang pada ({validationModal.questionTitle}):
              </p>
              <ul className="list-disc pl-5 text-xs text-rose-800 space-y-1">
                {validationModal.missingFields.map((field, i) => (
                  <li key={i} className="font-semibold">{field}</li>
                ))}
              </ul>
            </div>


            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setValidationModal({ isOpen: false, questionTitle: '', missingFields: [] })}
                className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-all"
              >
                Mengerti & Lengkapi File
              </button>
            </div>

          </div>

        </div>

      )}


      {/* Confirm Delete Modal */}
      {confirmDeleteModal.isOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 space-y-4 shadow-2xl border border-rose-200 animate-in fade-in zoom-in duration-200">
            <div className="flex flex-col items-center text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-rose-100 flex items-center justify-center text-rose-600">
                <Trash2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Hapus File?</h3>
                <p className="text-xs text-slate-500 mt-2">
                  Apakah Anda yakin ingin menghapus file <strong className="text-slate-800 break-all">{confirmDeleteModal.fileToRemove?.name}</strong> secara permanen dari Google Drive?
                </p>
                <p className="text-xs text-rose-600 font-semibold mt-1">Tindakan ini tidak dapat dibatalkan.</p>
              </div>
            </div>
            
            <div className="pt-4 flex items-center justify-center space-x-3 w-full">
              <button
                onClick={() => setConfirmDeleteModal({ isOpen: false, fileToRemove: null, qId: '', proofFieldId: '' })}
                disabled={isUploading}
                className="flex-1 px-4 py-2.5 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-bold transition-all disabled:opacity-50"
              >
                Batal
              </button>
              <button
                onClick={confirmRemoveFile}
                disabled={isUploading}
                className="flex-1 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-all shadow-md shadow-rose-600/20 disabled:opacity-50 flex items-center justify-center space-x-2"
              >
                {isUploading ? (
                  <>
                    <Clock className="w-4 h-4 animate-spin" />
                    <span>Menghapus...</span>
                  </>
                ) : (
                  <span>Ya, Hapus</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>

  );
};
