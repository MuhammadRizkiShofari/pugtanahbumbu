import re

with open('src/components/QuestionnaireList.tsx', 'r') as f:
    content = f.read()

clear_func = """
  const clearEditingState = (qId: string) => {
    setEditingAnswers(prev => {
      const copy = { ...prev };
      delete copy[qId];
      return copy;
    });
  };

  const handleVerifyClick = (qId: string, status: SubmissionStatus, storedAnsNote?: string) => {
    const note = adminNotes[qId] ?? storedAnsNote;
    onVerifyAnswer(qId, status, note);
    clearEditingState(qId);
  };
"""

content = content.replace("  // Save Draft", clear_func + "  // Save Draft")
content = content.replace(
    "updatedBy: currentUser.name\n    });\n  };\n\n  // Submit Answer",
    "updatedBy: currentUser.name\n    });\n    clearEditingState(q.id);\n  };\n\n  // Submit Answer"
)
content = content.replace(
    "updatedBy: currentUser.name\n    });\n  };\n\n  // Computed variables",
    "updatedBy: currentUser.name\n    });\n    clearEditingState(q.id);\n  };\n\n  // Computed variables"
)
content = content.replace(
    "onClick={() => onVerifyAnswer(q.id, 'perlu_revisi', adminNotes[q.id] ?? storedAns.adminNote)}",
    "onClick={() => handleVerifyClick(q.id, 'perlu_revisi', storedAns.adminNote)}"
)
content = content.replace(
    "onClick={() => onVerifyAnswer(q.id, 'disetujui', adminNotes[q.id] ?? storedAns.adminNote)}",
    "onClick={() => handleVerifyClick(q.id, 'disetujui', storedAns.adminNote)}"
)

with open('src/components/QuestionnaireList.tsx', 'w') as f:
    f.write(content)
