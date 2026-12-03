const seasons={
 summer:{name:'Hari-hari yang hangat.',desc:'Anak-anak saling mengoper bola di rumput dekat ayunan.',caption:'angin pelan di tepi danau',weather:'22° · CERAH',icon:'☀',song:'Sunset Lover',artist:'Petit Biscuit · 2015',query:'Sunset Lover Petit Biscuit',sky:'#8dc4d2',sun:'#f9d477',far:'#527d75',hill:'#426655',tree:'#294a3f',trunk:'#604b37',water:'#457d91',shore:'#d7c89a',accent:'#f1cd76',weatherKind:'sun'},
 autumn:{name:'Daun-daun mulai pulang.',desc:'Dari ayunan, seorang pemuda mengikuti perahu dengan matanya. Ke mana ia ingin pergi?',caption:'daun jatuh satu per satu',weather:'16° · BERANGIN',icon:'✳',song:'Autumn Leaves',artist:'Bill Evans · 1959',query:'Autumn Leaves Bill Evans',sky:'#b8836e',sun:'#f6c27a',far:'#776354',hill:'#655044',tree:'#594032',trunk:'#51372b',water:'#55747b',shore:'#c98953',accent:'#df9861',weatherKind:'leaf'},
 spring:{name:'Semua mulai tumbuh lagi.',desc:'Berdua di ayunan, mereka melihat perahu melintas di antara kelopak bunga.',caption:'pagi yang harum setelah hujan',weather:'18° · SEGAR',icon:'✿',song:'Cherry Blossom',artist:'Kacey Musgraves · 2021',query:'Cherry Blossom Kacey Musgraves',sky:'#a3cfce',sun:'#f7dd91',far:'#73947d',hill:'#6d9773',tree:'#426751',trunk:'#65503c',water:'#6293a0',shore:'#b7c991',accent:'#e6a6b2',weatherKind:'flower'},
 winter:{name:'Dunia melambat sebentar.',desc:'Anak dan orang tuanya menuju ayunan. Di atas danau beku, para skater meluncur.',caption:'sunyi putih di tepi danau',weather:'−4° · BERSALJU',icon:'❄',song:'Snowfall',artist:'Øneheart & reidenshi · 2022',query:'Snowfall oneheart reidenshi',sky:'#91b4c8',sun:'#e1edf0',far:'#627f91',hill:'#405a6c',tree:'#263d4a',trunk:'#39444a',water:'#466d82',shore:'#e1edf0',accent:'#a9d5ec',weatherKind:'snow'}
};
const canvas = document.querySelector('#landscape');
const context = canvas.getContext('2d');
const buttons = document.querySelectorAll('.season');
const mobileSeason = document.querySelector('#mobile-season');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let current = 'winter';
const spotifyTracks = {
  summer: '0hNduWmlWmEmuwEFcYvRu1',
  autumn: '2QcyzvW8Wzk4sdwGR3FZKc',
  spring: '3PT3dmokgfqJSsZxv4Njw5',
  winter: '4xF4ZBGPZKxECeDFrqSAG4'
};
const spotifyPlayer = document.querySelector('#spotify-player');
const customTracks = {};
try {
  const saved = JSON.parse(localStorage.getItem('seasonal-tracks') || '{}');
  for (const key of Object.keys(spotifyTracks)) {
    if (typeof saved?.[key] === 'string' && /^[a-zA-Z0-9]{22}$/.test(saved[key])) {
      customTracks[key] = saved[key];
    }
  }
} catch { /* Storage may be unavailable or contain an invalid saved value. */ }
let loadedTrack = null;
let lastFrame = -Infinity;
let visitStart = performance.now();

