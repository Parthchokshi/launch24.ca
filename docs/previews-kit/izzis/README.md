# Izzi's preview source

Rebuilds `src/previews/sites/v8ncke-izzis-bubble-tea.html` and `public/p/v8ncke-izzis-bubble-tea/izzis.js`.

1. In this folder: `npm i --no-save three esbuild` (don't commit `node_modules`).
2. `node build.js`

- `menu.js`: items, prices, descriptions, pairings, drink colours and page colours.
- `scene.js`: the 3D cup, tea and corndogs (three.js). `page.js`: scroll timeline. `style.css`: styles.
- `mklogo.js` + `logo.json`: Izzi's own logo, redrawn as outlines from the PNG on their Square page. `glyphs.json` is only used by the brand kit in `brand/`.
