import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

content = content.replace(
    "const handleNavigateToQuestionnaire = (componentCode?: string) => {",
    "const handleTabChange = (tab: string) => {\n    if (tab === 'questionnaire') {\n      setQuestionnaireComponentFilter('ALL');\n    }\n    setActiveTab(tab);\n  };\n\n  const handleNavigateToQuestionnaire = (componentCode?: string) => {"
)

content = content.replace(
    "onTabChange={setActiveTab}",
    "onTabChange={handleTabChange}"
)

with open('src/App.tsx', 'w') as f:
    f.write(content)
