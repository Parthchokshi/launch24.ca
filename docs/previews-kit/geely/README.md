# Geely Scarborough preview

Edit `head.html`, `page.css`, `body.html`, `cfg.html` or `app.js`, then run `python3 docs/previews-kit/geely/build.py`.

- `app.js`: the sky (WebGL), the turning car, name plate, waiting list, saved pictures and owner panel.
- `quads.json`: where the plate text sits in each of Geely's photos.
- `public/p/m6xr2t-geely-scarborough/spin/<colour>-00..47.webp`: even numbers are Geely's own 360° photos (geely.com, EX5, 24 per colour). Odd numbers are in-between views made from them with the RIFE frame-interpolation model.
- `spin/motion.webp`: the motion map, shared by all colours. For each pair of neighbouring views it says how far every part of the car moves, so the page can show any angle in between. Made by `photos/flow1.py` (halfway views) then `photos/flow2.py`. Tiles are 150 x 61, 8 across, 6 rows to the earlier view then 6 rows to the later one; red and green are x and y, `(value - 128) / 2.6` pixels.
- `front/<colour>.webp`: the front photo, enlarged with Real-ESRGAN, plate text removed.
- `photos/`: the scripts that made those pictures. They expect the source PNGs in `../a/f/` and the two model files next to them.

Photos belong to Geely. Get Geely Auto Canada's approval before a real launch.
