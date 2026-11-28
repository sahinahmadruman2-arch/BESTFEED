# TOONFLIX

A static, mobile-first movie discovery and viewing interface for openly licensed films and creator-authorized video embeds.

## Stack
- HTML, CSS and vanilla JavaScript
- GitHub Pages hosting
- LocalStorage for My List
- No backend, database, API key or user account

## Initial catalogue
- **Big Buck Bunny** — Blender Foundation, Creative Commons Attribution 3.0 (CC BY 3.0)
- **Sintel** — Blender Foundation, Creative Commons Attribution 3.0 (CC BY 3.0)

Videos are embedded from the creator's official YouTube channel using YouTube's privacy-enhanced embed host. TOONFLIX does not download, host or re-upload video files.

Before adding any title, verify its exact license, official viewing URL, embedding permissions, attribution requirements and regional restrictions. "Free to watch" does not automatically mean "free to re-upload". Do not add commercial streaming titles without permission.

## Files
- index.html — app shell
- assets/css/style.css — responsive design
- assets/js/app.js — catalogue UI, search, filters, modal player and local watchlist
- data/catalog.json — human-readable source catalogue

The initial UI catalogue is embedded in app.js so the site works on GitHub Pages without a fetch request or local server.

## Deploy
GitHub Pages → Deploy from branch → main → /(root).

## Limitations
No account sync, uploads, server-side recommendations or cross-device watch progress. My List is saved only in the current browser.