function setSeason(key) {
  if (key !== current) visitStart = performance.now();
  current = key;
  mobileSeason.value = key;
  const season = seasons[key];
  for (const button of buttons) {
    const selected = button.dataset.season === key;
    button.classList.toggle('active', selected);
    button.setAttribute('aria-pressed', selected);
    button.style.setProperty('--accent', seasons[button.dataset.season].accent);
  }
  document.querySelector('#headline').textContent = season.name;
  document.querySelector('#description').textContent = season.desc;
  document.querySelector('#scene-caption').textContent = season.caption;
  document.querySelector('#stamp-weather').textContent = season.weather;
  document.querySelector('#stamp-icon').textContent = season.icon;
  document.querySelector('#song-title').textContent = customTracks[key] ? 'Lagu pilihanmu' : season.song;
  document.querySelector('#song-artist').textContent = customTracks[key] ? 'Detail lagu ada di pemutar Spotify' : season.artist;
  const track = customTracks[key] || spotifyTracks[key];
  document.querySelector('#edit-season').textContent = document.querySelector('[data-season="' + key + '"] .season-name').textContent;
  document.querySelector('#song-url').value = customTracks[key] ? 'https://open.spotify.com/track/' + track : '';
  document.querySelector('#song-feedback').textContent = '';
  document.querySelector('#listen').href = 'https://open.spotify.com/track/' + track;
  if (loadedTrack !== track) {
    spotifyPlayer.title = customTracks[key] ? 'Spotify — lagu pilihanmu' : 'Spotify — ' + season.song;
    spotifyPlayer.src = 'https://open.spotify.com/embed/track/' + track + '?theme=0';
    loadedTrack = track;
  }
  canvas.setAttribute('aria-label', season.desc);
  Lakeside.draw(context, current, reducedMotion.matches ? 8 : (performance.now() - visitStart) / 1000);
}

function animate(now) {
  if (!reducedMotion.matches && now - lastFrame >= 1000 / 24) {
    Lakeside.draw(context, current, Math.max(0, now - visitStart) / 1000);
    lastFrame = now;
  }
  requestAnimationFrame(animate);
}

for (const button of buttons) {
  button.addEventListener('click', () => setSeason(button.dataset.season));
}
mobileSeason.addEventListener('change', () => setSeason(mobileSeason.value));

const drawer = document.querySelector('#music-drawer');
const musicButton = document.querySelector('#sound');
function showMusic(open, restoreFocus = true) {
  drawer.hidden = !open;
  musicButton.setAttribute('aria-expanded', String(open));
  if (open) document.querySelector('#close-music').focus();
  else if (restoreFocus) musicButton.focus();
}
musicButton.addEventListener('click', () => showMusic(drawer.hidden));
document.querySelector('#close-music').addEventListener('click', () => showMusic(false));
document.addEventListener('click', event => {
  if (drawer.hidden || drawer.contains(event.target) || musicButton.contains(event.target)) return;
  showMusic(false, drawer.contains(document.activeElement));
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !drawer.hidden) showMusic(false);
});

const usesProjectStorage = location.origin === 'http://127.0.0.1:4173';
const saveButtons = document.querySelectorAll('#song-form button');

function applySavedChoices(choices) {
  for (const key of Object.keys(spotifyTracks)) {
    delete customTracks[key];
    if (typeof choices[key] === 'string' && /^[a-zA-Z0-9]{22}$/.test(choices[key])) {
      customTracks[key] = choices[key];
    }
  }
  try {
    localStorage.setItem('seasonal-tracks', JSON.stringify(customTracks));
  } catch { /* The server remains the durable source of truth. */ }
}

async function saveChoices(track, message) {
  const season = current;
  if (!usesProjectStorage) {
    document.querySelector('#song-feedback').textContent = 'Buka versi penyimpanan permanen lewat tautan di bawah.';
    return;
  }
  saveButtons.forEach(button => button.disabled = true);
  document.querySelector('#song-feedback').textContent = 'Menyimpan…';
  try {
    const response = await fetch('/api/music', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ season, track }),
      signal: AbortSignal.timeout(5000)
    });
    if (!response.ok) throw new Error('Save failed');
    applySavedChoices(await response.json());
    setSeason(current);
    document.querySelector('#song-feedback').textContent = message;
  } catch {
    document.querySelector('#song-feedback').textContent = 'Belum tersimpan. Jalankan Start-Website.ps1 lalu coba simpan lagi.';
  } finally {
    saveButtons.forEach(button => button.disabled = false);
  }
}

