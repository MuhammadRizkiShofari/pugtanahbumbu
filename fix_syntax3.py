import re

with open('src/components/QuestionnaireList.tsx', 'r') as f:
    content = f.read()

# Using regex to find the spot and insert `)}`
# The spot is exactly:
#                     </div>
#                   </div>
#                   {/* Actions Footer for SKPD */}
# Or with any number of whitespaces between </div> and {/*

pattern = r"(</div>\s*</div>\s*)({\/\* Actions Footer for SKPD \*\/})"
replacement = r"\1)}\n                  \2"

content = re.sub(pattern, replacement, content)

with open('src/components/QuestionnaireList.tsx', 'w') as f:
    f.write(content)
