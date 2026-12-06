# CodeAlpha Music Player

A responsive, turntable-inspired music player built with plain HTML, CSS and JavaScript.

## Features

- Play, pause, previous and next track controls
- Seek bar with elapsed time and track duration
- Volume control, mute shortcut and saved volume
- Shuffle and repeat modes (off, all, one)
- Autoplay toggle
- Searchable playlist
- Add individual audio files or select a folder
- Added audio files are stored in browser IndexedDB and restored on the same browser/origin
- Removable user-added tracks
- Keyboard shortcuts and supported media/lock-screen controls
- Responsive glassmorphism interface

## Run

Open `index.html` in a modern browser or use the preview/server provided by your editor.

For the most reliable experience, run it from a local web server (for example, Spck's preview) rather than opening the file directly. Browser storage is tied to the browser and site origin, so clearing site data or changing preview origins may clear or hide your saved custom songs.

## Add built-in songs

Place supported audio files in the `songs/` folder and update `playlist.js`, or run `build-playlist.py` in an environment with Python:

```bash
python build-playlist.py
```

Supported extensions: MP3, WAV, M4A, OGG, FLAC and AAC. Actual playback support depends on the browser and device audio codecs.

## GitHub / Spck

The project is static; no npm install or build step is required. Keep `index.html`, `style.css`, `script.js`, `playlist.js` and the `songs/` folder together when uploading or cloning the repository.

## Notes

- The included three short WAV tracks are demo tones for testing.
- Files added using the in-app picker are saved in that browser's IndexedDB; they are not automatically added to the repository.
- `build-playlist.py` is optional and is not needed for normal playback.
