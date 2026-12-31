/* Everything you hear is generated here: a soft lo-fi loop, steps, clicks. No files, no licences. */
let A,
  master,
  music,
  timer,
  step = 0,
  next = 0,
  nz;
export let on = false;
const f = (n) => 440 * 2 ** ((n - 69) / 12),
  CH = [
    [53, 57, 60, 64, 67],
    [52, 55, 59, 62, 67],
    [50, 53, 57, 60, 64],
    [48, 52, 55, 59, 62],
  ];
/* made while the page loads, so the click on Walk in costs nothing; music setup itself waits until the walk-in fade has started */
const HISS = new Float32Array(96000);
{
  let s = 7;
  for (let i = 0; i < HISS.length; i++) {
    s = (s * 16807) % 2147483647;
    HISS[i] = (s / 1073741823 - 1) * 0.9;
  }
}
function init(wake = true) {
  if (A) return wake && A.state !== "running" && A.resume();
  A = new (window.AudioContext || window.webkitAudioContext)();
  master = A.createGain();
  master.gain.value = 0.8;
  const c = A.createDynamicsCompressor();
  master.connect(c).connect(A.destination);
  music = A.createGain();
  music.gain.value = 0;
  const lp = A.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 2300;
  music.connect(lp).connect(master);
  nz = A.createBuffer(1, A.sampleRate, A.sampleRate);
  nz.copyToChannel(HISS.subarray(0, A.sampleRate), 0);
}
const env = (g, t, a, v, d) => {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(v, t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
};
const tone = (to, fr, t, v, a, d, type = "sine", to2) => {
  const o = A.createOscillator(),
    g = A.createGain();
  o.type = type;
  o.frequency.setValueAtTime(fr, t);
  if (to2) o.frequency.exponentialRampToValueAtTime(to2, t + d);
  env(g, t, a, v, d);
  o.connect(g).connect(to);
  o.start(t);
  o.stop(t + a + d + 0.05);
};
const noise = (to, t, v, d, fr, q = 1, type = "bandpass") => {
  const s = A.createBufferSource(),
    g = A.createGain(),
    b = A.createBiquadFilter();
  s.buffer = nz;
  b.type = type;
  b.frequency.value = fr;
  b.Q.value = q;
  env(g, t, 0.002, v, d);
  s.connect(b).connect(g).connect(to);
  s.start(t, (t * 7.3) % 0.7, d + 0.1);
};
function tick() {
  const E = 60 / 74 / 2;
  while (next < A.currentTime + 0.3) {
    const b = step % 8,
      bar = Math.floor(step / 8) % 4,
      c = CH[bar],
      sw = step % 2 ? E * 0.16 : 0,
      t = next + sw;
    if (b === 0) {
      c.forEach((n, i) => {
        tone(music, f(n), t + i * 0.018, 0.055, 0.02, 2.6, "triangle");
        tone(music, f(n) * 2.003, t + i * 0.018, 0.012, 0.01, 1.4);
      });
      tone(music, f(c[0] - 12), t, 0.16, 0.02, 1.1);
    }
    if (b === 5) tone(music, f(c[0] - 12), t, 0.1, 0.02, 0.6);
    if (b === 0 || b === 5) tone(music, 110, t, 0.3, 0.003, 0.2, "sine", 42);
    if (b === 2 || b === 6) noise(music, t, 0.13, 0.16, 1700, 0.7);
    noise(music, t, b % 2 ? 0.02 : 0.034, 0.045, 7500, 1, "highpass");
    const h = (step * 2654435761) >>> 0;
    if (h % 5 < 2 && b !== 0) tone(music, f(c[(h >>> 5) % 5] + 12), t, 0.045, 0.01, 0.8, "triangle");
    step++;
    next += E;
  }
}
export function toggle(v = !on) {
  init();
  on = v;
  music.gain.cancelScheduledValues(A.currentTime);
  music.gain.setTargetAtTime(on ? 0.75 : 0, A.currentTime, 0.4);
  if (on && !timer) {
    next = A.currentTime + 0.05;
    timer = setInterval(tick, 90);
  }
  if (!on)
    setTimeout(() => {
      if (!on) {
        clearInterval(timer);
        timer = 0;
      }
    }, 1500);
  return on;
}
export const unlock = () => init();
export const prepare = () => {
  try {
    init(false);
  } catch {}
};
let hum = null;
export const fx = {
  blip: (n = 0) => {
    if (!A || !on) return;
    tone(master, 300 + 70 * n + 60 * Math.sin(A.currentTime * 37), A.currentTime, 0.022, 0.003, 0.05, "triangle");
  },
  ding: () => {
    if (!A) return;
    const t = A.currentTime;
    tone(master, 988, t, 0.1, 0.003, 1.1);
    tone(master, 784, t + 0.16, 0.1, 0.003, 1.4);
  },
  doors: () => A && noise(master, A.currentTime, 0.05, 0.75, 260, 0.6, "lowpass"),
  ride: (v) => {
    if (!A) return;
    if (v && !hum) {
      const o = A.createOscillator(),
        g = A.createGain(),
        l = A.createBiquadFilter();
      o.type = "sawtooth";
      o.frequency.setValueAtTime(38, A.currentTime);
      o.frequency.linearRampToValueAtTime(58, A.currentTime + 0.8);
      l.type = "lowpass";
      l.frequency.value = 150;
      g.gain.setValueAtTime(0.0001, A.currentTime);
      g.gain.linearRampToValueAtTime(0.11, A.currentTime + 0.5);
      o.connect(l).connect(g).connect(master);
      o.start();
      hum = [o, g];
    } else if (!v && hum) {
      const [o, g] = hum;
      g.gain.setTargetAtTime(0.0001, A.currentTime, 0.15);
      o.frequency.linearRampToValueAtTime(34, A.currentTime + 0.4);
      o.stop(A.currentTime + 0.9);
      hum = null;
    }
  },
  step: () => A && noise(master, A.currentTime, 0.045, 0.06, 320 + 90 * Math.sin(step + A.currentTime * 9), 0.9),
  open: () => {
    if (!A) return;
    const t = A.currentTime;
    [76, 81].forEach((n, i) => tone(master, f(n), t + i * 0.07, 0.07, 0.005, 0.3));
  },
  win: () => {
    if (!A) return;
    const t = A.currentTime;
    [72, 76, 79, 84].forEach((n, i) => tone(master, f(n), t + i * 0.09, 0.09, 0.005, 0.5, "triangle"));
  },
  bat: (v = 1) => A && (tone(master, 1150, A.currentTime, 0.16 * v, 0.001, 0.05, "triangle", 700), noise(master, A.currentTime, 0.1 * v, 0.02, 2600)),
  table: () => A && tone(master, 820, A.currentTime, 0.12, 0.001, 0.045, "triangle", 560),
  lose: () => A && tone(master, 300, A.currentTime, 0.1, 0.01, 0.35, "triangle", 150),
};
