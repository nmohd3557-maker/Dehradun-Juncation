let soundEnabled = true;
let audioCtx = null;
export function setSoundEnabled(val) { soundEnabled = Boolean(val); }
export function isSoundEnabled() { return soundEnabled; }
export function playChime(type = 'info') {
  if (!soundEnabled) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!audioCtx) audioCtx = new AudioCtx();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const now = audioCtx.currentTime;
    const tones = { info: [587.33, 783.99], success: [523.25, 659.25, 783.99], alert: [880, 660, 880], request: [659.25, 880, 1046.5], chat: [740] }[type] || [600];
    tones.forEach((freq, idx) => {
      const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
      osc.type = type === 'alert' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.11);
      gain.gain.setValueAtTime(0.001, now + idx * 0.11);
      gain.gain.exponentialRampToValueAtTime(0.09, now + idx * 0.11 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.11 + 0.18);
      osc.connect(gain); gain.connect(audioCtx.destination);
      osc.start(now + idx * 0.11); osc.stop(now + idx * 0.11 + 0.2);
    });
  } catch {}
}
