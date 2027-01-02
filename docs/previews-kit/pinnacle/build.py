"""Rebuild the Pinnacle Consultant preview page: python3 docs/previews-kit/pinnacle/build.py"""
import pathlib

K = pathlib.Path(__file__).resolve().parent
S = "n3vd8q-pinnacle-consultant"
rd = lambda p: p.read_text(encoding="utf8")
out = (
    rd(K / "head.html").replace("@@CSS", rd(K / "page.css").strip())
    + rd(K / "body.html") + rd(K / "cfg.html") + rd(K.parent / "l24-layer.html")
    + "<script>\n" + rd(K / "app.js") + "</script>\n"
    + rd(K.parent / "track.html").strip() + "\n</body>\n</html>\n"
)
(K.parents[2] / "src/previews/sites" / f"{S}.html").write_text(out.replace("@@SLUG", S), encoding="utf8")
