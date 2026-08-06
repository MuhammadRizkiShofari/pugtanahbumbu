with open("src/components/QuestionnaireList.tsx", "r") as f:
    text = f.read()

import re
# Wait, the string in node was exactly the replacement block.
# Does my node script run leave `    </div>\n\n` or `    </div>\n    </div>`?
print(text.count("    </div>\n    </div>"))
print(text.count("    </div>\n\n"))
