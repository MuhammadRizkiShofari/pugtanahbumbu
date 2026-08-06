import re

with open('src/components/QuestionnaireList.tsx', 'r') as f:
    content = f.read()

old_section = """                  {/* Multi-Field Proof Files Upload Section */}
                  <div className="space-y-3 pt-2 border-t border-slate-100">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                        2. Unggah Bukti Dukung Wajib (Dipecah per Jenis File):
                      </h4>"""

new_section = """                  {/* Multi-Field Proof Files Upload Section */}
                  {!isTidak && (
                  <div className="space-y-3 pt-2 border-t border-slate-100">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                        2. Unggah Bukti Dukung Wajib (Dipecah per Jenis File):
                      </h4>"""

content = content.replace(old_section, new_section)

# And close the div correctly.
# The section ends at line 918. We need to find the end of the mapping.
old_end = """                        );
                      })}
                    </div>
                  </div>

                  {/* Actions Footer for SKPD */}"""

new_end = """                        );
                      })}
                    </div>
                  </div>
                  )}

                  {/* Actions Footer for SKPD */}"""

content = content.replace(old_end, new_end)

with open('src/components/QuestionnaireList.tsx', 'w') as f:
    f.write(content)
