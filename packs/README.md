# Adding a place

A pack is a folder. Copy `packs/pune`, rename it, replace the contents, then add its name to `PACKS` in `packs/index.js`. Open the page with `?pack=your-place`.

| File | What it holds |
|---|---|
| `pack.js` | Name, bounds, the point treated as (0, 0), where the visitor starts, lanes, landmarks with real coordinates, and `ERAS`: the ages one can visit |
| `wardrobe.js` | Who walks the street in each age, what they wear, and the traffic |
| `voice/` | What people say in each age, in Marathi and English. Lines before about 1000 CE carry a Prakrit form in `pr` |
| `events.json` | Events with dates, places, captions, sources and doubts. Copy the shape of an existing one |
| `data/elevation.png`, `map.json` | Heights, rivers, roads. Made by `tools/pack_data.py` |
| `data/settlement.png` | The year each patch of land was built on. Before satellites it is made by `tools/date_old_city.py` |
| `data/growth.json` | Result of `tools/growth_experiment.py` |

Units are metres. +x is east, +z is south, y is up.

A new pack has been tried only as far as loading its files. Expect to adjust `src/landmarks.js` for buildings of your own.

## Rules this project keeps

1. Text is in Marathi and English only.
2. Every event names its sources. Where sources disagree, `doubt` says so.
3. Reconstruction is labelled as reconstruction.
4. A figure in a scene never stands for a named person's face. Real faces appear only as credited pictures.

## A new scene

Scenes are functions in `src/scenes.js`, `src/filmset.js` and `src/lands.js`. Each gets a `Stage` (`src/stage.js`): `land()`, `crowd()`, `march()`, `beast()`, `water()`, `woods()`, and a building kit `k` with boxes, posts and rods. Set `C.eye` to where the visitor stands.
