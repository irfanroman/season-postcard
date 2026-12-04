// Application controller:
// - Starts in Summer (Musim Panas) and progresses naturally across seasons over time
// - Syncs semi-realistic pixel-art lake/fish splashes with NostalgicAudio
// - Persists user sleep preferences (music/nature volume, cycle pace, screen dimmer) in localStorage

(() => {
  const STORAGE_KEY = 'seasonal-postcard-sleep-prefs-v1';
  const CAPTIONS = [
    'sore musim panas — berayun & memancing tenang di danau',
    'senja musim gugur — buku, teh hangat & langkah pelan',
    'hening musim dingin — lentera hangat menerangi salju',
    'embun musim semi — payung sakura & perahu dayung pagi'
  ];

  const canvas = document.getElementById('postcard');
  const ctx = canvas.getContext('2d');

  const unlockPill = document.getElementById('unlock-pill');
  const playToggle = document.getElementById('play-toggle');
  const eqBars = document.getElementById('eq-bars');
  const nowPlayingShort = document.getElementById('now-playing-short');
  const seasonCaption = document.getElementById('season-caption');

  const mixerToggle = document.getElementById('mixer-toggle');
  const sleepDrawer = document.getElementById('sleep-drawer');
  const closeDrawer = document.getElementById('close-drawer');
  const drawerSongTitle = document.getElementById('drawer-song-title');
  const drawerSongSub = document.getElementById('drawer-song-sub');

  const musicVolInput = document.getElementById('music-vol');
  const musicVolVal = document.getElementById('music-vol-val');
  const natureVolInput = document.getElementById('nature-vol');
  const natureVolVal = document.getElementById('nature-vol-val');
  const dimmerInput = document.getElementById('dimmer-range');
  const dimmerVal = document.getElementById('dimmer-val');
  const nightVeil = document.getElementById('night-veil');

  const paceButtons = document.querySelectorAll('.pace-btn');
  const seasonChips = document.querySelectorAll('.season-chip');
  const yearProgress = document.getElementById('year-progress');
  const fullscreenBtn = document.getElementById('fullscreen-btn');

  // State: starts at 0.0 = Musim Panas (Summer)!
  let seasonPos = 0.0;
  let manualTargetPos = null;
  let secondsPerSeason = 42; // Default: smooth 42s per season (~2m48s full year cycle)
  let dimmerPercent = 0;

  // Load saved preferences from localStorage (works on HP & Desktop without any server/port!)
  function loadPrefs() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const prefs = JSON.parse(raw);
      if (typeof prefs.musicVol === 'number') {
        musicVolInput.value = String(prefs.musicVol);
        musicVolVal.textContent = prefs.musicVol + '%';
        NostalgicAudio.setMusicVolume(prefs.musicVol / 100);
      }
      if (typeof prefs.natureVol === 'number') {
        natureVolInput.value = String(prefs.natureVol);
        natureVolVal.textContent = prefs.natureVol + '%';
        NostalgicAudio.setNatureVolume(prefs.natureVol / 100);
      }
      if (typeof prefs.dimmer === 'number') {
        dimmerPercent = prefs.dimmer;
        dimmerInput.value = String(dimmerPercent);
        dimmerVal.textContent = dimmerPercent + '%';
        nightVeil.style.opacity = String(dimmerPercent / 100);
      }
      if (typeof prefs.pace === 'number' && [0, 42, 120].includes(prefs.pace)) {
        secondsPerSeason = prefs.pace;
        paceButtons.forEach(btn => {
          btn.classList.toggle('active', Number(btn.dataset.pace) === secondsPerSeason);
        });
      }
      if (secondsPerSeason === 0 && typeof prefs.lockedSeason === 'number') {
        seasonPos = ((prefs.lockedSeason % 4) + 4) % 4;
      }
    } catch { /* Ignore storage restrictions */ }
  }

  function savePrefs() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        musicVol: Number(musicVolInput.value),
        natureVol: Number(natureVolInput.value),
        dimmer: dimmerPercent,
        pace: secondsPerSeason,
        lockedSeason: Math.round(seasonPos) % 4
      }));
    } catch { /* Ignore */ }
  }

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(320, Math.floor(window.innerWidth * dpr));
    const h = Math.max(240, Math.floor(window.innerHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  // Connect jumping fish water splashes to soft soothing audio droplets!
  PostcardScene.setFishSplashCallback((scale, isLanding) => {
    NostalgicAudio.playFishSplash(scale, isLanding);
  });

  // Clicking on the lake canvas triggers a joyful extra fish jump!
  canvas.addEventListener('pointerdown', (e) => {
    if (!sleepDrawer.hidden && !sleepDrawer.contains(e.target)) {
      toggleDrawer(false);
      return;
    }
    const ny = e.clientY / Math.max(1, window.innerHeight);
    if (ny > 0.36 && ny < 0.82) {
      PostcardScene.triggerManualFishJump();
    }
  });

  // Sync UI with NostalgicAudio state
  function renderAudioUI(state) {
    unlockPill.hidden = !(state.wanted && !state.unlocked);
    playToggle.setAttribute('aria-pressed', String(state.wanted));
    eqBars.classList.toggle('playing', state.playing);
    nowPlayingShort.textContent = state.wanted ? state.songTitle : 'Musik Dijeda';
    drawerSongTitle.textContent = state.songTitle;
    drawerSongSub.textContent = state.songSubtitle;
  }

  NostalgicAudio.onStateChange(renderAudioUI);
  renderAudioUI(NostalgicAudio.getState());

  unlockPill.addEventListener('click', () => {
    NostalgicAudio.unlockAndPlay();
  });

  playToggle.addEventListener('click', () => {
    const cur = NostalgicAudio.getState();
    if (cur.wanted && !cur.unlocked) {
      NostalgicAudio.unlockAndPlay();
    } else {
      NostalgicAudio.setPlaying(!cur.wanted);
    }
  });

  function toggleDrawer(open) {
    sleepDrawer.hidden = !open;
    mixerToggle.setAttribute('aria-expanded', String(open));
  }

  mixerToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleDrawer(sleepDrawer.hidden);
  });
  closeDrawer.addEventListener('click', () => toggleDrawer(false));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !sleepDrawer.hidden) toggleDrawer(false);
  });

  // Sliders
  musicVolInput.addEventListener('input', () => {
    const v = Number(musicVolInput.value);
    musicVolVal.textContent = v + '%';
    NostalgicAudio.setMusicVolume(v / 100);
    savePrefs();
  });

  natureVolInput.addEventListener('input', () => {
    const v = Number(natureVolInput.value);
    natureVolVal.textContent = v + '%';
    NostalgicAudio.setNatureVolume(v / 100);
    savePrefs();
  });

  dimmerInput.addEventListener('input', () => {
    dimmerPercent = Number(dimmerInput.value);
    dimmerVal.textContent = dimmerPercent + '%';
    nightVeil.style.opacity = String(dimmerPercent / 100);
    savePrefs();
  });

  // Season Auto-Cycle Pace selector
  paceButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      secondsPerSeason = Number(btn.dataset.pace);
      paceButtons.forEach(b => b.classList.toggle('active', b === btn));
      savePrefs();
    });
  });

  // Season Chips: glide smoothly into selected season
  seasonChips.forEach(chip => {
    chip.addEventListener('click', () => {
      const targetIdx = Number(chip.dataset.index);
      manualTargetPos = targetIdx + 0.02;
      savePrefs();
    });
  });

  // Fullscreen support
  fullscreenBtn.hidden = !document.documentElement.requestFullscreen;
  fullscreenBtn.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch { /* Ignore browser restriction */ }
  });

  // Gentle auto-idle HUD dimming so the pixel art fills the room peacefully
  let idleTimer = null;
  function wakeHud() {
    document.body.classList.remove('idle');
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => {
      if (sleepDrawer.hidden) document.body.classList.add('idle');
    }, 5200);
  }
  for (const evt of ['pointermove', 'pointerdown', 'touchstart', 'keydown']) {
    document.addEventListener(evt, wakeHud, { passive: true });
  }

  let activeUiSeason = -1;
  function syncSeasonUI() {
    const wrapped = ((seasonPos % 4) + 4) % 4;
    const idx = Math.floor(wrapped + 0.22) % 4;
    if (idx !== activeUiSeason) {
      activeUiSeason = idx;
      seasonChips.forEach(c => c.classList.toggle('active', Number(c.dataset.index) === idx));
      seasonCaption.textContent = CAPTIONS[idx];
    }
    yearProgress.style.width = ((wrapped / 4) * 100).toFixed(2) + '%';
  }

  loadPrefs();
  wakeHud();

  // Main 60fps animation & continuous time-progression loop
  let totalTime = 0;
  let lastNow = null;

  function frame(now) {
    if (lastNow === null) lastNow = now;
    const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
    lastNow = now;
    totalTime += dt;

    if (manualTargetPos !== null) {
      // Shortest forward/backward smooth glide around the 4-season ring
      let diff = manualTargetPos - (seasonPos % 4);
      if (diff > 2) diff -= 4;
      if (diff < -2) diff += 4;
      if (Math.abs(diff) < 0.008) {
        seasonPos = ((manualTargetPos % 4) + 4) % 4;
        manualTargetPos = null;
      } else {
        seasonPos = (((seasonPos + diff * Math.min(1, dt * 2.8)) % 4) + 4) % 4;
      }
    } else if (secondsPerSeason > 0) {
      seasonPos = (seasonPos + dt / secondsPerSeason) % 4;
    }

    syncSeasonUI();
    NostalgicAudio.updateSeason(seasonPos);
    PostcardScene.renderFrame(ctx, canvas.width, canvas.height, totalTime, dt, seasonPos);

    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
})();
