"""Scans the songs/ folder and writes playlist.js.
Run:  python build-playlist.py     (then refresh the page)
Name files like:  Artist - Title.mp3   (or just Title.mp3)
"""
import os, re, json, colorsys, zlib

EXT = ('.mp3', '.wav', '.m4a', '.ogg', '.flac', '.aac')
here = os.path.dirname(os.path.abspath(__file__))
folder = os.path.join(here, 'songs')

def color(name):
    h = (zlib.crc32(name.encode()) % 360) / 360
    r, g, b = colorsys.hls_to_rgb(h, .55, .65)
    return '#%02x%02x%02x' % (int(r*255), int(g*255), int(b*255))

songs = []
for f in sorted(os.listdir(folder), key=str.lower):
    if not f.lower().endswith(EXT):
        continue
    base = re.sub(r'[_]+', ' ', os.path.splitext(f)[0]).strip()
    artist, title = ('Unknown Artist', base)
    if ' - ' in base:
        artist, title = [p.strip() for p in base.split(' - ', 1)]
    songs.append({'title': title, 'artist': artist,
                  'src': 'songs/' + f, 'color': color(base)})

with open(os.path.join(here, 'playlist.js'), 'w', encoding='utf-8') as out:
    out.write('window.PLAYLIST = ' + json.dumps(songs, indent=2, ensure_ascii=False) + ';\n')
print(f'Done: {len(songs)} songs written to playlist.js')
