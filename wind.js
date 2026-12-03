// Filtered noise with a slow volume envelope makes a quiet, continuous breeze.
const windButton = document.querySelector('#wind');
let windContext;
let windGain;
let windEnabled = true;

function updateWindButton() {
  const audible = windEnabled && windContext?.state === 'running';
  windButton.setAttribute('aria-pressed', String(audible));
  windButton.textContent = audible ? '~ Angin aktif' : '~ Aktifkan angin';
}

async function startWind() {
  if (!windEnabled) return;
  try {
    if (!windContext) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) {
        windButton.textContent = 'Audio tidak didukung';
        windButton.disabled = true;
        return;
      }
      windContext = new AudioContextClass();
      const noise = windContext.createBuffer(1, windContext.sampleRate * 6, windContext.sampleRate);
      const samples = noise.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
      const source = windContext.createBufferSource();
      source.buffer = noise;
      source.loop = true;
      const filter = windContext.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 480;
      filter.Q.value = 0.4;
      windGain = windContext.createGain();
      windGain.gain.value = 0;
      const gust = windContext.createOscillator();
      gust.frequency.value = 0.09;
      const depth = windContext.createGain();
      depth.gain.value = 0.025;
      gust.connect(depth).connect(windGain.gain);
      source.connect(filter).connect(windGain).connect(windContext.destination);
      source.start();
      gust.start();
      windContext.addEventListener('statechange', updateWindButton);
    }
    await windContext.resume();
    windGain.gain.setTargetAtTime(0.12, windContext.currentTime, 1.5);
    updateWindButton();
  } catch {
    updateWindButton();
  }
}

windButton.addEventListener('click', async () => {
  if (windEnabled && windContext?.state === 'running') {
    windEnabled = false;
    await windContext.suspend();
    updateWindButton();
  } else {
    windEnabled = true;
    await startWind();
  }
});

// Browsers that block autoplay can unlock audio on the first page interaction.
function unlockWind(event) {
  if (event.target.closest?.('#wind')) return;
  if (windEnabled && windContext?.state !== 'running') startWind();
}
document.addEventListener('pointerdown', unlockWind);
document.addEventListener('keydown', unlockWind);
startWind();
