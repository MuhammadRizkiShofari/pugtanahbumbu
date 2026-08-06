import re

with open('src/components/QuestionnaireList.tsx', 'r') as f:
    content = f.read()

# Replace the Trash2 button block
old_trash_button = """                                  <button
                                    onClick={() => handleRemoveFileClick(q.id, field.id)}
                                    className="p-1 text-slate-400 hover:text-rose-600 transition-colors"
                                    title="Hapus File"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>"""
new_trash_button = """                                  {!isLocked && (
                                    <button
                                      onClick={() => handleRemoveFileClick(q.id, field.id)}
                                      className="p-1 text-slate-400 hover:text-rose-600 transition-colors"
                                      title="Hapus File"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  )}"""
content = content.replace(old_trash_button, new_trash_button)

# Replace the file input block label class
old_label = """needsAuth || isUploading ? 'opacity-50 cursor-not-allowed text-slate-400' : 'cursor-pointer hover:border-emerald-500 text-slate-600 hover:text-emerald-700 group'"""
new_label = """needsAuth || isUploading || isLocked ? 'opacity-50 cursor-not-allowed text-slate-400' : 'cursor-pointer hover:border-emerald-500 text-slate-600 hover:text-emerald-700 group'"""
content = content.replace(old_label, new_label)

# Replace the file input block upload icon class
old_upload_icon = """needsAuth || isUploading ? 'text-slate-400' : 'text-slate-400 group-hover:text-emerald-600'"""
new_upload_icon = """needsAuth || isUploading || isLocked ? 'text-slate-400' : 'text-slate-400 group-hover:text-emerald-600'"""
content = content.replace(old_upload_icon, new_upload_icon)

# Also conditionally show the entire 2. Unggah Bukti Dukung block?
# If the user selects "Tidak", should we hide the proof upload block?
# "sama halnya dengan isian/narasi tidak, isian/narasi ya juga perlu permbatasan pada unggah bukti dukung"
# That means if "Tidak", it's restricted (doesn't need upload). 
# If "Ya", it needs upload but should be restricted if locked.
# Let's hide the upload section if `isTidak` is true.

with open('src/components/QuestionnaireList.tsx', 'w') as f:
    f.write(content)
