import re

with open('src/components/QuestionnaireList.tsx', 'r') as f:
    content = f.read()

content = content.replace(
    "const missingFields: string[] = [];\n    q.proofFields.forEach(field => {",
    "const isTidak = q.answerType === 'ya_tidak' && ansToSave.booleanAnswer === 'tidak';\n\n    const missingFields: string[] = [];\n    if (!isTidak) {\n      q.proofFields.forEach(field => {"
)

content = content.replace(
    "        }\n      }\n    });\n\n    if (missingFields.length > 0) {",
    "        }\n      }\n    });\n    }\n\n    if (missingFields.length > 0) {"
)

content = content.replace(
    "// Check if all required proof files are present\n            const isMissingRequiredFiles = q.proofFields.some(pf => \n              pf.isRequired && !currentFiles.some(f => f.proofFieldId === pf.id)\n            );",
    "const isTidak = q.answerType === 'ya_tidak' && draftState.booleanAnswer === 'tidak';\n            // Check if all required proof files are present\n            const isMissingRequiredFiles = !isTidak && q.proofFields.some(pf => \n              pf.isRequired && !currentFiles.some(f => f.proofFieldId === pf.id)\n            );"
)

with open('src/components/QuestionnaireList.tsx', 'w') as f:
    f.write(content)
