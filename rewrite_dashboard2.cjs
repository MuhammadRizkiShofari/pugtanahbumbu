const fs = require('fs');

let code = fs.readFileSync('src/components/DashboardOverview.tsx', 'utf-8');

code = code.replace(
  /import \{([^}]+)\} from 'lucide-react';/,
  (match, p1) => `import {${p1}, Loader2, Info} from 'lucide-react';`
);

// Add state variables and toast renderer inside the component
code = code.replace(
  /const \[isEditingMacro, setIsEditingMacro\] = useState\(false\);/,
  `const [isEditingMacro, setIsEditingMacro] = useState(false);
  const [isSavingMacro, setIsSavingMacro] = useState(false);
  const [isSavingTimeline, setIsSavingTimeline] = useState(false);
  const [toastMessage, setToastMessage] = useState<{title: string, type: 'success' | 'info'} | null>(null);

  const showToast = (title: string, type: 'success' | 'info' = 'success') => {
    setToastMessage({ title, type });
    setTimeout(() => setToastMessage(null), 3000);
  };`
);

// Replace remove macro
code = code.replace(
  /const handleRemoveMacro = \(index: number\) => \{\n    const newData = \[\.\.\.macroFormData\];\n    newData\.splice\(index, 1\);\n    setMacroFormData\(newData\);\n  \};/,
  `const handleRemoveMacro = (index: number) => {
    const newData = [...macroFormData];
    newData.splice(index, 1);
    setMacroFormData(newData);
    showToast('Data capaian berhasil dihapus', 'info');
  };`
);

// Replace save macro
code = code.replace(
  /const handleSaveMacro = \(\) => \{\n    if \(onSaveMacroIndicators\) \{\n      onSaveMacroIndicators\(macroFormData\);\n    \}\n    setIsEditingMacro\(false\);\n  \};/,
  `const handleSaveMacro = () => {
    setIsSavingMacro(true);
    setTimeout(() => {
      if (onSaveMacroIndicators) {
        onSaveMacroIndicators(macroFormData);
      }
      setIsSavingMacro(false);
      setIsEditingMacro(false);
      showToast('Data capaian berhasil disimpan');
    }, 800);
  };`
);

// Replace remove timeline
code = code.replace(
  /const handleRemoveTimeline = \(index: number\) => \{\n    const newData = \[\.\.\.timelineFormData\];\n    newData\.splice\(index, 1\);\n    setTimelineFormData\(newData\);\n  \};/,
  `const handleRemoveTimeline = (index: number) => {
    const newData = [...timelineFormData];
    newData.splice(index, 1);
    setTimelineFormData(newData);
    showToast('Agenda berhasil dihapus', 'info');
  };`
);

// Replace save timeline
code = code.replace(
  /const handleSaveTimeline = \(\) => \{\n    if \(onSaveTimelineEvents\) \{\n      onSaveTimelineEvents\(timelineFormData\);\n    \}\n    setIsEditingTimeline\(false\);\n  \};/,
  `const handleSaveTimeline = () => {
    setIsSavingTimeline(true);
    setTimeout(() => {
      if (onSaveTimelineEvents) {
        onSaveTimelineEvents(timelineFormData);
      }
      setIsSavingTimeline(false);
      setIsEditingTimeline(false);
      showToast('Agenda berhasil disimpan');
    }, 800);
  };`
);

// Replace save macro button
code = code.replace(
  /<button onClick=\{handleSaveMacro\} className="flex items-center space-x-1 text-xs bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-1.5 rounded-lg shadow font-bold transition-colors">\n\s*<Save className="w-4 h-4" \/> <span>Simpan Perubahan<\/span>\n\s*<\/button>/,
  `<button onClick={handleSaveMacro} disabled={isSavingMacro} className="flex items-center space-x-1 text-xs bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-1.5 rounded-lg shadow font-bold transition-colors disabled:opacity-70">
                {isSavingMacro ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                <span>{isSavingMacro ? 'Menyimpan...' : 'Simpan Perubahan'}</span>
              </button>`
);

// Replace save timeline button
code = code.replace(
  /<button onClick=\{handleSaveTimeline\} className="flex items-center space-x-1 text-xs bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-1.5 rounded-lg shadow font-bold transition-colors">\n\s*<Save className="w-4 h-4" \/> <span>Simpan Perubahan<\/span>\n\s*<\/button>/,
  `<button onClick={handleSaveTimeline} disabled={isSavingTimeline} className="flex items-center space-x-1 text-xs bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-1.5 rounded-lg shadow font-bold transition-colors disabled:opacity-70">
                  {isSavingTimeline ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  <span>{isSavingTimeline ? 'Menyimpan...' : 'Simpan Perubahan'}</span>
                </button>`
);

// Render toast at the end of the return statement
code = code.replace(
  /(\s*)<\/div>\n\s*\);\n\};/g,
  `$1  {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 animate-in fade-in slide-in-from-bottom-4 duration-300">
          <div className={\`flex items-center space-x-2 px-5 py-3.5 rounded-xl shadow-lg border \${
            toastMessage.type === 'success' 
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800' 
              : 'bg-sky-50 border-sky-200 text-sky-800'
          }\`}>
            {toastMessage.type === 'success' ? <CheckCircle2 className="w-5 h-5 text-emerald-600" /> : <Info className="w-5 h-5 text-sky-600" />}
            <span className="font-bold text-sm">{toastMessage.title}</span>
          </div>
        </div>
      )}
    </div>
  );
};`
);

fs.writeFileSync('src/components/DashboardOverview.tsx', code);
