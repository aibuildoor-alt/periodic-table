# Atomix: periodic table & molecule lab

A static website (HTML, CSS, JavaScript, no build step, no database).

- **Learn mode**: click any of the 118 elements to open a spinning 3D Bohr model (drag to turn) and its facts.
- **Mix mode**: click elements to drop atoms into the flask, then press **Mix**.
  - If the atoms match a molecule, ionic compound or ion in the list, you discover it (3D model, molar mass, mass of each element).
  - If not, it suggests other amounts, bigger recipes, and for metal + nonmetal it predicts the formula by balancing charges (e.g. Mg + N gives Mg₃N₂).
  - Discoveries are saved in the visitor's own browser (localStorage).

## Files
- `data/elements.js`: one line per element (mass, group, charges, melting/boiling, density, year, fact).
- `data/compounds.js`: the molecules and ions you can discover. To add one, add a line: `["NH3","Ammonia",0,"Fact…"]` (charge is the 3rd value, e.g. `-2` for sulfate).
- `js/chem.js`: chemistry logic (shells, formulas, matching, predictions).
- `js/render3d.js`: the 3D atom and molecule drawings (plain canvas, no libraries).
- `js/app.js`: page behaviour.
- `gallery.css`, `gallery.js`: the look, filters, views, search window and chart, built with the Gallery UI Kit in `ui-kit/gallery-ui-kit`.

## Run locally
Open with any static server, e.g. the `periodic-table` preview (port 8095) in `.claude/launch.json`.

The look and idea (coloured tiles, 3D Bohr atom, fact card) were inspired by Google Arts & Culture's 3D Periodic Table; colours, texts, code and the mixing lab are our own.
