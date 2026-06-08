/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// We keep a single global AudioContext that is lazily initialized on user interaction
let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

/**
 * Proactively warm up the AudioContext on user guesture to bypass browser policies.
 */
export function warmUpAudio(): void {
  try {
    const ctx = getAudioContext();
    if (ctx.state === 'suspended') {
      ctx.resume();
    }
  } catch (e) {
    console.error('Failed to warm up AudioContext:', e);
  }
}

/**
 * Dynamically synthesizes a deeply resonant, rich metallic gong/singing bowl sound.
 * Real bronze singing bowls have a solid fundamental frequency and slightly inharmonic overtones.
 * We blend multiple frequencies with custom volume profiles and a light LFO (tremolo effect)
 * to achieve a natural, warming shimmer.
 */
export function playSingingBowl(fundamental: number = 180, duration: number = 6.0): void {
  try {
    const ctx = getAudioContext();
    const destination = ctx.destination;

    // Main gain node for the bowl
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0, ctx.currentTime);
    masterGain.gain.linearRampToValueAtTime(0.6, ctx.currentTime + 0.05); // quick but soft attack
    masterGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration); // slow natural decay
    masterGain.connect(destination);

    // Overtones for a standard Tibetan singing bowl (approximate bronze harmonic/inharmonic ratios)
    // Ratios: 1.0 (fundamental), 1.5 (perfect fifth), 1.9 (minor sebenth), 2.22, 2.7, 3.42, 4.2
    const overtones = [
      { ratio: 1.0, volume: 1.0, type: 'sine' as OscillatorType },
      { ratio: 1.5, volume: 0.5, type: 'sine' as OscillatorType },
      { ratio: 1.92, volume: 0.35, type: 'sine' as OscillatorType },
      { ratio: 2.22, volume: 0.2, type: 'sine' as OscillatorType },
      { ratio: 2.71, volume: 0.15, type: 'sine' as OscillatorType },
      { ratio: 3.44, volume: 0.1, type: 'sine' as OscillatorType },
    ];

    overtones.forEach(({ ratio, volume, type }) => {
      const osc = ctx.createOscillator();
      const oscGain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(fundamental * ratio, ctx.currentTime);

      // Add a slight frequency offset for overtones to create beautiful organic beating (beating/vibrato)
      if (ratio > 1.0) {
        // Add tiny detune
        osc.detune.setValueAtTime((Math.random() - 0.5) * 8, ctx.currentTime);
      }

      // Gain for this individual overtone
      oscGain.gain.setValueAtTime(0, ctx.currentTime);
      oscGain.gain.linearRampToValueAtTime(volume * 0.15, ctx.currentTime + 0.08);
      oscGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration - 0.2);

      // Create a subtle LFO amplitude modulation for that moving tremolo "wobble-wobble" sound
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      
      lfo.frequency.value = 3.5 + Math.random() * 2.0; // 3.5Hz to 5.5Hz wobble
      lfoGain.gain.value = 0.04; // scale of amplitude variation

      lfo.connect(lfoGain);
      lfoGain.connect(oscGain.gain); // modulate overtone gain
      
      osc.connect(oscGain);
      oscGain.connect(masterGain);

      lfo.start();
      osc.start();

      osc.stop(ctx.currentTime + duration);
      lfo.stop(ctx.currentTime + duration);
    });

  } catch (error) {
    console.error('Error synthesizing singing bowl sound:', error);
  }
}

/**
 * Plays a high frequency, clean, crystal meditation chime.
 */
export function playCrystalChime(): void {
  try {
    const ctx = getAudioContext();
    const destination = ctx.destination;

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0, ctx.currentTime);
    masterGain.gain.linearRampToValueAtTime(0.4, ctx.currentTime + 0.01);
    masterGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 3.0);
    masterGain.connect(destination);

    // High pure tones
    const frequencies = [528, 784, 1056]; // 528 Hz (solfeggio repair) and harmonics
    frequencies.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);

      const delay = idx * 0.04; // tiny strumming effect
      gainNode.gain.setValueAtTime(0, ctx.currentTime);
      gainNode.gain.setValueAtTime(0, ctx.currentTime + delay);
      gainNode.gain.linearRampToValueAtTime(0.15 / frequencies.length, ctx.currentTime + delay + 0.02);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 2.8);

      osc.connect(gainNode);
      gainNode.connect(masterGain);

      osc.start(ctx.currentTime + delay);
      osc.stop(ctx.currentTime + 3.0);
    });
  } catch (e) {
    console.error('Error synthesizing chime:', e);
  }
}

/**
 * Plays a very deep, rich, multi-layered cathedral-gong chorus indicating complete closure.
 */
export function playConsciousnessBell(): void {
  // We trigger multiple lower bowls simultaneously to form a beautiful harmonic chord (e.g. Eb chord or standard D major chord (D2, A2, D3, F#3))
  const notes = [110, 165, 220, 277.18]; // A2 (110Hz), E3 (165Hz), A3 (220Hz), C#4 (277.18Hz) -> Cosmic A Major 7 chord feel
  notes.forEach((freq, index) => {
    // stagger trigger slightly, with lower pitches playing longer
    setTimeout(() => {
      playSingingBowl(freq, 7.5 - index * 0.5);
    }, index * 120);
  });
}
