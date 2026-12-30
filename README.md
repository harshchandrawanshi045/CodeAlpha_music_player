# CodeAlpha Music Player

<p align="center">
  <img src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5">
  <img src="https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white" alt="CSS3">
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" alt="JavaScript">
  <img src="https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white" alt="Python">
  <img src="https://img.shields.io/badge/Storage-IndexedDB%20%26%20localStorage-6366F1?style=for-the-badge" alt="IndexedDB and localStorage">
  <img src="https://img.shields.io/badge/CodeAlpha-Frontend%20Project-0F766E?style=for-the-badge" alt="CodeAlpha Project">
</p>

A responsive, turntable-inspired glassmorphism music player built with **plain HTML, CSS, and JavaScript** (plus an optional Python playlist generator). Features a spinning vinyl record, animated tonearm, dynamic track-synced accent colors, searchable playlist, keyboard and Media Session controls, and persistent local audio uploads stored in **IndexedDB**.

---

## Preview

### Turntable Interface — Morning Light
![CodeAlpha Music Player desktop view featuring the spinning vinyl turntable, purple dynamic accent theme, playback controls, and playlist](assets/preview-desktop.png)

### Dynamic Track Accent Theme — Night Drive
![CodeAlpha Music Player switched to Night Drive showing the dynamically blended crimson-rose accent theme](assets/preview-theme.png)

### Mobile Layout
<p align="center">
  <img src="assets/preview-mobile.png" alt="CodeAlpha Music Player stacked mobile responsive view" width="280">
</p>

---

## Features

- **Turntable-Inspired Glassmorphism UI** — Realistic grooved vinyl platter, animated tonearm that moves onto the record during playback, and frosted-glass card styling with `prefers-reduced-motion` support.
- **Dynamic Track Color Theming** — Smoothly animates the ambient glow backdrop, vinyl label, switches, and shadows per track using CSS `@property --label` and `color-mix()`.
- **Complete Playback Controls** — Play, pause, next, smart previous (restarts the track if more than 3 seconds have elapsed), seek bar with elapsed/total timestamps, volume slider with mute memory, and animated 3-bar active equalizer.
- **Shuffle, Repeat & Autoplay** — Toggle shuffle mode, cycle repeat modes (`off` → `all` → `one`), and enable/disable autoplay.
- **Searchable, Keyboard-Accessible Playlist** — Filter tracks live by title or artist, and navigate/play tracks via click or `Tab` + `Enter`/`Space`.
- **Add Individual Songs or Folders** — Import audio files via **+ Add songs**, **+ Add folder**, or drag-and-drop. Custom tracks parse `Artist - Title` filenames automatically, generate a deterministic accent hue, and include a remove (`×`) button.
- **Persistent Browser Storage** — User-added audio blobs persist in **IndexedDB** (`glass-player`). Volume, shuffle, repeat, autoplay, active track, and playback position are restored via `localStorage` (`glass-prefs`).
- **Media Session API Integration** — Exposes track metadata and play/pause/previous/next handlers to supported OS lock screens and hardware media keys.
- **Optional Python Playlist Builder** — `build-playlist.py` automatically scans `songs/` and regenerates `playlist.js` with deterministic hex accent colors.

---

## Included Demo Tracks

The repository ships with three short demo WAV audio tracks (`22050 Hz`, mono, 16-bit) for immediate testing:

| Track | Artist | Duration | Accent Color |
| :--- | :--- | :---: | :---: |
| Morning Light | Demo Artist | `0:16` | `#a241d6` |
| Night Drive | Demo Artist | `0:17` | `#d64164` |
| Slow River | Demo Artist | `0:14` | `#418ed6` |

---

## Keyboard Shortcuts

| Key | Action |
| :--- | :--- |
| `Space` | Play / pause |
| `←` / `→` | Seek backward / forward 5 seconds |
| `↑` / `↓` | Increase / decrease volume by 5% |
| `N` | Next track |
| `P` | Previous track (or restart if > 3s played) |
| `S` | Toggle shuffle |
| `R` | Cycle repeat mode (`off` → `all` → `one`) |
| `M` | Mute / unmute (restores last volume) |

*(Shortcuts are disabled while typing in search or interacting with focused form controls.)*

---

## Technologies Used

| Technology | Purpose |
| :--- | :--- |
| **HTML5** | `<audio>` element, semantic layout, ARIA states, file/folder inputs |
| **CSS3** | `@property`, `color-mix()`, `backdrop-filter`, CSS Grid/Flexbox, keyframe animations, responsive media queries |
| **Vanilla JavaScript (ES6+)** | Playback state machine, live search, drag-and-drop, keyboard shortcuts, Media Session API |
| **IndexedDB** | Persistent browser storage for imported audio files |
| **localStorage** | Persistent user preferences (volume, shuffle, repeat, autoplay, last track/time) |
| **Python 3** *(optional)* | `build-playlist.py` utility script to scan `songs/` and regenerate `playlist.js` |

---

## Project Structure

```text
CodeAlpha_music_player/
├── assets/
│   ├── preview-desktop.png   # Desktop view (Morning Light theme)
│   ├── preview-theme.png     # Dynamic accent theme (Night Drive)
│   └── preview-mobile.png    # Mobile stacked layout screenshot
├── songs/
│   ├── Demo Artist - Morning Light.wav
│   ├── Demo Artist - Night Drive.wav
│   └── Demo Artist - Slow River.wav
├── .gitignore
├── build-playlist.py         # Optional Python script to regenerate playlist.js
├── index.html                # Turntable deck and control panel markup
├── playlist.js               # Built-in track list (window.PLAYLIST)
├── script.js                 # Audio engine, IndexedDB, preferences & shortcuts
├── style.css                 # Glassmorphism card, turntable & dynamic theme CSS
└── README.md
```

---

## Getting Started

No `npm install`, bundler, or build step is required.

### 1. Clone the repository
```bash
git clone https://github.com/harshchandrawanshi045/CodeAlpha_music_player.git
cd CodeAlpha_music_player
```

### 2. Run the app
For the most reliable audio playback and persistent browser storage (`IndexedDB` + `localStorage`), serve the folder over HTTP:

```bash
python3 -m http.server 8000
```
Then open `http://localhost:8000` in a modern browser. *(You can also open `index.html` directly, though storage is tied to the browser origin.)*

---

## Adding Built-in Songs

1. Place supported audio files (`.mp3`, `.wav`, `.m4a`, `.ogg`, `.flac`, `.aac`) inside the `songs/` folder using the naming format `Artist - Title.mp3` (or `Title.mp3`).
2. Run the optional Python helper script to regenerate `playlist.js`:
   ```bash
   python3 build-playlist.py
   ```
3. Refresh the browser.

*(Note: Files added through the in-app **+ Add songs** or **+ Add folder** buttons are stored only in your browser's IndexedDB and are not written to the repository. Browser picker additionally accepts `.opus` and `.webm` where supported by the browser's codecs.)*

---

## Future Improvements

- Real-time Web Audio API frequency visualizer around the vinyl platter
- Custom user playlists and drag-to-reorder queue
- Embedded album art / ID3 tag extraction for uploaded MP3 files
- Playback speed control (`0.5×` – `2×`) and sleep timer

---

## Author

**Harsh Chandrawanshi**  
GitHub: [@harshchandrawanshi045](https://github.com/harshchandrawanshi045)
