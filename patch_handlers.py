import re

with open('src/components/QuestionnaireList.tsx', 'r') as f:
    content = f.read()

content = content.replace(
    "  // Save Draft\n  const handleSaveDraft = (q: Question) => {\n    const ansToSave = (editingAnswers[q.id] || getAnswerForQuestion(q.id)) as QuestionAnswer;\n    onSaveAnswer({\n      ...ansToSave,\n      status: ansToSave.status === 'disetujui' ? 'disetujui' : 'draft',\n      updatedAt: new Date().toISOString(),\n      updatedBy: currentUser.name\n    });\n    clearEditingState(q.id);\n  };",
    """  // Save Draft
  const handleSaveDraft = async (q: Question) => {
    setIsSavingDraft(prev => ({ ...prev, [q.id]: true }));
    const ansToSave = (editingAnswers[q.id] || getAnswerForQuestion(q.id)) as QuestionAnswer;
    
    // Simulate short network delay for better UX
    await new Promise(resolve => setTimeout(resolve, 800));
    
    onSaveAnswer({
      ...ansToSave,
      status: ansToSave.status === 'disetujui' ? 'disetujui' : 'draft',
      updatedAt: new Date().toISOString(),
      updatedBy: currentUser.name
    });
    clearEditingState(q.id);
    setIsSavingDraft(prev => ({ ...prev, [q.id]: false }));
    
    setToastMessage({ show: true, type: 'success', message: 'Draf jawaban berhasil disimpan!' });
    setTimeout(() => setToastMessage({ show: false, type: 'success', message: '' }), 3000);
  };"""
)

content = content.replace(
    """  // Submit Answer with Strict Proof Fields Validation
  const handleSubmitAnswer = (q: Question) => {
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
      setValidationModal({
        isOpen: true,
        questionTitle: `${q.code} - ${q.title}`,
        missingFields
      });
      return;
    }

    // Pass validation, save as 'terkirim'
    onSaveAnswer({
      ...ansToSave,
      status: 'terkirim',
      updatedAt: new Date().toISOString(),
      updatedBy: currentUser.name
    });
    clearEditingState(q.id);
  };""",
    """  // Submit Answer with Strict Proof Fields Validation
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
  };"""
)

with open('src/components/QuestionnaireList.tsx', 'w') as f:
    f.write(content)
