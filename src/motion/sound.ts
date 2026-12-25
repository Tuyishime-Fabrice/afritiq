/** The sound of the machine: a click when the dial comes to rest, a clatter while the board turns. It stays off until the visitor turns it on,
    and it is off again on the next page. */
import { W } from "@/copy/live";

let ear: AudioContext | null = null, noise: AudioBuffer | null = null, free = 0;
export const sound = {
  get on() { return !!ear; },
  click() {
    if (!ear) return; const o = ear.createOscillator(), g = ear.createGain(), t = ear.currentTime; o.type = "triangle"; o.frequency.setValueAtTime(2100, t); o.frequency.exponentialRampToValueAtTime(420, t + 0.03);
    g.gain.setValueAtTime(0.09, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05); o.connect(g).connect(ear.destination); o.start(t); o.stop(t + 0.06);
  },
  /** One flap falls on the next. Hundreds fall in a second, so only one in twelve milliseconds is heard. */
  clack() {
    if (!ear) return; const t = Math.max(ear.currentTime, free); if (t > ear.currentTime + 0.04) return; free = t + 0.012;
    if (!noise) { noise = ear.createBuffer(1, ear.sampleRate * 0.03, ear.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ear.sampleRate * 0.0045)); }
    const s = ear.createBufferSource(), f = ear.createBiquadFilter(), g = ear.createGain(); s.buffer = noise; f.type = "bandpass"; f.frequency.value = 1300 + Math.random() * 1500; f.Q.value = 1.1; g.gain.value = 0.05 + Math.random() * 0.09; s.connect(f).connect(g).connect(ear.destination); s.start(t);
  },
};
/** Every button on the page that turns the sound on or off shows the same state. */
export function sounds() {
  const all = document.querySelectorAll<HTMLButtonElement>("[data-sound]");
  for (const b of all) b.onclick = () => { if (ear) { void ear.close(); ear = noise = null; } else { ear = new AudioContext(); free = 0; sound.click(); } for (const o of all) o.textContent = ear ? W.soundOff : W.soundOn; };
}
