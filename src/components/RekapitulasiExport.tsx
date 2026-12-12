import React, { useState } from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { Question, QuestionAnswer, SKPDAccount } from '../types';
import { 
  FileCheck, 
  Download, 
  Printer, 
  Search, 
  CheckCircle2, 
  AlertCircle, 
  FileSpreadsheet, 
  ShieldCheck,
  Building2,
  ExternalLink,
  Archive
} from 'lucide-react';

interface RekapitulasiExportProps {
  currentUser: SKPDAccount;
  questions: Question[];
  answers: QuestionAnswer[];
  skpds: SKPDAccount[];
  selectedYear: number;
}

export const RekapitulasiExport: React.FC<RekapitulasiExportProps> = ({
  currentUser,
  questions,
  answers,
  skpds,
  selectedYear
}) => {
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [filterSkpdId, setFilterSkpdId] = useState<string>(
    currentUser.isSuperAdmin ? 'ALL' : currentUser.id
  );
  const [searchQuery, setSearchQuery] = useState<string>('');

  const currentAnswers = answers.filter(
    a => a.year === selectedYear && (filterSkpdId === 'ALL' ? true : a.skpdId === filterSkpdId)
  );

  const getAnswerForQuestion = (qId: string) => {
    const matches = currentAnswers.filter(a => a.questionId === qId);
    if (matches.length === 0) return undefined;
    // Prioritaskan yang sudah disetujui atau terkirim saat mode "Semua SKPD"
    return (
      matches.find(a => a.status === 'disetujui') ||
      matches.find(a => a.status === 'terkirim') ||
      matches[0]
    );
  };

  const getSkpdName = (skpdId: string) => {
    const found = skpds.find(s => s.id === skpdId);
    return found ? found.name : 'SKPD Pelapor';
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
      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border uppercase tracking-wider block w-fit mb-1 ${style}`}>
        {cName}
      </span>
    );
  };

  const filteredQuestions = questions.filter(q => {
    const ans = getAnswerForQuestion(q.id);
    
    if (filterStatus === 'APPROVED' && (!ans || ans.status !== 'disetujui')) return false;
    if (filterStatus === 'SUBMITTED' && (!ans || (ans.status !== 'terkirim' && ans.status !== 'disetujui'))) return false;

    if (searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase();
      return q.title.toLowerCase().includes(query) || q.code.toLowerCase().includes(query) || q.componentName.toLowerCase().includes(query);
    }

    return true;
  });

  const handleExportCSV = () => {
    let csv = 'Kode,Komponen,Judul Pertanyaan,Status,SKPD Pengisi,Catatan/Narasi,Jumlah File\n';
    filteredQuestions.forEach(q => {
      const ans = getAnswerForQuestion(q.id);
      const status = ans ? ans.status : 'belum_diisi';
      const skpd = ans ? getSkpdName(ans.skpdId) : '-';
      const narration = ans ? (ans.narrationAnswer || '').replace(/"/g, '""') : '';
      const fileCount = ans ? (ans.files || []).length : 0;

      csv += `"${q.code}","${q.componentName}","${q.title}","${status}","${skpd}","${narration}",${fileCount}\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Rekap_Evaluasi_Mandiri_APE_Tanah_Bumbu_${selectedYear}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    const doc = new jsPDF('landscape');
    
    doc.setFontSize(14);
    doc.text(`Rekapitulasi Data Bukti Dukung APE (${selectedYear}) - Kabupaten Tanah Bumbu`, 14, 15);
    doc.setFontSize(10);
    doc.text('Kompilasi seluruh jawaban dan berkas bukti dukung untuk pelaporan Anugerah Parahita Ekapraya.', 14, 22);

    const tableColumn = ["Kode", "Komponen", "Pertanyaan", "Status", "SKPD Pengisi", "Jawaban/Narasi", "Jml File"];
    const tableRows: any[] = [];

    filteredQuestions.forEach(q => {
      const ans = getAnswerForQuestion(q.id);
      const status = ans ? ans.status.replace('_', ' ').toUpperCase() : 'BELUM DIISI';
      const skpd = ans ? getSkpdName(ans.skpdId) : '-';
      
      let answerText = '-';
      if (ans) {
        const parts = [];
        if (ans.booleanAnswer) parts.push(`Jawaban: ${ans.booleanAnswer.toUpperCase()}`);
        if (ans.numericAnswer) parts.push(`Nilai: ${ans.numericAnswer}`);
        if (ans.narrationAnswer) parts.push(`Narasi: ${ans.narrationAnswer}`);
        answerText = parts.join('\n') || '-';
      }
      
      const fileCount = ans ? (ans.files || []).length.toString() : '0';

      const rowData = [
        q.code,
        q.componentName,
        q.title,
        status,
        skpd,
        answerText,
        fileCount
      ];
      tableRows.push(rowData);
    });

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 28,
      theme: 'grid',
      styles: { fontSize: 8, cellPadding: 2 },
      headStyles: { fillColor: [15, 23, 42], textColor: 255 },
      columnStyles: {
        0: { cellWidth: 15 },
        1: { cellWidth: 35 },
        2: { cellWidth: 70 },
        3: { cellWidth: 20 },
        4: { cellWidth: 30 },
        5: { cellWidth: 80 },
        6: { cellWidth: 15 }
      }
    });

    doc.save(`Rekap_Evaluasi_Mandiri_APE_Tanah_Bumbu_${selectedYear}.pdf`);
  };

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
      alert(`Berkas "${fileName}" belum tersedia di server.`);
    }
  };

  const handleDownloadAllZip = async () => {
    const zip = new JSZip();
    let hasFiles = false;

    for (const q of filteredQuestions) {
      const ans = getAnswerForQuestion(q.id);
      if (ans && ans.files && ans.files.length > 0) {
        const folderName = q.componentName.replace(/[^a-zA-Z0-9 -]/g, '').trim() || 'Lainnya';
        const folder = zip.folder(folderName);
        
        for (const f of ans.files) {
          if (!folder) continue;
          if (f.fileUrl) {
            try {
              const resp = await fetch(f.fileUrl, { credentials: 'include' });
              if (resp.ok) {
                const blob = await resp.blob();
                folder.file(`${q.code}_${f.name}`, blob);
                hasFiles = true;
              }
            } catch (err) {
              console.warn('Gagal mengunduh berkas untuk ZIP:', f.fileUrl, err);
            }
          } else if (f.dataUrl) {
            const base64Data = f.dataUrl.split(',')[1];
            if (base64Data) {
              folder.file(`${q.code}_${f.name}`, base64Data, { base64: true });
              hasFiles = true;
            }
          }
        }
      }
    }

    if (!hasFiles) {
      zip.file("informasi.txt", "Tidak ada file bukti dukung yang tersedia untuk diunduh.");
    }

    try {
      const content = await zip.generateAsync({ type: 'blob' });
      saveAs(content, `Bukti_Dukung_APE_${selectedYear}.zip`);
    } catch (error) {
      console.error('Error generating zip:', error);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center space-x-2">
            <FileCheck className="w-5 h-5 text-emerald-600" />
            <span>Rekapitulasi Data Bukti Dukung APE ({selectedYear})</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Kompilasi seluruh jawaban dan berkas bukti dukung {questions.length} pertanyaan untuk pelaporan Anugerah Parahita Ekapraya Kemen PPPA RI.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleDownloadAllZip}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl flex items-center space-x-1.5 transition-all shadow-md shadow-blue-600/20"
          >
            <Archive className="w-4 h-4" />
            <span>Unduh Semua Berkas (ZIP)</span>
          </button>

          <button
            onClick={handlePrint}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl flex items-center space-x-1.5 transition-all border border-slate-200"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak Rekap</span>
          </button>

          <button
            onClick={handleExportCSV}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl flex items-center space-x-1.5 transition-all shadow-md shadow-emerald-600/20"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Export Data Excel / CSV</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-100 p-3 rounded-xl text-xs border border-slate-200">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-slate-500 font-medium">Filter Tampilan:</span>
          <button
            onClick={() => setFilterStatus('ALL')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
              filterStatus === 'ALL' ? 'bg-slate-900 text-white' : 'bg-white text-slate-700 border border-slate-200'
            }`}
          >
            Semua Pertanyaan ({questions.length})
          </button>
          <button
            onClick={() => setFilterStatus('APPROVED')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
              filterStatus === 'APPROVED' ? 'bg-emerald-600 text-white' : 'bg-white text-slate-700 border border-slate-200'
            }`}
          >
            Hanya yang Disetujui Admin
          </button>
          {currentUser.isSuperAdmin && (
            <select
              value={filterSkpdId}
              onChange={(e) => setFilterSkpdId(e.target.value)}
              className="px-3 py-1.5 rounded-lg bg-white text-slate-700 border border-slate-200 font-semibold focus:outline-none focus:border-emerald-500"
            >
              <option value="ALL">Semua SKPD</option>
              {skpds.filter((s) => !s.isSuperAdmin).map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Cari dalam rekap..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-lg pl-8 pr-3 py-1.5 text-xs focus:outline-none focus:border-emerald-500"
          />
        </div>
      </div>

      {/* Rekap Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-900 text-white font-semibold">
                <th className="py-3 px-4">Kode</th>
                <th className="py-3 px-4">Komponen & Pertanyaan Indikator</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4">Isian / Narasi Ringkas</th>
                <th className="py-3 px-4">Berkas Bukti Dukung</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredQuestions.map((q) => {
                const ans = getAnswerForQuestion(q.id);
                const status = ans ? ans.status : 'belum_diisi';
                const files = ans ? (ans.files || []) : [];

                return (
                  <tr key={q.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-slate-900 align-top">{q.code}</td>
                    <td className="py-3 px-4 max-w-xs align-top">
                      {getComponentBadge(q.componentCode, q.componentName)}
                      <span className="font-bold text-slate-800">{q.title}</span>
                    </td>
                    <td className="py-3 px-4 text-center align-top">
                      {status === 'disetujui' && (
                        <span className="bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full text-[10px]">
                          Disetujui
                        </span>
                      )}
                      {status === 'terkirim' && (
                        <span className="bg-blue-100 text-blue-800 font-bold px-2 py-0.5 rounded-full text-[10px]">
                          Terkirim
                        </span>
                      )}
                      {status === 'perlu_revisi' && (
                        <span className="bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded-full text-[10px]">
                          Revisi
                        </span>
                      )}
                      {status === 'draft' && (
                        <span className="bg-slate-200 text-slate-700 px-2 py-0.5 rounded-full text-[10px]">
                          Draft
                        </span>
                      )}
                      {status === 'belum_diisi' && (
                        <span className="text-slate-400 italic text-[10px]">Belum Diisi</span>
                      )}
                    </td>
                    <td className="py-3 px-4 max-w-sm text-slate-600 align-top">
                      {ans ? (
                        <div className="space-y-1">
                          {ans.booleanAnswer && (
                            <span className="font-bold text-slate-800 block capitalize">
                              Jawaban: {ans.booleanAnswer}
                            </span>
                          )}
                          {ans.numericAnswer && (
                            <span className="font-bold text-slate-800 block">
                              Nilai: {ans.numericAnswer}
                            </span>
                          )}
                          <p className="line-clamp-2 text-[11px]">{ans.narrationAnswer || 'Tidak ada catatan narasi.'}</p>
                        </div>
                      ) : (
                        <span className="text-slate-400 italic text-[11px]">-</span>
                      )}
                    </td>
                    <td className="py-3 px-4 align-top">
                      {files.length > 0 ? (
                        <div className="space-y-1.5">
                          {files.map((f) => (
                            <button 
                              key={f.id}
                              onClick={() => handleDownloadFile(f.name, f.fileUrl, f.dataUrl)}
                              className="flex items-center space-x-1.5 text-[11px] text-emerald-700 hover:text-emerald-900 font-medium bg-emerald-50 hover:bg-emerald-100 p-1.5 rounded transition-colors w-full text-left border border-emerald-100 hover:border-emerald-200"
                              title={`Unduh ${f.name}`}
                            >
                              <FileCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                              <span className="truncate max-w-[130px] flex-1">{f.name}</span>
                              <Download className="w-3 h-3 text-emerald-500 shrink-0" />
                            </button>
                          ))}
                        </div>
                      ) : (
                        <span className="text-slate-400 italic text-[11px]">Belum ada file</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
