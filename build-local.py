"""Build the standalone dashboard from its HTML, CSS, and JavaScript sources."""
from pathlib import Path
import base64
import json
import hashlib

project = Path(__file__).resolve().parent
source = project / "dist"
html = (source / "index.html").read_text(encoding="utf-8")

css = (source / "style.css").read_text(encoding="utf-8")
html = html.replace('<link rel="stylesheet" href="style.css">', f"<style>\n{css}\n</style>")

parsers = {name: base64.b64encode((source / "vendor" / name).read_bytes()).decode("ascii")
           for name in ("pdf.mjs", "pdf.worker.mjs", "mammoth.browser.min.js")}
html = html.replace("</head>", "<script>window.careerParserSources=" + json.dumps(parsers) + ";</script>\n</head>")
licenses = "\n\n".join((source / "vendor" / name).read_text(encoding="utf-8")
                       for name in ("PDFJS-LICENSE.txt", "MAMMOTH-LICENSE.txt"))
html = html.replace("</head>", '<script type="text/plain" id="parser-license-notices">' +
                    licenses.replace("</script", "<\\/script") + "</script>\n</head>")

scripts = ("seed.js", "search.js", "resume-readers.js", "resume-inspection.js", "resume-import.js", "ats.js", "cover-letters.js", "app.js")
bundle = "\n;\n".join((source / name).read_text(encoding="utf-8") for name in scripts)
(source / "dashboard.js").write_text(bundle, encoding="utf-8")
startup = (source / "startup.js").read_text(encoding="utf-8")
# Replace the generated version, retaining a buildable source after repeat runs.
import re
startup = re.sub(r"dashboard\.js\?v=[A-Za-z0-9_]+", "dashboard.js?v=" + hashlib.sha256(bundle.encode()).hexdigest()[:12], startup)
(source / "startup.js").write_text(startup, encoding="utf-8")
html = re.sub(r'<script src="startup\.js"[^>]*></script>', '', html)
for name in scripts:
    javascript = (source / name).read_text(encoding="utf-8")
    html = html.replace("</body>", f"<script>\n{javascript}\n</script>\n</body>")

output = project / "Career-Portfolio-Dashboard.html"
output.write_text(html, encoding="utf-8")
print(output)
