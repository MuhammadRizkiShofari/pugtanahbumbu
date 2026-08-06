import re

with open('src/components/QuestionnaireList.tsx', 'r') as f:
    content = f.read()

# 1. Add state
old_state = "const [isSubmitting, setIsSubmitting] = useState<Record<string, boolean>>({});"
new_state = "const [isSubmitting, setIsSubmitting] = useState<Record<string, boolean>>({});\n  const [isVerifying, setIsVerifying] = useState<Record<string, string>>({});"
content = content.replace(old_state, new_state)

# 2. Update handleVerifyClick
old_handle_verify = """  const handleVerifyClick = (qId: string, status: SubmissionStatus, storedAnsNote?: string) => {
    const note = adminNotes[qId] ?? storedAnsNote;
    onVerifyAnswer(qId, status, note);
    clearEditingState(qId);
  };"""

new_handle_verify = """  const handleVerifyClick = async (qId: string, status: SubmissionStatus, storedAnsNote?: string) => {
    setIsVerifying(prev => ({ ...prev, [qId]: status }));
    const note = adminNotes[qId] ?? storedAnsNote;
    
    // Simulate short network delay for better UX
    await new Promise(resolve => setTimeout(resolve, 800));
    
    onVerifyAnswer(qId, status, note);
    clearEditingState(qId);
    setIsVerifying(prev => ({ ...prev, [qId]: '' }));
    
    setToastMessage({ show: true, type: 'success', message: status === 'disetujui' ? 'Dokumen berhasil disetujui!' : 'Permintaan revisi berhasil dikirim!' });
    setTimeout(() => setToastMessage({ show: false, type: 'success', message: '' }), 3000);
  };"""
content = content.replace(old_handle_verify, new_handle_verify)

# 3. Update admin buttons
# The section currently looks like:
#                         <div className="flex items-center justify-end space-x-2">
#                           <button
#                             onClick={() => handleVerifyClick(q.id, 'perlu_revisi', storedAns.adminNote)}
#                             className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs transition-all"
#                           >
#                             Minta Revisi SKPD
#                           </button>
#                           <button
#                             onClick={() => handleVerifyClick(q.id, 'disetujui', storedAns.adminNote)}
#                             className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-all shadow-md shadow-emerald-600/30"
#                           >
#                             Setujui Dokumen
#                           </button>
#                         </div>

pattern_admin_buttons = r'<div className="flex items-center justify-end space-x-2">\s*<button\s*onClick={\(\) => handleVerifyClick\(q\.id, \'perlu_revisi\', storedAns\.adminNote\)}\s*className="[^"]*"\s*>\s*Minta Revisi SKPD\s*<\/button>\s*<button\s*onClick={\(\) => handleVerifyClick\(q\.id, \'disetujui\', storedAns\.adminNote\)}\s*className="[^"]*"\s*>\s*Setujui Dokumen\s*<\/button>\s*<\/div>'

new_admin_buttons = """                        <div className="flex flex-col sm:flex-row items-center justify-end gap-2 w-full sm:w-auto">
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
                        </div>"""

content = re.sub(pattern_admin_buttons, new_admin_buttons, content)

with open('src/components/QuestionnaireList.tsx', 'w') as f:
    f.write(content)
