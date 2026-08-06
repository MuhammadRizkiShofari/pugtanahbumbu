import re

with open('src/components/QuestionnaireList.tsx', 'r') as f:
    content = f.read()

content = content.replace(
    "const [isUploading, setIsUploading] = useState<boolean>(false);",
    "const [isUploading, setIsUploading] = useState<boolean>(false);\n  const [isSavingDraft, setIsSavingDraft] = useState<Record<string, boolean>>({});\n  const [isSubmitting, setIsSubmitting] = useState<Record<string, boolean>>({});\n  const [toastMessage, setToastMessage] = useState<{show: boolean; type: 'success' | 'error'; message: string}>({show: false, type: 'success', message: ''});"
)

with open('src/components/QuestionnaireList.tsx', 'w') as f:
    f.write(content)
