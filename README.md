# Anime in Our Heart 🍿

A minimal-premium, mobile-friendly anime discovery interface.

## Project principles
- Independent original UI; no claim of ownership over anime or publisher content.
- No backend, database, or third-party catalogue API.
- Anime discovery metadata is stored in `data/anime.json`.
- Watchlist and browsing history stay in browser LocalStorage.
- Third-party viewing is by official publisher links. No video files are hosted or re-uploaded.
- Add an embedded player only when the relevant rights holder/platform permits embedding and the video is authorized.

## Run locally
Because the catalogue is loaded with `fetch()`, run this folder through a local static server (for example VS Code Live Server) rather than opening `index.html` directly.

## Add a title
Edit `data/anime.json`. Each item should include:
- `id`, `title`, `year`, `type`
- `genres`, `synopsis`, `gradient`
- `sourceSearchUrl` pointing to an official publisher or licensed source search/page
- `sourceNote` explaining that language and regional availability must be checked

Do not label a title as Hindi-dubbed unless the official source confirms it.

## Hosting
Enable GitHub Pages for the `main` branch and `/(root)`.

## Contact
allreaders888@yahoo.com

## Disclaimer
Anime titles, characters, artwork, audio and video belong to their respective owners. Anime in Our Heart is an independent fan-made discovery interface and is not affiliated with or endorsed by any publisher or streaming platform.