async function loadProjectChoices() {
  if (!usesProjectStorage) {
    const link = document.createElement('a');
    link.href = 'http://127.0.0.1:4173';
    link.textContent = 'Buka website dengan penyimpanan permanen ↗';
    link.className = 'storage-link';
    document.querySelector('#song-form').append(link);
    return;
  }
  saveButtons.forEach(button => button.disabled = true);
  try {
    const response = await fetch('/api/music', { cache: 'no-store', signal: AbortSignal.timeout(5000) });
    if (!response.ok) throw new Error('Load failed');
    applySavedChoices(await response.json());
    setSeason(current);
  } catch {
    document.querySelector('#song-feedback').textContent = 'Pilihan tersimpan belum bisa dimuat. Coba refresh setelah server berjalan.';
  } finally {
    saveButtons.forEach(button => button.disabled = false);
  }
}

function parseTrack(value) {
  const uri = /^spotify:track:([a-zA-Z0-9]{22})$/.exec(value);
  if (uri) return uri[1];
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.hostname !== 'open.spotify.com') return null;
    return /^\/(?:intl-[a-zA-Z-]+\/)?track\/([a-zA-Z0-9]{22})\/?$/.exec(url.pathname)?.[1] || null;
  } catch { return null; }
}

document.querySelector('#song-form').addEventListener('submit', event => {
  event.preventDefault();
  const track = parseTrack(document.querySelector('#song-url').value.trim());
  if (!track) {
    document.querySelector('#song-feedback').textContent = 'Gunakan tautan lagu open.spotify.com/track/… dari Share → Copy song link di Spotify.';
    return;
  }
  saveChoices(track, 'Lagu tersimpan di proyek dan tersedia saat sesi berikutnya.');
});
document.querySelector('#reset-song').addEventListener('click', () => {
  saveChoices(null, 'Lagu bawaan dipulihkan dan disimpan.');
});

const fullscreenButton = document.querySelector('#fullscreen');
fullscreenButton.hidden = !document.documentElement.requestFullscreen;
fullscreenButton.addEventListener('click', async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
    document.querySelector('#screen-feedback').textContent = '';
  } catch {
    document.querySelector('#screen-feedback').textContent = 'Layar penuh dibatasi browser. Kamu bisa memakai F11.';
  }
});
document.addEventListener('fullscreenchange', () => {
  fullscreenButton.querySelector('span').textContent = document.fullscreenElement ? 'KELUAR' : 'LAYAR PENUH';
});
const seasonToggle = document.querySelector('#season-toggle');
function toggleSeasons(open) {
  seasonControls.classList.toggle('open', open);
  seasonToggle.setAttribute('aria-expanded', String(open));
}
seasonToggle.addEventListener('click', () => toggleSeasons(!seasonControls.classList.contains('open')));
document.addEventListener('click', event => {
  if (seasonControls.classList.contains('open') &&
      !seasonControls.contains(event.target) && !seasonToggle.contains(event.target)) toggleSeasons(false);
});
buttons.forEach(button => button.addEventListener('click', () => toggleSeasons(false)));
let controlsTimer;
const seasonControls = document.querySelector('.seasons');
function showSeasonControls() {
  seasonControls.classList.remove('idle');
  clearTimeout(controlsTimer);
  controlsTimer = setTimeout(() => seasonControls.classList.add('idle'), 3200);
}
for (const eventName of ['pointermove', 'pointerdown', 'keydown', 'touchstart']) {
  document.addEventListener(eventName, showSeasonControls, {passive: true});
}
showSeasonControls();
setSeason(current);
requestAnimationFrame(animate);

loadProjectChoices();




