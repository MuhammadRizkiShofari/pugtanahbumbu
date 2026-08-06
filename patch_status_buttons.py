import re

with open('src/components/QuestionnaireList.tsx', 'r') as f:
    content = f.read()

# Replace the buttons
old_buttons = """                    <div className="flex items-center space-x-2 w-full sm:w-auto justify-end">
                      <button
                        onClick={() => handleSaveDraft(q)}
                        disabled={isSavingDraft[q.id]}
                        className="flex-1 sm:flex-none flex items-center justify-center space-x-1.5 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-all border border-slate-200 disabled:opacity-70 disabled:cursor-not-allowed"
                      >
                        {isSavingDraft[q.id] ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                        <span>{isSavingDraft[q.id] ? 'Menyimpan...' : 'Simpan Draf'}</span>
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
                    </div>"""

new_buttons = """                    <div className="flex items-center space-x-2 w-full sm:w-auto justify-end">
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
                            <span>{isSavingDraft[q.id] ? 'Menyimpan...' : 'Simpan Draf'}</span>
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
                    </div>"""

content = content.replace(old_buttons, new_buttons)

# Fix filter onClick to collapse
old_filter = "onClick={() => setStatusFilter(st.id)}"
new_filter = "onClick={() => { setStatusFilter(st.id); setExpandedQuestions({}); }}"

content = content.replace(old_filter, new_filter)

with open('src/components/QuestionnaireList.tsx', 'w') as f:
    f.write(content)
