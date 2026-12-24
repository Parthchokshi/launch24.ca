# Izzi's brand kit source

Builds the client's kit (logos in SVG, CMYK PDF, EPS and PNG, plus colours, fonts, pattern, print-ready layouts, social files and the guide). The finished ZIP is not in the repo.

1. In an empty work folder, make `fonts/` with these four files from Google Fonts' GitHub (`ofl/bodonimoda`, `ofl/familjengrotesk`), named `bodonimoda_BodoniModa-Italic%5Bopsz,wght%5D.ttf`, `bodonimoda_OFL.txt`, `familjengrotesk_FamiljenGrotesk%5Bwght%5D.ttf`, `familjengrotesk_OFL.txt`.
2. `pip install fonttools brotli skia-pathops uharfbuzz segno`
3. From the work folder: `OUT=../Izzis-Brand-Kit python3 <here>/build.py`, then `NODE_PATH=<repo>/node_modules node <here>/png.js` and `node <here>/guide.js` (Playwright).

`png.js` also compares the outlines with the logo on the preview site: "different" should be close to 0.
