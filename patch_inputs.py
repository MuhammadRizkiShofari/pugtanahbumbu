import re

with open('src/components/QuestionnaireList.tsx', 'r') as f:
    content = f.read()

# Introduce isLocked
content = content.replace(
    "const isMissingRequiredFiles = !isTidak && q.proofFields.some(pf =>",
    "const isLocked = storedAns.status === 'terkirim' || storedAns.status === 'disetujui';\n            const isMissingRequiredFiles = !isTidak && q.proofFields.some(pf =>"
)

# Apply to file upload
content = content.replace(
    "disabled={needsAuth || isUploading}",
    "disabled={needsAuth || isUploading || isLocked}"
)
content = content.replace(
    "<span>{isUploading ? 'Mengunggah...' : (needsAuth ? 'Login untuk Unggah' : 'Pilih / Unggah File')}</span>",
    "<span>{isLocked ? 'Terkunci' : isUploading ? 'Mengunggah...' : (needsAuth ? 'Login untuk Unggah' : 'Pilih / Unggah File')}</span>"
)
content = content.replace(
    "disabled={isUploading}\n                                  onChange={(e) => handleFileUpload(q.id, field.id, e.target.files)}",
    "disabled={isUploading || isLocked}\n                                  onChange={(e) => handleFileUpload(q.id, field.id, e.target.files)}"
)

# Apply to text area
content = content.replace(
    """<textarea
                            rows={2}
                            value={draftState.narrationAnswer || ''}
                            onChange={(e) => handleInputChange(q.id, 'narrationAnswer', e.target.value)}""",
    """<textarea
                            rows={2}
                            disabled={isLocked}
                            value={draftState.narrationAnswer || ''}
                            onChange={(e) => handleInputChange(q.id, 'narrationAnswer', e.target.value)}"""
)

# Apply to radio 1
content = content.replace(
    """<input
                              type="radio"
                              name={`yt-${q.id}`}
                              value="ya"
                              checked={draftState.booleanAnswer === 'ya'}
                              onChange={() => handleInputChange(q.id, 'booleanAnswer', 'ya')}""",
    """<input
                              type="radio"
                              disabled={isLocked}
                              name={`yt-${q.id}`}
                              value="ya"
                              checked={draftState.booleanAnswer === 'ya'}
                              onChange={() => handleInputChange(q.id, 'booleanAnswer', 'ya')}"""
)

# Apply to radio 2
content = content.replace(
    """<input
                              type="radio"
                              name={`yt-${q.id}`}
                              value="tidak"
                              checked={draftState.booleanAnswer === 'tidak'}
                              onChange={() => handleInputChange(q.id, 'booleanAnswer', 'tidak')}""",
    """<input
                              type="radio"
                              disabled={isLocked}
                              name={`yt-${q.id}`}
                              value="tidak"
                              checked={draftState.booleanAnswer === 'tidak'}
                              onChange={() => handleInputChange(q.id, 'booleanAnswer', 'tidak')}"""
)

# Apply to delete file button
content = content.replace(
    """<button
                                    onClick={() => setConfirmDeleteModal({ isOpen: true, qId: q.id, proofFieldId: field.id, fileToRemove: file })}
                                    className="p-1 rounded-md text-rose-500 hover:bg-rose-50"
                                    title="Hapus File"
                                  >""",
    """<button
                                    onClick={() => setConfirmDeleteModal({ isOpen: true, qId: q.id, proofFieldId: field.id, fileToRemove: file })}
                                    disabled={isLocked}
                                    className="p-1 rounded-md text-rose-500 hover:bg-rose-50 disabled:hidden"
                                    title="Hapus File"
                                  >"""
)

with open('src/components/QuestionnaireList.tsx', 'w') as f:
    f.write(content)
