# NoteIt — Local MP3 Player (PWA)

NoteIt is a privacy‑first, offline‑capable music player you can install on iPhone via **Add to Home Screen**. 
It imports your MP3s from the **Files** picker and never uploads them.

**Live:** https://jadenmendez1.github.io/NoteIt/

## Features
- Import multiple MP3s from the Files app
- Library saved locally via IndexedDB (offline)
- Now Playing with seek bar and volume
- **Shuffle** and **Repeat** toggles
- Build a **Playlist** and **Shuffle & Play** it
- Works fully offline after first load
- PWA with custom icon and splash

## How to Run (GitHub Pages)
1. Ensure these files are at the repo root:
   ```
   index.html
   style.css
   app.js
   manifest.webmanifest
   sw.js
   assets/appicon.png
   ```
2. In GitHub: **Settings → Pages** → Source: *Deploy from a branch* → Branch: `main` → Folder: `/ (root)` → **Save**.
3. Open: `https://<your-username>.github.io/<repo-name>/`

## iPhone Install
1. Open the site in **Safari**.
2. Tap **Share** → **Add to Home Screen**.
3. Launch **NoteIt** from your home screen.

## Privacy
Your audio files remain on your device. NoteIt does not send or store files on a server.

## Tech
- HTML/CSS/JS
- IndexedDB for local library
- Service Worker for offline cache
- Web App Manifest for PWA installability
