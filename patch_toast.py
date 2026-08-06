import re

with open('src/components/QuestionnaireList.tsx', 'r') as f:
    content = f.read()

toast_jsx = """    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage.show && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-50 animate-in fade-in slide-in-from-top-5 duration-300">
          <div className={`px-4 py-3 rounded-xl shadow-lg border flex items-center space-x-2 ${
            toastMessage.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-800'
          }`}>
            {toastMessage.type === 'success' ? <CheckCircle2 className="w-5 h-5 text-emerald-500" /> : <AlertCircle className="w-5 h-5 text-red-500" />}
            <span className="text-sm font-semibold">{toastMessage.message}</span>
          </div>
        </div>
      )}"""

content = content.replace(
    """    <div className="space-y-6">""",
    toast_jsx,
    1
)

with open('src/components/QuestionnaireList.tsx', 'w') as f:
    f.write(content)
