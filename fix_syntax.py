import re

with open('src/components/QuestionnaireList.tsx', 'r') as f:
    content = f.read()

# I need to insert `)}` right before ` {/* Actions Footer for SKPD */}`
# The current text there is:
old_end = """                  </div>

                  {/* Actions Footer for SKPD */}"""

new_end = """                  </div>
                  )}

                  {/* Actions Footer for SKPD */}"""

content = content.replace(old_end, new_end)

with open('src/components/QuestionnaireList.tsx', 'w') as f:
    f.write(content)
