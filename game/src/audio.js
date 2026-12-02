// Synthesized sound: every effect is an oscillator or filtered noise burst
// from the Web Audio API, so the game ships no sound files and loads nothing.
// A quiet bass pulse runs under play; M toggles mute.
export function createAudio() {
  let context = null;
  let unlocked = false;
  let master = null;
  let muted = false;
  let musicTimer = null;
  let musicStep = 0;

  function ensure() {
    if (context) return context;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      context = new AudioContext();
      master = context.createGain();
      master.gain.value = 0.35;
      master.connect(context.destination);
    } catch {
      context = null;
    }
    return context;
  }

  function tone(freq, duration, type, volume, slideTo) {
    if (!unlocked || muted || !ensure()) return;
    const now = context.currentTime;
    const osc = context.createOscillator();
    const gain = context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(master);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function noise(duration, volume, filterFreq) {
    if (!unlocked || muted || !ensure()) return;
    const now = context.currentTime;
    const length = Math.max(1, Math.floor(context.sampleRate * duration));
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = context.createBufferSource();
    source.buffer = buffer;
    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq;
    const gain = context.createGain();
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    source.start(now);
  }

  const BASS = [55, 0, 55, 65.4, 55, 0, 49, 58.3];

  return {
    /** Call from any user gesture so the browser lets audio start. */
    unlock() {
      unlocked = true;
      if (ensure() && context.state === 'suspended') context.resume();
    },
    toggleMute() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.35;
      return muted;
    },
    isMuted() {
      return muted;
    },
    shoot() {
      tone(880, 0.07, 'square', 0.05, 440);
    },
    enemyShoot() {
      tone(220, 0.12, 'sawtooth', 0.04, 110);
    },
    explosion(big) {
      noise(big ? 0.5 : 0.25, big ? 0.5 : 0.3, big ? 900 : 1400);
      tone(big ? 90 : 140, 0.3, 'sine', 0.4, 40);
    },
    hit() {
      noise(0.35, 0.5, 700);
      tone(160, 0.35, 'sawtooth', 0.3, 50);
    },
    powerup() {
      tone(523, 0.09, 'sine', 0.25);
      setTimeout(() => tone(659, 0.09, 'sine', 0.25), 70);
      setTimeout(() => tone(784, 0.16, 'sine', 0.25), 140);
    },
    riftBreak() {
      noise(0.35, 0.2, 2800);
      tone(110, 0.7, 'sawtooth', 0.14, 880);
      tone(440, 0.9, 'sine', 0.18, 110);
    },
    bomb() {
      noise(0.7, 0.6, 500);
      tone(60, 0.6, 'sine', 0.5, 30);
    },
    waveClear() {
      tone(392, 0.1, 'triangle', 0.25);
      setTimeout(() => tone(523, 0.1, 'triangle', 0.25), 90);
      setTimeout(() => tone(659, 0.2, 'triangle', 0.25), 180);
    },
    gameOver() {
      tone(330, 0.25, 'triangle', 0.3, 220);
      setTimeout(() => tone(247, 0.25, 'triangle', 0.3, 165), 220);
      setTimeout(() => tone(165, 0.5, 'triangle', 0.3, 82), 440);
    },
    startMusic() {
      if (!ensure() || musicTimer) return;
      musicTimer = setInterval(() => {
        if (muted) return;
        const freq = BASS[musicStep % BASS.length];
        musicStep += 1;
        if (freq) tone(freq, 0.22, 'triangle', 0.12);
      }, 240);
    },
    stopMusic() {
      if (musicTimer) {
        clearInterval(musicTimer);
        musicTimer = null;
      }
    },
  };
}
