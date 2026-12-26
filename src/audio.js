/* ============================================================
   ЗВУК: тихий эфирный фон и короткие сигналы, без файлов
   ============================================================ */
const AudioEngine = (function () {
  let ctx = null;
  let master = null;
  let enabled = false;
  let blipTimer = null;
  let padLevel = null;

  function createNoiseBuffer(seconds) {
    const len = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < len; i += 1) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
      b6 = white * 0.115926;
    }
    return buffer;
  }

  function build() {
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);

    const padFilter = ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.frequency.value = 540;
    padFilter.Q.value = 0.35;
    padFilter.connect(master);

    padLevel = ctx.createGain();
    padLevel.gain.value = 0.055;
    padLevel.connect(padFilter);

    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.055;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.016;
    lfo.connect(lfoGain);
    lfoGain.connect(padLevel.gain);
    lfo.start();

    const voices = [
      { f: 82.41, g: 0.060, t: 'sine', d: -2 },
      { f: 123.47, g: 0.034, t: 'sine', d: 3 },
      { f: 164.81, g: 0.021, t: 'sine', d: -4 },
      { f: 196.00, g: 0.014, t: 'sine', d: 4 },
      { f: 246.94, g: 0.007, t: 'triangle', d: 0 }
    ];
    voices.forEach(function (v) {
      const osc = ctx.createOscillator();
      osc.type = v.t;
      osc.frequency.value = v.f;
      osc.detune.value = v.d;
      const g = ctx.createGain();
      g.gain.value = v.g;
      osc.connect(g);
      g.connect(padLevel);
      osc.start();
    });

    const noiseBuffer = createNoiseBuffer(4);
    const sea = ctx.createBufferSource();
    sea.buffer = noiseBuffer;
    sea.loop = true;
    const seaFilter = ctx.createBiquadFilter();
    seaFilter.type = 'bandpass';
    seaFilter.frequency.value = 430;
    seaFilter.Q.value = 0.6;
    const seaGain = ctx.createGain();
    seaGain.gain.value = 0.075;
    sea.connect(seaFilter);
    seaFilter.connect(seaGain);
    seaGain.connect(master);
    sea.start();

    const swell = ctx.createOscillator();
    swell.frequency.value = 0.065;
    const swellGain = ctx.createGain();
    swellGain.gain.value = 0.027;
    swell.connect(swellGain);
    swellGain.connect(seaGain.gain);
    swell.start();

    const hiss = ctx.createBufferSource();
    hiss.buffer = noiseBuffer;
    hiss.loop = true;
    const hissFilter = ctx.createBiquadFilter();
    hissFilter.type = 'highpass';
    hissFilter.frequency.value = 5200;
    const hissGain = ctx.createGain();
    hissGain.gain.value = 0.006;
    hiss.connect(hissFilter);
    hissFilter.connect(hissGain);
    hissGain.connect(master);
    hiss.start();
  }

  function ensure() {
    if (ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    try {
      ctx = new AC();
      build();
      return true;
    } catch (err) {
      ctx = null;
      master = null;
      return false;
    }
  }

  function rampMaster(target) {
    if (!ctx || !master) return;
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setTargetAtTime(target, now, 0.5);
  }

  function scheduleBlip() {
    clearTimeout(blipTimer);
    blipTimer = setTimeout(function () {
      if (enabled && ctx && ctx.state === 'running') playBlip();
      scheduleBlip();
    }, 26000 + Math.random() * 23000);
  }

  function playTone(freq, start, duration, volume, type) {
    if (!ctx || !master) return;
    const osc = ctx.createOscillator();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, start);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(volume, start + 0.025);
    g.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(g);
    g.connect(master);
    osc.start(start);
    osc.stop(start + duration + 0.06);
  }

  function playBlip() {
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const freq = 620 + Math.random() * 420;
    playTone(freq, now, 0.09, 0.035, 'sine');
    if (Math.random() > 0.45) playTone(freq * 1.5, now + 0.14, 0.07, 0.02, 'sine');
  }

  function setEnabled(on) {
    enabled = !!on;
    if (!enabled) {
      if (ctx) rampMaster(0);
      clearTimeout(blipTimer);
      return;
    }
    if (!ensure()) return;
    if (ctx.state === 'suspended') ctx.resume().catch(function () {});
    rampMaster(0.8);
    scheduleBlip();
  }

  function unlock() {
    if (!enabled) return;
    if (!ensure()) return;
    if (ctx.state === 'suspended') ctx.resume().catch(function () {});
    rampMaster(0.8);
  }

  function click() {
    if (!enabled || !ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    playTone(760, now, 0.045, 0.028, 'sine');
  }

  function chime() {
    if (!enabled || !ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    playTone(392.00, now, 0.7, 0.055, 'sine');
    playTone(523.25, now + 0.14, 0.85, 0.045, 'sine');
  }

  function vote() {
    if (!enabled || !ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    playTone(440, now, 0.12, 0.04, 'sine');
    playTone(587.33, now + 0.11, 0.2, 0.035, 'sine');
  }

  function ending(mood) {
    if (!enabled || !ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    if (mood === 'good') {
      [261.63, 329.63, 392.00, 523.25].forEach(function (f, i) { playTone(f, now + i * 0.22, 2.4, 0.038, 'sine'); });
    } else if (mood === 'bad') {
      playTone(110.00, now, 2.2, 0.055, 'sine');
      playTone(98.00, now + 0.5, 2.4, 0.04, 'sine');
    } else {
      playTone(261.63, now, 1.8, 0.04, 'sine');
      playTone(349.23, now + 0.35, 2.0, 0.03, 'sine');
    }
  }

  return {
    setEnabled: setEnabled,
    unlock: unlock,
    click: click,
    chime: chime,
    vote: vote,
    ending: ending
  };
})();
