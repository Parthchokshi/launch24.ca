"""Rebuild the Geely Scarborough preview page: python3 docs/previews-kit/geely/build.py"""
import json, pathlib

K = pathlib.Path(__file__).resolve().parent
R = K.parents[2]
S = "m6xr2t-geely-scarborough"
rd = lambda p: p.read_text(encoding="utf8")
q = {k: [v[0], v[1], v[3]] for k, v in json.loads(rd(K / "quads.json")).items()}
app = rd(K / "app.js").replace("@@QUADS", json.dumps(q, separators=(",", ":")))
out = (
    rd(K / "head.html").replace("@@CSS", rd(K / "page.css").strip())
    + rd(K / "body.html")
    + rd(K / "cfg.html")
    + rd(K.parent / "l24-layer.html")
    + "<script>\n" + app + "</script>\n"
    + rd(K.parent / "track.html").strip()
    + "\n</body>\n</html>\n"
)
(R / "src/previews/sites" / f"{S}.html").write_text(out.replace("@@SLUG", S), encoding="utf8")
