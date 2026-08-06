import re

with open('src/components/QuestionnaireList.tsx', 'r') as f:
    content = f.read()

# 1. Update handleSaveDraft status logic
old_save_draft = """    onSaveAnswer({
      ...ansToSave,
      status: ansToSave.status === 'disetujui' ? 'disetujui' : 'draft',
      updatedAt: new Date().toISOString(),
      updatedBy: currentUser.name
    });"""

new_save_draft = """    onSaveAnswer({
      ...ansToSave,
      status: ansToSave.status === 'disetujui' ? 'disetujui' : (ansToSave.status === 'perlu_revisi' ? 'perlu_revisi' : 'draft'),
      updatedAt: new Date().toISOString(),
      updatedBy: currentUser.name
    });"""

content = content.replace(old_save_draft, new_save_draft)

# 2. Update Simpan Draf button text
old_button_text = "<span>{isSavingDraft[q.id] ? 'Menyimpan...' : 'Simpan Draf'}</span>"
new_button_text = "<span>{isSavingDraft[q.id] ? 'Menyimpan...' : (storedAns.status === 'perlu_revisi' ? 'Simpan Draf Revisi' : 'Simpan Draf')}</span>"
content = content.replace(old_button_text, new_button_text)

# 3. Update Admin Review Buttons
old_admin_buttons = """                        <div className="flex items-center justify-end space-x-2">
                          <button
                            onClick={() => handleVerifyClick(q.id, 'perlu_revisi', storedAns.adminNote)}
                            className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs transition-all"
                          >
                            Minta Revisi SKPD
                          </button>
                          <button
                            onClick={() => handleVerifyClick(q.id, 'disetujui', storedAns.adminNote)}
                            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-all"
                          >
                            Setujui
                          </button>
                        </div>"""

new_admin_buttons = """                        <div className="flex flex-col sm:flex-row items-center justify-end gap-2 w-full sm:w-auto">
                          <button
                            onClick={() => handleVerifyClick(q.id, 'perlu_revisi', storedAns.adminNote)}
                            className="flex-1 sm:flex-none flex items-center justify-center space-x-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-400 text-xs font-semibold transition-all border border-slate-700"
                          >
                            <span>Minta Revisi SKPD</span>
                          </button>
                          <button
                            onClick={() => handleVerifyClick(q.id, 'disetujui', storedAns.adminNote)}
                            className="flex-1 sm:flex-none flex items-center justify-center space-x-1.5 px-5 py-2 rounded-xl text-xs font-bold text-white transition-all shadow-md bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/20"
                          >
                            <span>Setujui</span>
                          </button>
                        </div>"""

# Ensure we get the correct admin buttons text (the old text above might not perfectly match).
# Using regex to replace the admin buttons part just in case:
pattern = r'<div className="flex items-center justify-end space-x-2">\s*<button\s*onClick={\(\) => handleVerifyClick\(q\.id, \'perlu_revisi\', storedAns\.adminNote\)}\s*className="[^"]*"\s*>\s*Minta Revisi SKPD\s*<\/button>\s*<button\s*onClick={\(\) => handleVerifyClick\(q\.id, \'disetujui\', storedAns\.adminNote\)}\s*className="[^"]*"\s*>\s*Setujui\s*<\/button>\s*<\/div>'
content = re.sub(pattern, new_admin_buttons, content)

with open('src/components/QuestionnaireList.tsx', 'w') as f:
    f.write(content)
