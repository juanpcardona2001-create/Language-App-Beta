# Parlo (beta)

Learn languages by conversation. This repository hosts the test build of the Parlo web app on GitHub Pages so it can be installed on phones (Add to Home Screen).

- `index.html` – the app
- `audio/` – recorded voice packs, one per language and voice (`<lang>-<f|m>.<hash>.mp3` + matching `.json` index), listed in `audio/index.json`. When a pack is re-recorded, give it a new hash in the file names and update `file` in `audio/index.json`, so phones never mix an old cached mp3 with a new index.
- `sw.js`, `manifest.webmanifest`, icons – make the app installable and keep audio available offline

## Before launch

- Set `DEV_PLANS=false` in `index.html` (today anyone can switch to All Access from Settings) and load the plan from a server, as the production note in the code says.
