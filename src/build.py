"""Build the fully offline standalone game. Python 3.9+, no dependencies."""
import base64
from pathlib import Path
import sys

src = Path(__file__).resolve().parent
def read(name):
    return (src / name).read_text(encoding="utf-8-sig")

fonts = ""
for weight, suffix in ((400,""),(700,"-Bold")):
    data = base64.b64encode((src / f"Galmuri11{suffix}.woff2").read_bytes()).decode()
    fonts += f"""@font-face{{font-family:Pixel;src:url(data:font/woff2;base64,{data}) format('woff2');font-weight:{weight};font-display:swap}}\n"""

scripts = ["peerjs.min","net","audio","physics_new","dice3d","sprites","items","pixel","splash","scenery","world","rules","walk","binding","cover","chart","game","inventory","folio","book","shopart","forgeart","forge","shop"]
js = ""
for name in scripts:
    path = src / (name + ".js")
    if not path.exists() and (name=="physics_new" or "--dev" in sys.argv):
        continue
    script = read(path.name).replace("</script",r"<\/script")
    js += f"<script>\n{script}\n</script>\n"
css = "/*\n"+read("LICENSE.txt")+"\n*/\n"+fonts+read('style.css')+"\n"+read('shop.css')+"\n"+read('forge.css')+"\n"+read("book.css")+"\n"+read("folio.css")+"\n"+read("ledger.css")
html = read("page.html").replace("/*CSS*/",css).replace("<!--SCRIPTS-->",js).encode()
out = src.parent/"public"/"index.html"
# Pages serves the root copy; the standalone copy stays in public for local play.
root_page = src.parent/"index.html"
if "--check" in sys.argv:
    assert out.read_bytes()==html, "Rebuild public/index.html"
    if root_page.exists():
        assert root_page.read_bytes()==html, "Rebuild index.html"
else:
    out.parent.mkdir(exist_ok=True)
    out.write_bytes(html)
    if root_page.exists():
        root_page.write_bytes(html)
print(f"{out} ({len(html):,} bytes)")
