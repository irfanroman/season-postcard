// Nostalgic Sleep Music & Seasonal Nature Soundscape Engine (100% original Web Audio synthesis).
// Designed for uninterrupted, deeply soothing playback as long as the browser remains open:
// - Studio-style Felt Piano, Music Box / Celesta, Nylon Guitar Harmonics, Rhodes & Warm Analog Pad
// - Lush 3.8-second stereo ConvolverNode reverb + subtle vintage tape warmth
// - 4 distinct nostalgic seasonal lullabies that crossfade seamlessly as seasons evolve
// - Unthrottled inline Web Worker scheduler + HTML5 <audio> MediaSession keep-alive watchdog

const NostalgicAudio = (() => {
  // MIDI note to frequency (A4 = 432 Hz slightly warm tuning for extra sleep relaxation!)
  function midiToFreq(midi) {
    return 432 * Math.pow(2, (midi - 69) / 12);
  }

  // Four deeply nostalgic seasonal compositions:
  // 0 = Summer (Panas), 1 = Autumn (Gugur), 2 = Winter (Dingin), 3 = Spring (Semi)
  const SONGS = [
    {
      id: 'summer',
      title: 'Senja di Tepi Danau',
      subtitle: 'Felt Piano & Nylon Harmonics · 56 BPM',
      bpm: 56,
      leadVoice: 'felt',
      accentVoice: 'harp',
      padCutoff: 620,
      // Nostalgic F major / D minor sunset progression (with bittersweet Bbm6 minor-plagal cadence!)
      chords: [
        { bass: 41, notes: [53, 57, 60, 64, 67], melody: [72, null, 69, 67, 64, null, 65, 69] }, // Fmaj9
        { bass: 40, notes: [52, 55, 59, 62, 67], melody: [67, null, 64, null, 62, 64, 59, null] }, // Em7
        { bass: 38, notes: [50, 53, 57, 60, 64], melody: [65, null, 64, 60, 57, null, 60, 62] }, // Dm9
        { bass: 46, notes: [46, 53, 57, 62, 65], melody: [64, null, 62, null, 60, 57, 58, null] }, // Bbmaj7
        { bass: 48, notes: [53, 57, 60, 64, 69], melody: [69, null, 72, 74, 72, null, 69, 65] }, // Fmaj13/C
        { bass: 45, notes: [52, 57, 60, 64, 67], melody: [67, null, 64, 60, 62, null, 64, null] }, // Am7
        { bass: 43, notes: [50, 55, 58, 62, 65], melody: [65, 64, 62, null, 58, null, 60, 62] }, // Gm9
        { bass: 46, notes: [46, 53, 56, 60, 65], melody: [60, null, 56, null, 58, 60, 57, null] }  // Bbm6
      ]
    },
    {
      id: 'autumn',
      title: 'Surat Bulan Oktober',
      subtitle: 'Warm Rhodes & Mellow Piano · 52 BPM',
      bpm: 52,
      leadVoice: 'rhodes',
      accentVoice: 'felt',
      padCutoff: 520,
      // Wistful golden-hour A minor9 / Fmaj7 / Cmaj9 ballad
      chords: [
        { bass: 45, notes: [52, 57, 60, 64, 67], melody: [69, null, 67, 64, 60, null, 62, 64] }, // Am9
        { bass: 41, notes: [53, 57, 60, 64, 69], melody: [65, null, 64, null, 60, 57, 60, null] }, // Fmaj7
        { bass: 48, notes: [52, 55, 59, 62, 67], melody: [67, null, 64, 62, 59, null, 60, 64] }, // Cmaj9
        { bass: 40, notes: [52, 55, 59, 64, 67], melody: [62, null, 59, null, 55, 59, 62, null] }, // Em7
        { bass: 38, notes: [50, 53, 57, 60, 64], melody: [65, null, 69, 67, 64, null, 60, 62] }, // Dm9
        { bass: 43, notes: [50, 53, 57, 60, 64], melody: [64, null, 62, 60, 59, null, 57, null] }, // G13sus4
        { bass: 48, notes: [52, 55, 59, 64, 67], melody: [60, null, 64, null, 67, 64, 59, null] }, // Cmaj7
        { bass: 40, notes: [52, 57, 59, 64, 66], melody: [59, null, 57, null, 56, null, 52, null] }  // E7sus4 -> E
      ]
    },
    {
      id: 'winter',
      title: 'Malam Salju Pertama',
      subtitle: 'Music Box & Hushed Lullaby · 48 BPM',
      bpm: 48,
      leadVoice: 'celesta',
      accentVoice: 'felt',
      padCutoff: 440,
      // Deeply peaceful hushed midnight lullaby in D major
      chords: [
        { bass: 38, notes: [50, 54, 57, 61, 64], melody: [74, null, 73, 69, 66, null, null, 69] }, // Dmaj9
        { bass: 47, notes: [47, 54, 57, 61, 66], melody: [73, null, 69, null, 66, 64, 62, null] }, // Bm9
        { bass: 43, notes: [50, 55, 59, 62, 66], melody: [71, null, 69, 66, 62, null, 66, 69] }, // Gmaj7
        { bass: 43, notes: [50, 55, 58, 62, 64], melody: [67, null, 64, null, 62, 58, 62, null] }, // Gm6
        { bass: 42, notes: [50, 54, 57, 62, 66], melody: [66, null, 69, 74, 73, null, 69, null] }, // D/F#
        { bass: 40, notes: [52, 55, 59, 62, 66], melody: [67, null, 66, 64, 62, null, 59, null] }, // Em9
        { bass: 45, notes: [52, 57, 62, 64, 69], melody: [64, null, 62, null, 61, null, 57, null] }, // Asus4 -> A
        { bass: 38, notes: [50, 54, 57, 61, 66], melody: [62, null, 57, null, 54, null, null, null] } // Dmaj7
      ]
    },
    {
      id: 'spring',
      title: 'Kelopak Pagi Itu',
      subtitle: 'Tender Piano & Morning Harp · 58 BPM',
      bpm: 58,
      leadVoice: 'felt',
      accentVoice: 'celesta',
      padCutoff: 680,
      // Hopeful, gentle childhood spring morning in G major
      chords: [
        { bass: 43, notes: [50, 55, 59, 62, 66], melody: [71, null, 74, 71, 69, null, 67, 69] }, // Gmaj9
        { bass: 47, notes: [50, 54, 59, 62, 66], melody: [71, null, 66, null, 62, 66, 69, null] }, // Bm7
        { bass: 48, notes: [52, 55, 59, 62, 67], melody: [67, null, 71, 69, 67, null, 64, 62] }, // Cmaj9
        { bass: 45, notes: [52, 55, 60, 64, 67], melody: [64, null, 67, null, 69, 67, 62, null] }, // Am7
        { bass: 40, notes: [52, 55, 59, 62, 66], melody: [67, null, 66, 62, 59, null, 62, 64] }, // Em9
        { bass: 47, notes: [50, 54, 57, 62, 66], melody: [66, null, 64, 62, 59, null, 62, null] }, // Bm7
        { bass: 48, notes: [52, 55, 59, 64, 67], melody: [64, null, 67, null, 69, 67, 64, null] }, // Cmaj7
        { bass: 48, notes: [48, 55, 58, 63, 67], melody: [63, null, 62, null, 60, 58, 59, null] }  // Cm6 -> G
      ]
    }
  ];

  let ctx = null;
  let masterGain = null;
  let musicBus = null;
  let natureBus = null;
  let reverbBus = null;
  let warmToneFilter = null;
  let noiseBuffer = null;

  // Nature continuous sub-layers crossfaded smoothly by season
  let waterGain = null;
  let breezeGain = null;
  let breezeFilter = null;
  let winterHowlGain = null;

  // Scheduler & keep-alive state
  let worker = null;
  let keepAliveAudio = null;
  let wakeLock = null;

  let isPlaying = true; // Active by default; unlocks automatically on first gesture if browser suspends
  let musicVolume = 0.78;
  let natureVolume = 0.58;
  let activeSeasonIdx = 0; // 0:Summer, 1:Autumn, 2:Winter, 3:Spring
  let seasonWeights = [1, 0, 0, 0];

  let nextStepTime = 0;
  let stepIndex = 0; // 0..7 eighth-note steps per bar
  let chordIndex = 0;
  let phraseCycle = 0;
  let stateListeners = [];

  function notifyListeners() {
    const state = getState();
    for (const fn of stateListeners) fn(state);
  }

  function onStateChange(fn) {
    stateListeners.push(fn);
  }

  function getState() {
    const song = SONGS[activeSeasonIdx] || SONGS[0];
    return {
      playing: isPlaying && ctx?.state === 'running',
      wanted: isPlaying,
      unlocked: ctx?.state === 'running',
      songTitle: song.title,
      songSubtitle: song.subtitle,
      musicVolume,
      natureVolume
    };
  }

  // Create a tiny looping near-silent WAV <audio> element + MediaSession so mobile & desktop
  // browsers treat this page as active foreground sleep media and NEVER kill background playback!
  function ensureKeepAliveAudio() {
    if (keepAliveAudio) return;
    const sampleRate = 8000;
    const numSamples = sampleRate * 2; // 2-second loop
    const buffer = new ArrayBuffer(44 + numSamples * 2);
    const view = new DataView(buffer);
    const writeStr = (off, s) => { for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i)); };
    writeStr(0, 'RIFF');
    view.setUint32(4, 36 + numSamples * 2, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeStr(36, 'data');
    view.setUint32(40, numSamples * 2, true);
    // Sub-audible +-1 LSB dither so OS audio pipeline stays awake without audible noise
    for (let i = 0; i < numSamples; i++) {
      view.setInt16(44 + i * 2, (i & 1) ? 1 : -1, true);
    }

    const blob = new Blob([buffer], { type: 'audio/wav' });
    keepAliveAudio = new Audio(URL.createObjectURL(blob));
    keepAliveAudio.loop = true;
    keepAliveAudio.playsInline = true;
    keepAliveAudio.volume = 0.01;
  }

  function updateMediaSession() {
    if (!('mediaSession' in navigator)) return;
    const song = SONGS[activeSeasonIdx] || SONGS[0];
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: song.title,
        artist: 'Seasonal Postcard — Nostalgic Sleep',
        album: song.subtitle
      });
      navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused';
      navigator.mediaSession.setActionHandler('play', () => setPlaying(true));
      navigator.mediaSession.setActionHandler('pause', () => setPlaying(false));
    } catch { /* Ignore unsupported MediaSession fields */ }
  }

  async function requestWakeLockIfPossible() {
    if (!('wakeLock' in navigator) || !isPlaying || document.hidden) return;
    try {
      if (!wakeLock) {
        wakeLock = await navigator.wakeLock.request('screen');
        wakeLock.addEventListener('release', () => { wakeLock = null; });
      }
    } catch { /* Graceful fallback if battery saver blocks wakeLock */ }
  }

  // Generate warm pink noise buffer (8s crossfade loop)
  function createPinkNoise(audioCtx, seconds = 8) {
    const len = Math.floor(audioCtx.sampleRate * seconds);
    const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
    const out = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + w * 0.0555179;
      b1 = 0.99332 * b1 + w * 0.0750759;
      b2 = 0.96900 * b2 + w * 0.1538520;
      b3 = 0.86650 * b3 + w * 0.3104856;
      b4 = 0.55000 * b4 + w * 0.5329522;
      b5 = -0.7616 * b5 - w * 0.0168980;
      out[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.08;
      b6 = w * 0.115926;
    }
    const fade = Math.floor(audioCtx.sampleRate * 0.3);
    for (let i = 0; i < fade; i++) {
      const t = i / fade;
      out[i] = out[i] * t + out[len - fade + i] * (1 - t);
    }
    return buf;
  }

  // Lush 3.8-second warm stereo dream reverb impulse response
  function createDreamReverbIR(audioCtx) {
    const duration = 3.8;
    const rate = audioCtx.sampleRate;
    const len = Math.floor(rate * duration);
    const ir = audioCtx.createBuffer(2, len, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = ir.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        const t = i / len;
        const env = Math.pow(1 - t, 2.8) * (1 - Math.exp(-i / (rate * 0.025)));
        const white = Math.random() * 2 - 1;
        // Progressive high-frequency damping over decay tail (warm concert hall)
        const damp = 0.18 + (1 - t) * 0.28;
        lp = lp + damp * (white - lp);
        data[i] = lp * env * 0.48;
      }
    }
    return ir;
  }

  function startSchedulerWorker() {
    if (worker) return;
    // Inline Web Worker ticks reliably every 220ms even when tab is in the background!
    const code = `
      let id = null;
      onmessage = (e) => {
        if (e.data === 'start') {
          clearInterval(id);
          id = setInterval(() => postMessage('tick'), 220);
        } else if (e.data === 'stop') {
          clearInterval(id);
        }
      };
    `;
    try {
      const blob = new Blob([code], { type: 'application/javascript' });
      worker = new Worker(URL.createObjectURL(blob));
      worker.onmessage = () => onSchedulerTick();
      worker.postMessage('start');
    } catch {
      // Fallback if CSP blocks blob worker
      setInterval(onSchedulerTick, 250);
    }
  }

  function initAudioGraph() {
    if (ctx) return true;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;

    ctx = new AudioCtx();
    noiseBuffer = createPinkNoise(ctx, 8);

    // Master limiter/compressor + gentle high-frequency sleep roll-off (no harshness ever!)
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -14;
    limiter.knee.value = 18;
    limiter.ratio.value = 3.5;

    warmToneFilter = ctx.createBiquadFilter();
    warmToneFilter.type = 'lowpass';
    warmToneFilter.frequency.value = 3400;
    warmToneFilter.Q.value = 0.5;

    masterGain = ctx.createGain();
    masterGain.gain.value = 0.92;
    masterGain.connect(warmToneFilter).connect(limiter).connect(ctx.destination);

    // Music & Nature independent mixer buses
    musicBus = ctx.createGain();
    musicBus.gain.value = musicVolume;
    musicBus.connect(masterGain);

    natureBus = ctx.createGain();
    natureBus.gain.value = natureVolume;
    natureBus.connect(masterGain);

    // Lush stereo Convolver reverb for nostalgic piano/celesta/pad
    const convolver = ctx.createConvolver();
    convolver.buffer = createDreamReverbIR(ctx);
    const reverbWet = ctx.createGain();
    reverbWet.gain.value = 0.56;
    reverbBus = ctx.createGain();
    reverbBus.connect(convolver);
    convolver.connect(reverbWet).connect(musicBus);

    // Subtle vintage tape slap/warmth delay feeding into reverb
    const tapeDelay = ctx.createDelay(1.0);
    tapeDelay.delayTime.value = 0.36;
    const tapeWow = ctx.createOscillator();
    tapeWow.frequency.value = 0.42;
    const tapeWowDepth = ctx.createGain();
    tapeWowDepth.gain.value = 0.0018; // gentle nostalgic analog tape wow
    tapeWow.connect(tapeWowDepth).connect(tapeDelay.delayTime);
    tapeWow.start();

    const tapeLp = ctx.createBiquadFilter();
    tapeLp.type = 'lowpass';
    tapeLp.frequency.value = 1350;
    const tapeFb = ctx.createGain();
    tapeFb.gain.value = 0.26;
    const tapeSend = ctx.createGain();
    tapeSend.gain.value = 0.22;
    reverbBus.connect(tapeSend).connect(tapeDelay);
    tapeDelay.connect(tapeLp);
    tapeLp.connect(tapeFb).connect(tapeDelay);
    tapeLp.connect(musicBus);

    // --- CONTINUOUS NATURE SOUNDSCAPE LAYERS ---
    const makeNoiseSrc = () => {
      const s = ctx.createBufferSource();
      s.buffer = noiseBuffer;
      s.loop = true;
      s.start();
      return s;
    };

    // 1. Gentle lakeside water lapping (soothing low-mid shimmer)
    const waterSrc = makeNoiseSrc();
    const waterBp = ctx.createBiquadFilter();
    waterBp.type = 'bandpass';
    waterBp.frequency.value = 390;
    waterBp.Q.value = 0.85;
    waterGain = ctx.createGain();
    waterGain.gain.value = 0.14;
    const waterWaveLfo = ctx.createOscillator();
    waterWaveLfo.frequency.value = 0.14; // ~7s gentle lake lap cycle
    const waterWaveDepth = ctx.createGain();
    waterWaveDepth.gain.value = 0.065;
    waterWaveLfo.connect(waterWaveDepth).connect(waterGain.gain);
    waterWaveLfo.start();
    waterSrc.connect(waterBp).connect(waterGain).connect(natureBus);

    // 2. Soft soothing seasonal breeze (sleep-grade warm pink noise)
    const breezeSrc = makeNoiseSrc();
    breezeFilter = ctx.createBiquadFilter();
    breezeFilter.type = 'lowpass';
    breezeFilter.frequency.value = 340;
    breezeGain = ctx.createGain();
    breezeGain.gain.value = 0.12;
    const breezeLfo = ctx.createOscillator();
    breezeLfo.frequency.value = 0.07;
    const breezeDepth = ctx.createGain();
    breezeDepth.gain.value = 0.05;
    breezeLfo.connect(breezeDepth).connect(breezeGain.gain);
    breezeLfo.start();
    breezeSrc.connect(breezeFilter).connect(breezeGain).connect(natureBus);

    // 3. Soft hushed winter wind resonance (only fades in during Winter)
    const winSrc = makeNoiseSrc();
    const winBp = ctx.createBiquadFilter();
    winBp.type = 'bandpass';
    winBp.frequency.value = 460;
    winBp.Q.value = 3.8;
    winterHowlGain = ctx.createGain();
    winterHowlGain.gain.value = 0.0;
    const winLfo = ctx.createOscillator();
    winLfo.frequency.value = 0.09;
    const winFreqMod = ctx.createGain();
    winFreqMod.gain.value = 110;
    winLfo.connect(winFreqMod).connect(winBp.frequency);
    winLfo.start();
    winSrc.connect(winBp).connect(winterHowlGain).connect(natureBus);

    nextStepTime = ctx.currentTime + 0.08;
    ctx.addEventListener('statechange', () => {
      // Watchdog: if user wants playback and browser suspended unexpectedly, resume!
      if (isPlaying && ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      notifyListeners();
    });

    ensureKeepAliveAudio();
    startSchedulerWorker();
    return true;
  }

  // --- ACOUSTIC & NOSTALGIC INSTRUMENT VOICES ---

  function playNote(midi, atTime, duration, velocity = 0.22, voice = 'felt', pan = 0) {
    if (!ctx) return;
    const freq = midiToFreq(midi);

    const panner = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    if (panner) panner.pan.setValueAtTime(Math.max(-0.65, Math.min(0.65, pan)), atTime);
    const outNode = panner || musicBus;
    if (panner) {
      panner.connect(musicBus);
      panner.connect(reverbBus);
    }

    if (voice === 'celesta') {
      // Delicate antique music-box / celesta bell
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      osc1.type = 'sine';
      osc2.type = 'sine';
      osc1.frequency.setValueAtTime(freq, atTime);
      osc2.frequency.setValueAtTime(freq * 3.0, atTime);

      const g1 = ctx.createGain();
      g1.gain.setValueAtTime(0.0001, atTime);
      g1.gain.linearRampToValueAtTime(velocity * 0.72, atTime + 0.012);
      g1.gain.exponentialRampToValueAtTime(0.0001, atTime + duration * 1.35);

      const g2 = ctx.createGain();
      g2.gain.setValueAtTime(0.0001, atTime);
      g2.gain.linearRampToValueAtTime(velocity * 0.14, atTime + 0.006);
      g2.gain.exponentialRampToValueAtTime(0.0001, atTime + 0.28);

      osc1.connect(g1).connect(outNode);
      osc2.connect(g2).connect(outNode);
      if (!panner) {
        g1.connect(reverbBus);
        g2.connect(reverbBus);
      }
      osc1.start(atTime); osc2.start(atTime);
      osc1.stop(atTime + duration * 1.4 + 0.05);
      osc2.stop(atTime + 0.32);
      return;
    }

    if (voice === 'harp') {
      // Warm acoustic nylon guitar / folk harp harmonic pluck
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, atTime);

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(freq * 3.4, atTime);
      lp.frequency.exponentialRampToValueAtTime(Math.max(240, freq * 1.15), atTime + duration * 0.8);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, atTime);
      g.gain.linearRampToValueAtTime(velocity * 0.82, atTime + 0.014);
      g.gain.exponentialRampToValueAtTime(0.0001, atTime + duration * 1.2);

      osc.connect(lp).connect(g).connect(outNode);
      if (!panner) g.connect(reverbBus);
      osc.start(atTime);
      osc.stop(atTime + duration * 1.25 + 0.05);
      return;
    }

    if (voice === 'rhodes') {
      // Cozy vintage mellow Rhodes electric piano
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      osc1.type = 'sine';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, atTime);
      osc2.frequency.setValueAtTime(freq * 2.0, atTime);

      const g1 = ctx.createGain();
      g1.gain.setValueAtTime(0.0001, atTime);
      g1.gain.linearRampToValueAtTime(velocity * 0.78, atTime + 0.018);
      g1.gain.exponentialRampToValueAtTime(0.0001, atTime + duration * 1.3);

      const g2 = ctx.createGain();
      g2.gain.setValueAtTime(0.0001, atTime);
      g2.gain.linearRampToValueAtTime(velocity * 0.16, atTime + 0.01);
      g2.gain.exponentialRampToValueAtTime(0.0001, atTime + duration * 0.45);

      osc1.connect(g1).connect(outNode);
      osc2.connect(g2).connect(outNode);
      if (!panner) g1.connect(reverbBus);
      osc1.start(atTime); osc2.start(atTime);
      osc1.stop(atTime + duration * 1.35 + 0.05);
      osc2.stop(atTime + duration * 0.5 + 0.05);
      return;
    }

    // Default: Intimate Close-Mic Felt Piano (warm fundamental + decaying 2nd harmonic + soft felt hammer)
    const oscFund = ctx.createOscillator();
    const oscWarm = ctx.createOscillator();
    oscFund.type = 'sine';
    oscWarm.type = 'triangle';
    oscFund.frequency.setValueAtTime(freq, atTime);
    oscWarm.frequency.setValueAtTime(freq, atTime);
    oscWarm.detune.setValueAtTime(1.8, atTime);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(Math.min(1800, freq * 3.2), atTime);
    lp.frequency.exponentialRampToValueAtTime(Math.max(220, freq * 1.1), atTime + duration * 0.85);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, atTime);
    env.gain.linearRampToValueAtTime(velocity * 0.85, atTime + 0.022);
    env.gain.exponentialRampToValueAtTime(velocity * 0.28, atTime + duration * 0.35);
    env.gain.exponentialRampToValueAtTime(0.0001, atTime + duration * 1.35);

    const mixA = ctx.createGain(); mixA.gain.value = 0.68;
    const mixB = ctx.createGain(); mixB.gain.value = 0.32;
    oscFund.connect(mixA).connect(lp);
    oscWarm.connect(mixB).connect(lp);
    lp.connect(env).connect(outNode);
    if (!panner) env.connect(reverbBus);

    // Subtle soft felt-hammer touch
    const felt = ctx.createBufferSource();
    felt.buffer = noiseBuffer;
    const feltLp = ctx.createBiquadFilter();
    feltLp.type = 'lowpass';
    feltLp.frequency.value = 250;
    const feltGain = ctx.createGain();
    feltGain.gain.setValueAtTime(0.0001, atTime);
    feltGain.gain.linearRampToValueAtTime(velocity * 0.14, atTime + 0.006);
    feltGain.gain.exponentialRampToValueAtTime(0.0001, atTime + 0.048);
    felt.connect(feltLp).connect(feltGain).connect(outNode);

    oscFund.start(atTime);
    oscWarm.start(atTime);
    felt.start(atTime, Math.random() * 4, 0.055);
    oscFund.stop(atTime + duration * 1.4 + 0.05);
    oscWarm.stop(atTime + duration * 1.4 + 0.05);
  }

  // Warm breathing analog string/choir sleep pad underneath each bar
  function playWarmPadChord(bassMidi, chordNotes, atTime, barDuration, cutoff = 560) {
    if (!ctx) return;
    const padGain = ctx.createGain();
    padGain.gain.setValueAtTime(0.0001, atTime);
    padGain.gain.linearRampToValueAtTime(0.058, atTime + barDuration * 0.38);
    padGain.gain.setValueAtTime(0.058, atTime + barDuration * 0.65);
    padGain.gain.exponentialRampToValueAtTime(0.0001, atTime + barDuration * 1.28);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(cutoff, atTime);
    lp.connect(padGain);
    padGain.connect(musicBus);
    padGain.connect(reverbBus);

    const voicings = [bassMidi, chordNotes[0], chordNotes[2], chordNotes[3]];
    for (let i = 0; i < voicings.length; i++) {
      const osc = ctx.createOscillator();
      osc.type = i === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(midiToFreq(voicings[i]), atTime);
      osc.detune.setValueAtTime((i % 2 === 0 ? -4.5 : 4.5), atTime);
      const voiceGain = ctx.createGain();
      voiceGain.gain.value = i === 0 ? 0.42 : 0.24;
      osc.connect(voiceGain).connect(lp);
      osc.start(atTime);
      osc.stop(atTime + barDuration * 1.32);
    }
  }

  // Gentle water droplet / fish splash sound synced to jumping fish in the lake!
  function playFishSplash(scale = 1.0, isLanding = false) {
    if (!ctx || ctx.state !== 'running' || !isPlaying) return;
    const now = ctx.currentTime + 0.01;
    // Soft melodic water "bloop / plip" (soothing even while sleeping!)
    const drop = ctx.createOscillator();
    drop.type = 'sine';
    const fStart = isLanding ? 360 + Math.random() * 90 : 480 + Math.random() * 110;
    const fEnd = isLanding ? 680 + Math.random() * 140 : 790 + Math.random() * 140;
    drop.frequency.setValueAtTime(fStart, now);
    drop.frequency.exponentialRampToValueAtTime(fEnd, now + 0.085);

    const dg = ctx.createGain();
    const vol = Math.min(0.075, 0.048 * scale);
    dg.gain.setValueAtTime(0.0001, now);
    dg.gain.linearRampToValueAtTime(vol, now + 0.01);
    dg.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);
    drop.connect(dg).connect(natureBus);
    dg.connect(reverbBus);
    drop.start(now);
    drop.stop(now + 0.15);

    // Subtle soft water ripple splash
    const splash = ctx.createBufferSource();
    splash.buffer = noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = isLanding ? 950 : 1200;
    bp.Q.value = 1.6;
    const sg = ctx.createGain();
    sg.gain.setValueAtTime(0.0001, now);
    sg.gain.linearRampToValueAtTime(vol * 0.85, now + 0.012);
    sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    splash.connect(bp).connect(sg).connect(natureBus);
    splash.start(now, Math.random() * 4, 0.20);
  }

  // Soft mellow seasonal nature micro-accents (warm cricket shimmer in Summer, soft dove/bird in Spring)
  function maybePlaySeasonalAccent(atTime) {
    if (!ctx) return;
    if (seasonWeights[0] > 0.5 && Math.random() < 0.25) {
      // Soft distant warm evening cricket chirp (very gentle, low volume)
      const base = 3650 + Math.random() * 180;
      for (let k = 0; k < 3; k++) {
        const t = atTime + k * 0.055;
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(base, t);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.008 * seasonWeights[0], t + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.042);
        osc.connect(g).connect(natureBus);
        osc.start(t);
        osc.stop(t + 0.05);
      }
    } else if (seasonWeights[3] > 0.5 && Math.random() < 0.22) {
      // Soft, warm morning wood-dove / gentle songbird call (mellow flute register, never sharp)
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      const f0 = 1180 + Math.random() * 240;
      osc.frequency.setValueAtTime(f0, atTime);
      osc.frequency.exponentialRampToValueAtTime(f0 * 1.18, atTime + 0.12);
      osc.frequency.exponentialRampToValueAtTime(f0 * 0.96, atTime + 0.28);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, atTime);
      g.gain.linearRampToValueAtTime(0.018 * seasonWeights[3], atTime + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, atTime + 0.32);
      osc.connect(g).connect(natureBus);
      g.connect(reverbBus);
      osc.start(atTime);
      osc.stop(atTime + 0.35);
    }
  }

  // Schedule musical steps 1.2s ahead on the hardware audio clock for glitch-free continuous sleep play
  function scheduleStep(atTime) {
    const song = SONGS[activeSeasonIdx] || SONGS[0];
    const stepDur = (60 / song.bpm) / 2; // eighth-note pulse
    const barDur = stepDur * 8;
    const bar = song.chords[chordIndex % song.chords.length];

    // Humanized micro-timing rubato (+- 16ms)
    const human = (Math.random() - 0.5) * 0.030;
    const t = Math.max(ctx.currentTime + 0.005, atTime + human);

    // Downbeat of each bar: warm bass note + lush breathing pad chord
    if (stepIndex === 0) {
      playWarmPadChord(bar.bass, bar.notes, t, barDur, song.padCutoff);
      playNote(bar.bass, t, barDur * 0.95, 0.19, 'felt', -0.15);
      maybePlaySeasonalAccent(t + stepDur * 2.5);
    }

    // Gentle broken arpeggio accompaniment across the bar (steps 1, 2, 4, 6)
    const arpMap = { 1: 0, 2: 1, 4: 2, 5: 3, 6: 1, 7: 4 };
    if (arpMap[stepIndex] !== undefined) {
      const noteIdx = arpMap[stepIndex] % bar.notes.length;
      // Subtle generative variation on alternate cycles so hours of listening feel alive & organic!
      if (!(stepIndex === 5 && phraseCycle % 2 === 0)) {
        const arpMidi = bar.notes[noteIdx];
        const pan = ((noteIdx / bar.notes.length) - 0.5) * 0.6;
        playNote(arpMidi, t, stepDur * 3.4, 0.11 + Math.random() * 0.03, song.accentVoice, pan);
      }
    }

    // Nostalgic singing melody line with gentle generative phrasing variations
    const melMidi = bar.melody[stepIndex];
    if (melMidi !== null && melMidi !== undefined) {
      // Every 4th full loop, let occasional notes rest or softly octave-chime for restful variety
      const restPhrase = (phraseCycle % 4 === 3) && (stepIndex === 3 || stepIndex === 6);
      if (!restPhrase) {
        const octaveWhisper = (phraseCycle % 3 === 2 && stepIndex === 0) ? 12 : 0;
        const targetMidi = melMidi + (octaveWhisper && melMidi < 72 ? 12 : 0);
        const vel = stepIndex === 0 ? 0.21 : 0.16 + Math.random() * 0.035;
        playNote(targetMidi, t + 0.012, stepDur * 4.2, vel, song.leadVoice, 0.18);
      }
    }

    stepIndex++;
    if (stepIndex >= 8) {
      stepIndex = 0;
      chordIndex++;
      if (chordIndex >= song.chords.length) {
        chordIndex = 0;
        phraseCycle++;
      }
    }
    nextStepTime += stepDur;
  }

  function onSchedulerTick() {
    if (!ctx || !isPlaying) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
      return;
    }
    const horizon = ctx.currentTime + 1.25;
    if (nextStepTime < ctx.currentTime - 0.5) {
      nextStepTime = ctx.currentTime + 0.05;
    }
    while (nextStepTime < horizon) {
      scheduleStep(nextStepTime);
    }
  }

  // Update season smoothly from continuous seasonPos [0..4)
  function updateSeason(seasonPos) {
    const wrapped = ((seasonPos % 4) + 4) % 4;
    const idxA = Math.floor(wrapped);
    const idxB = (idxA + 1) % 4;
    const frac = wrapped - idxA;
    seasonWeights = [0, 0, 0, 0];
    seasonWeights[idxA] = 1 - frac;
    seasonWeights[idxB] = frac;

    // Switch active composition near midpoint of transition so chords glide seamlessly
    const dominant = frac > 0.72 ? idxB : idxA;
    if (dominant !== activeSeasonIdx) {
      activeSeasonIdx = dominant;
      updateMediaSession();
      notifyListeners();
    }

    if (ctx && ctx.state === 'running') {
      const now = ctx.currentTime;
      // Modulate continuous nature balance smoothly by season
      const wSummer = seasonWeights[0], wAutumn = seasonWeights[1], wWinter = seasonWeights[2], wSpring = seasonWeights[3];
      waterGain.gain.setTargetAtTime(0.16 * (wSummer + wSpring) + 0.11 * wAutumn + 0.05 * wWinter, now, 0.5);
      breezeGain.gain.setTargetAtTime(0.08 * wSummer + 0.16 * wAutumn + 0.22 * wWinter + 0.10 * wSpring, now, 0.5);
      breezeFilter.frequency.setTargetAtTime(320 * wSummer + 380 * wAutumn + 490 * wWinter + 360 * wSpring, now, 0.5);
      winterHowlGain.gain.setTargetAtTime(0.048 * wWinter, now, 0.6);
    }
  }

  async function unlockAndPlay() {
    if (!isPlaying) return false;
    if (!initAudioGraph()) return false;
    try {
      if (ctx.state !== 'running') {
        await ctx.resume();
      }
      if (keepAliveAudio && keepAliveAudio.paused) {
        keepAliveAudio.play().catch(() => {});
      }
      updateMediaSession();
      requestWakeLockIfPossible();
      onSchedulerTick();
      notifyListeners();
      return ctx.state === 'running';
    } catch {
      notifyListeners();
      return false;
    }
  }

  async function setPlaying(play) {
    isPlaying = play;
    if (play) {
      if (!initAudioGraph()) return;
      await unlockAndPlay();
      if (ctx) {
        masterGain.gain.cancelScheduledValues(ctx.currentTime);
        masterGain.gain.setTargetAtTime(0.92, ctx.currentTime, 0.35);
      }
    } else if (ctx) {
      masterGain.gain.cancelScheduledValues(ctx.currentTime);
      masterGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.2);
      if (keepAliveAudio) keepAliveAudio.pause();
      if (wakeLock) {
        wakeLock.release().catch(() => {});
        wakeLock = null;
      }
      setTimeout(() => {
        if (!isPlaying && ctx?.state === 'running') ctx.suspend().catch(() => {});
        notifyListeners();
      }, 450);
    }
    updateMediaSession();
    notifyListeners();
  }

  function setMusicVolume(v) {
    musicVolume = Math.max(0, Math.min(1, v));
    if (ctx && musicBus) {
      musicBus.gain.setTargetAtTime(musicVolume, ctx.currentTime, 0.08);
    }
    notifyListeners();
  }

  function setNatureVolume(v) {
    natureVolume = Math.max(0, Math.min(1, v));
    if (ctx && natureBus) {
      natureBus.gain.setTargetAtTime(natureVolume, ctx.currentTime, 0.08);
    }
    notifyListeners();
  }

  // Unlock immediately on first user touch/click/key anywhere + resume on visibility return
  for (const evt of ['pointerdown', 'touchstart', 'click', 'keydown']) {
    document.addEventListener(evt, () => {
      if (isPlaying && ctx?.state !== 'running') unlockAndPlay();
    }, { passive: true });
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && isPlaying) {
      unlockAndPlay();
    }
  });

  // Attempt immediate start (succeeds right away if browser permits autoplay)
  unlockAndPlay();

  return {
    updateSeason,
    setPlaying,
    unlockAndPlay,
    setMusicVolume,
    setNatureVolume,
    playFishSplash,
    onStateChange,
    getState,
    SONGS
  };
})();
