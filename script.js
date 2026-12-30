(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const audio = $('audio');
  const deck = $('deck');
  const progress = $('progress');
  const volume = $('volume');
  const titleEl = $('title');
  const artistEl = $('artist');
  const currentEl = $('current');
  const durationEl = $('duration');
  const autoplay = $('autoplay');
  const list = $('playlist');
  const statusEl = $('status');

  const builtInSongs = Array.isArray(window.PLAYLIST) ? window.PLAYLIST : [];
  let songs = builtInSongs.map((song, i) => ({
    ...song,
    key: `builtin:${song.src || i}`,
    removable: false
  }));

  let index = 0;
  let shuffle = false;
  let repeat = 'off';
  let query = '';
  let lastVolume = 0.7;
  let seekWasPlaying = false;
  const DB_NAME = 'glass-player';
  const STORE_NAME = 'songs';
  const PREF_KEY = 'glass-prefs';

  const readPrefs = () => {
    try { return JSON.parse(localStorage.getItem(PREF_KEY)) || {}; }
    catch (_) { return {}; }
  };
  const prefs = readPrefs();

  function showStatus(message, type = 'info') {
    if (!statusEl) return;
    statusEl.textContent = message;
    statusEl.dataset.type = type;
    statusEl.hidden = !message;
  }

  function savePrefs() {
    try {
      localStorage.setItem(PREF_KEY, JSON.stringify({
        volume: audio.volume,
        shuffle,
        repeat,
        autoplay: autoplay.checked,
        currentKey: songs[index]?.key || null,
        currentTime: Number.isFinite(audio.currentTime) ? audio.currentTime : 0
      }));
    } catch (_) {
      // Private browsing or restricted storage should not stop playback.
    }
  }

  function formatTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
  }

  function setRangeFill(element, percent) {
    element.style.setProperty('--pct', `${Math.max(0, Math.min(100, percent))}%`);
  }

  function currentSong() {
    return songs[index] || null;
  }

  function renderList() {
    list.replaceChildren();
    const visibleSongs = songs
      .map((song, songIndex) => ({ song, songIndex }))
      .filter(({ song }) => !query || `${song.title} ${song.artist}`.toLowerCase().includes(query));

    if (!visibleSongs.length) {
      const empty = document.createElement('li');
      empty.className = 'empty';
      empty.textContent = songs.length ? 'No matching songs found.' : 'No songs available. Add audio files to get started.';
      list.appendChild(empty);
      return;
    }

    visibleSongs.forEach(({ song, songIndex }) => {
      const item = document.createElement('li');
      item.classList.toggle('active', songIndex === index);
      item.setAttribute('aria-current', songIndex === index ? 'true' : 'false');

      const lead = document.createElement('span');
      const number = document.createElement('span');
      number.className = 'num';
      number.textContent = String(songIndex + 1);
      const equalizer = document.createElement('span');
      equalizer.className = 'eq';
      equalizer.setAttribute('aria-hidden', 'true');
      for (let i = 0; i < 3; i++) equalizer.appendChild(document.createElement('b'));
      lead.append(number, equalizer);

      const name = document.createElement('span');
      name.textContent = song.title || 'Untitled';
      name.className = 'song-name';

      const artist = document.createElement('span');
      artist.className = 'by';
      artist.textContent = song.artist || 'Unknown Artist';

      item.append(lead, name, artist);

      if (song.removable) {
        const remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'rm';
        remove.textContent = '×';
        remove.title = 'Remove song';
        remove.setAttribute('aria-label', `Remove ${song.title}`);
        remove.addEventListener('click', event => {
          event.stopPropagation();
          removeSong(songIndex);
        });
        item.appendChild(remove);
      }

      item.tabIndex = 0;
      item.setAttribute('role', 'button');
      item.setAttribute('aria-label', `Play ${song.title || 'Untitled'} by ${song.artist || 'Unknown Artist'}`);
      item.addEventListener('click', () => {
        loadSong(songIndex);
        playSong();
      });
      item.addEventListener('keydown', event => {
        if (event.target !== item) return;
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          loadSong(songIndex);
          playSong();
        }
      });
      list.appendChild(item);
    });
  }

  function updateMediaSession(song) {
    if (!('mediaSession' in navigator) || typeof MediaMetadata === 'undefined') return;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: song.title || 'Unknown title',
        artist: song.artist || 'Unknown Artist'
      });
    } catch (_) {}
  }

  function loadSong(songIndex, options = {}) {
    if (!songs.length) {
      showStatus('Your playlist is empty. Add some songs to start listening.', 'info');
      return;
    }

    index = (songIndex + songs.length) % songs.length;
    const song = currentSong();
    audio.pause();
    audio.src = song.src;
    audio.load();

    titleEl.textContent = song.title || 'Untitled';
    artistEl.textContent = song.artist || 'Unknown Artist';
    document.documentElement.style.setProperty('--label', song.color || '#2a9d8f');
    progress.value = 0;
    setRangeFill(progress, 0);
    currentEl.textContent = '0:00';
    durationEl.textContent = '0:00';
    updateMediaSession(song);
    renderList();
    if (!options.keepStatus) showStatus('');
    savePrefs();
  }

  async function playSong() {
    if (!songs.length) {
      showStatus('Add at least one audio file before pressing play.', 'info');
      return;
    }
    try {
      await audio.play();
      showStatus('');
    } catch (error) {
      const message = error?.name === 'NotAllowedError'
        ? 'Tap Play to start audio. Your browser blocked automatic playback.'
        : 'This audio file could not be played. Try another file format.';
      showStatus(message, 'error');
    }
  }

  function pauseSong() {
    audio.pause();
  }

  function togglePlayback() {
    if (audio.paused) playSong();
    else pauseSong();
  }

  function nextSong() {
    if (!songs.length) return;
    let nextIndex = index + 1;
    if (shuffle && songs.length > 1) {
      do { nextIndex = Math.floor(Math.random() * songs.length); }
      while (nextIndex === index);
    }
    loadSong(nextIndex);
    playSong();
  }

  function previousSong() {
    if (!songs.length) return;
    if (audio.currentTime > 3) {
      audio.currentTime = 0;
      return;
    }
    loadSong(index - 1);
    playSong();
  }

  function updateModes() {
    $('shuffle').classList.toggle('on', shuffle);
    $('shuffle').setAttribute('aria-pressed', String(shuffle));
    $('repeat').classList.toggle('on', repeat !== 'off');
    $('repeat').dataset.mode = repeat;
    $('repeat').setAttribute('aria-label', `Repeat ${repeat}`);
    $('repeat').setAttribute('aria-pressed', String(repeat !== 'off'));
  }

  function setVolume(value) {
    const nextValue = Math.max(0, Math.min(1, Number(value) || 0));
    audio.volume = nextValue;
    volume.value = String(nextValue);
    setRangeFill(volume, nextValue * 100);
    if (nextValue > 0) lastVolume = nextValue;
    savePrefs();
  }

  function makeSong(file, id) {
    const base = file.name.replace(/\.[^.]+$/, '').replace(/_+/g, ' ').trim();
    let artist = 'Unknown Artist';
    let title = base || 'Untitled';
    if (base.includes(' - ')) {
      const parts = base.split(' - ');
      artist = parts.shift().trim() || artist;
      title = parts.join(' - ').trim() || title;
    }
    let hue = 0;
    for (const char of base) hue = (hue * 31 + char.charCodeAt(0)) % 360;
    return {
      key: `user:${id}`,
      id,
      title,
      artist,
      src: URL.createObjectURL(file),
      color: `hsl(${hue} 70% 58%)`,
      removable: true
    };
  }

  function openDatabase() {
    return new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) {
        reject(new Error('Browser storage is not available.'));
        return;
      }
      const request = indexedDB.open(DB_NAME, 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id', autoIncrement: true });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error('Could not open song storage.'));
    });
  }

  async function databaseRequest(mode, operation) {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, mode);
      const request = operation(transaction.objectStore(STORE_NAME));
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
      transaction.oncomplete = () => db.close();
      transaction.onerror = () => {
        db.close();
        reject(transaction.error || new Error('Song storage failed.'));
      };
    });
  }

  function isAudioFile(file) {
    return file.type.startsWith('audio/') ||
      /\.(mp3|wav|m4a|ogg|flac|aac|opus|webm)$/i.test(file.name);
  }

  async function addFiles(fileList) {
    const files = Array.from(fileList || []).filter(isAudioFile);
    if (!files.length) {
      showStatus('No supported audio files were selected.', 'error');
      return;
    }

    let added = 0;
    for (const file of files) {
      try {
        const id = await databaseRequest('readwrite', store => store.add({
          name: file.name,
          blob: file,
          addedAt: Date.now()
        }));
        songs.push(makeSong(file, id));
        added++;
      } catch (error) {
        showStatus('Could not save songs in this browser. Check storage permission or available space.', 'error');
        break;
      }
    }

    if (added) {
      renderList();
      showStatus(`${added} song${added === 1 ? '' : 's'} added to your library.`, 'success');
      if (songs.length === added) loadSong(0, { keepStatus: true });
      savePrefs();
    }
  }

  async function removeSong(songIndex) {
    const song = songs[songIndex];
    if (!song || !song.removable) return;

    const wasCurrent = songIndex === index;
    const wasPlaying = !audio.paused;
    try {
      await databaseRequest('readwrite', store => store.delete(song.id));
    } catch (_) {
      showStatus('Could not remove this song from saved storage.', 'error');
      return;
    }

    URL.revokeObjectURL(song.src);
    songs.splice(songIndex, 1);

    if (!songs.length) {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
      index = 0;
      titleEl.textContent = 'No songs';
      artistEl.textContent = 'Add some below';
      currentEl.textContent = '0:00';
      durationEl.textContent = '0:00';
      progress.value = 0;
      setRangeFill(progress, 0);
      renderList();
    } else if (wasCurrent) {
      loadSong(Math.min(songIndex, songs.length - 1));
      if (wasPlaying) playSong();
    } else {
      if (songIndex < index) index--;
      renderList();
    }
    showStatus('Song removed from your library.', 'success');
    savePrefs();
  }

  $('play').addEventListener('click', togglePlayback);
  $('next').addEventListener('click', nextSong);
  $('prev').addEventListener('click', previousSong);

  audio.addEventListener('play', () => {
    deck.classList.add('playing');
    showStatus('');
  });
  audio.addEventListener('pause', () => {
    deck.classList.remove('playing');
    savePrefs();
  });
  audio.addEventListener('loadedmetadata', () => {
    durationEl.textContent = formatTime(audio.duration);
    if (Number.isFinite(audio.duration) && audio.duration > 0) {
      progress.value = String((audio.currentTime / audio.duration) * 100);
    }
  });
  audio.addEventListener('timeupdate', () => {
    if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;
    const percent = (audio.currentTime / audio.duration) * 100;
    progress.value = String(percent);
    setRangeFill(progress, percent);
    currentEl.textContent = formatTime(audio.currentTime);
  });
  audio.addEventListener('ended', () => {
    if (repeat === 'one') {
      audio.currentTime = 0;
      playSong();
      return;
    }
    const isLast = index === songs.length - 1;
    if (autoplay.checked && (repeat === 'all' || shuffle || !isLast)) {
      nextSong();
    } else {
      audio.currentTime = 0;
      progress.value = '0';
      setRangeFill(progress, 0);
      currentEl.textContent = '0:00';
      savePrefs();
    }
  });
  audio.addEventListener('error', () => {
    if (audio.src) showStatus('Unable to load this track. Check that the audio file exists and is supported.', 'error');
  });

  progress.addEventListener('pointerdown', () => { seekWasPlaying = !audio.paused; });
  progress.addEventListener('input', () => {
    const percent = Number(progress.value);
    setRangeFill(progress, percent);
    if (Number.isFinite(audio.duration) && audio.duration > 0) {
      audio.currentTime = (percent / 100) * audio.duration;
    }
  });
  progress.addEventListener('change', () => {
    if (seekWasPlaying) playSong();
    seekWasPlaying = false;
  });

  volume.addEventListener('input', () => setVolume(volume.value));
  $('shuffle').addEventListener('click', () => {
    shuffle = !shuffle;
    updateModes();
    savePrefs();
  });
  $('repeat').addEventListener('click', () => {
    repeat = repeat === 'off' ? 'all' : repeat === 'all' ? 'one' : 'off';
    updateModes();
    savePrefs();
  });
  $('search').addEventListener('input', event => {
    query = event.target.value.trim().toLowerCase();
    renderList();
  });
  autoplay.addEventListener('change', savePrefs);
  $('files').addEventListener('change', event => {
    addFiles(event.target.files);
    event.target.value = '';
  });
  $('folder').addEventListener('change', event => {
    addFiles(event.target.files);
    event.target.value = '';
  });

  document.addEventListener('dragover', event => event.preventDefault());
  document.addEventListener('drop', event => {
    event.preventDefault();
    if (event.dataTransfer?.files?.length) addFiles(event.dataTransfer.files);
  });

  document.addEventListener('keydown', event => {
    const target = event.target;
    if (target instanceof HTMLElement &&
        (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON'].includes(target.tagName))) return;
    if (event.metaKey || event.ctrlKey || event.altKey) return;

    switch (event.code) {
      case 'Space':
        event.preventDefault();
        togglePlayback();
        break;
      case 'ArrowRight':
        if (Number.isFinite(audio.duration)) audio.currentTime = Math.min(audio.duration, audio.currentTime + 5);
        break;
      case 'ArrowLeft':
        audio.currentTime = Math.max(0, audio.currentTime - 5);
        break;
      case 'ArrowUp':
        event.preventDefault();
        setVolume(audio.volume + 0.05);
        break;
      case 'ArrowDown':
        event.preventDefault();
        setVolume(audio.volume - 0.05);
        break;
      case 'KeyN': nextSong(); break;
      case 'KeyP': previousSong(); break;
      case 'KeyS': $('shuffle').click(); break;
      case 'KeyR': $('repeat').click(); break;
      case 'KeyM': setVolume(audio.volume > 0 ? 0 : lastVolume); break;
    }
  });

  if ('mediaSession' in navigator && navigator.mediaSession.setActionHandler) {
    try {
      navigator.mediaSession.setActionHandler('play', playSong);
      navigator.mediaSession.setActionHandler('pause', pauseSong);
      navigator.mediaSession.setActionHandler('previoustrack', previousSong);
      navigator.mediaSession.setActionHandler('nexttrack', nextSong);
    } catch (_) {}
  }

  window.addEventListener('pagehide', savePrefs);

  async function restoreLibrary() {
    const savedKey = prefs.currentKey;
    try {
      const savedSongs = await databaseRequest('readonly', store => store.getAll());
      savedSongs.forEach(record => {
        if (record.blob) {
          const file = new File([record.blob], record.name || 'audio-file', {
            type: record.blob.type || 'audio/mpeg'
          });
          songs.push(makeSong(file, record.id));
        }
      });
    } catch (_) {
      showStatus('Browser storage is unavailable. Built-in playlist is still ready.', 'info');
    }

    const savedVolume = Number(prefs.volume);
    audio.volume = Number.isFinite(savedVolume) ? Math.max(0, Math.min(1, savedVolume)) : 0.7;
    volume.value = String(audio.volume);
    setRangeFill(volume, audio.volume * 100);
    if (audio.volume > 0) lastVolume = audio.volume;
    shuffle = Boolean(prefs.shuffle);
    repeat = ['off', 'all', 'one'].includes(prefs.repeat) ? prefs.repeat : 'off';
    autoplay.checked = prefs.autoplay !== false;
    updateModes();

    renderList();
    if (songs.length) {
      const savedIndex = savedKey ? songs.findIndex(song => song.key === savedKey) : -1;
      const startIndex = savedIndex >= 0 ? savedIndex : 0;
      const savedTime = Number(prefs.currentTime);
      if (savedIndex >= 0 && Number.isFinite(savedTime) && savedTime > 0) {
        audio.addEventListener('loadedmetadata', () => {
          if (Number.isFinite(audio.duration)) {
            audio.currentTime = Math.min(savedTime, Math.max(0, audio.duration - 0.5));
          }
        }, { once: true });
      }
      loadSong(startIndex);
    } else {
      titleEl.textContent = 'No songs';
      artistEl.textContent = 'Add some below';
      renderList();
    }
  }

  restoreLibrary();
})();
