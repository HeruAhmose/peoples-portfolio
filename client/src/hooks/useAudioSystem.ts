import { useEffect, useRef, useState, useCallback } from "react";

export interface AudioCue {
  name: string;
  frequency?: number;
  duration: number;
  type: "sine" | "square" | "sawtooth" | "triangle";
  volume: number;
  attack: number;
  decay: number;
  sustain: number;
  release: number;
}

export interface AudioSystemConfig {
  masterVolume: number;
  enabled: boolean;
}

export const useAudioSystem = () => {
  const audioContextRef = useRef<AudioContext | null>(null);
  const outputRef = useRef<GainNode | null>(null);
  const consentRef = useRef(false);
  const generationRef = useRef(0);
  const generation = generationRef.current;
  const [isMuted, setIsMuted] = useState(true);
  const [masterVolume, setMasterVolume] = useState(0.3);
  const oscillatorsRef = useRef<Map<string, OscillatorNode>>(new Map());

  // Initialize Web Audio API context
  const initAudioContext = useCallback(() => {
    if (!audioContextRef.current) {
      const audioContext = new (
        window.AudioContext || (window as any).webkitAudioContext
      )();
      audioContextRef.current = audioContext;
      const output = audioContext.createGain();
      outputRef.current = output;
      output.gain.value = 1;
      output.connect(audioContext.destination);
    }
    return audioContextRef.current;
  }, []);

  // Revoke immediately: scheduled cues cannot leak into a later opt-in.
  const releaseOutput = useCallback(() => {
    consentRef.current = false;
    generationRef.current++;
    const output = outputRef.current;
    const ctx = audioContextRef.current;
    outputRef.current = null;
    audioContextRef.current = null;
    if (output) {
      try {
        output.gain.value = 0;
      } catch {
        /* best-effort silence */
      }
      try {
        output.disconnect();
      } catch {
        /* context may already be closed */
      }
    }
    if (ctx && ctx.state !== "closed") {
      try {
        void ctx.close().catch(() => {});
      } catch {
        /* already closed */
      }
    }
  }, []);

  // Generate a cyberpunk boot-up sound
  const playBootUpSound = useCallback(async () => {
    if (isMuted || !consentRef.current || generationRef.current !== generation)
      return;
    const ctx = audioContextRef.current;
    const output = outputRef.current;
    if (!ctx || !output || ctx.state !== "running") return;

    const now = ctx.currentTime;
    const gainNode = ctx.createGain();
    gainNode.connect(output);
    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(masterVolume * 0.5, now + 0.1);
    gainNode.gain.exponentialRampToValueAtTime(0.01, now + 2);

    // Create multiple oscillators for complex boot sound
    for (let i = 0; i < 3; i++) {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();

      osc.type = "square";
      osc.frequency.setValueAtTime(200 + i * 150, now);
      osc.frequency.exponentialRampToValueAtTime(50 + i * 100, now + 0.5);

      filter.type = "highpass";
      filter.frequency.setValueAtTime(100, now);
      filter.frequency.linearRampToValueAtTime(2000, now + 0.3);

      osc.connect(filter);
      filter.connect(gainNode);

      osc.start(now);
      osc.stop(now + 2);
    }
  }, [generation, isMuted, masterVolume]);

  // Generate section transition sound
  const playSectionTransition = useCallback(async () => {
    if (isMuted || !consentRef.current || generationRef.current !== generation)
      return;
    const ctx = audioContextRef.current;
    const output = outputRef.current;
    if (!ctx || !output || ctx.state !== "running") return;

    const now = ctx.currentTime;
    const gainNode = ctx.createGain();
    gainNode.connect(output);
    gainNode.gain.setValueAtTime(masterVolume * 0.4, now);
    gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.8);

    // Ascending tone sweep
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(300, now);
    osc.frequency.exponentialRampToValueAtTime(1200, now + 0.4);

    osc.connect(gainNode);
    osc.start(now);
    osc.stop(now + 0.4);

    // Second harmonic
    const osc2 = ctx.createOscillator();
    osc2.type = "sine";
    osc2.frequency.setValueAtTime(600, now + 0.2);
    osc2.frequency.exponentialRampToValueAtTime(1800, now + 0.6);

    osc2.connect(gainNode);
    osc2.start(now + 0.2);
    osc2.stop(now + 0.6);
  }, [generation, isMuted, masterVolume]);

  // Generate UI interaction click sound
  const playClickSound = useCallback(async () => {
    if (isMuted || !consentRef.current || generationRef.current !== generation)
      return;
    const ctx = audioContextRef.current;
    const output = outputRef.current;
    if (!ctx || !output || ctx.state !== "running") return;

    const now = ctx.currentTime;
    const gainNode = ctx.createGain();
    gainNode.connect(output);
    gainNode.gain.setValueAtTime(masterVolume * 0.3, now);
    gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.1);

    const osc = ctx.createOscillator();
    osc.type = "square";
    osc.frequency.setValueAtTime(800, now);
    osc.frequency.exponentialRampToValueAtTime(200, now + 0.1);

    osc.connect(gainNode);
    osc.start(now);
    osc.stop(now + 0.1);
  }, [generation, isMuted, masterVolume]);

  // Generate hover sound
  const playHoverSound = useCallback(async () => {
    if (isMuted || !consentRef.current || generationRef.current !== generation)
      return;
    const ctx = audioContextRef.current;
    const output = outputRef.current;
    if (!ctx || !output || ctx.state !== "running") return;

    const now = ctx.currentTime;
    const gainNode = ctx.createGain();
    gainNode.connect(output);
    gainNode.gain.setValueAtTime(masterVolume * 0.2, now);
    gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.15);

    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(600, now);
    osc.frequency.linearRampToValueAtTime(800, now + 0.15);

    osc.connect(gainNode);
    osc.start(now);
    osc.stop(now + 0.15);
  }, [generation, isMuted, masterVolume]);

  // Generate success/completion sound
  const playSuccessSound = useCallback(async () => {
    if (isMuted || !consentRef.current || generationRef.current !== generation)
      return;
    const ctx = audioContextRef.current;
    const output = outputRef.current;
    if (!ctx || !output || ctx.state !== "running") return;

    const now = ctx.currentTime;
    const gainNode = ctx.createGain();
    gainNode.connect(output);
    gainNode.gain.setValueAtTime(masterVolume * 0.4, now);
    gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.6);

    // Three ascending tones
    const frequencies = [523.25, 659.25, 783.99]; // C, E, G
    frequencies.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + idx * 0.15);

      osc.connect(gainNode);
      osc.start(now + idx * 0.15);
      osc.stop(now + idx * 0.15 + 0.2);
    });
  }, [generation, isMuted, masterVolume]);

  // Generate error/warning sound
  const playErrorSound = useCallback(async () => {
    if (isMuted || !consentRef.current || generationRef.current !== generation)
      return;
    const ctx = audioContextRef.current;
    const output = outputRef.current;
    if (!ctx || !output || ctx.state !== "running") return;

    const now = ctx.currentTime;
    const gainNode = ctx.createGain();
    gainNode.connect(output);
    gainNode.gain.setValueAtTime(masterVolume * 0.3, now);
    gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.4);

    // Two descending tones
    const osc1 = ctx.createOscillator();
    osc1.type = "square";
    osc1.frequency.setValueAtTime(800, now);
    osc1.frequency.exponentialRampToValueAtTime(400, now + 0.2);

    osc1.connect(gainNode);
    osc1.start(now);
    osc1.stop(now + 0.2);

    const osc2 = ctx.createOscillator();
    osc2.type = "square";
    osc2.frequency.setValueAtTime(600, now + 0.25);
    osc2.frequency.exponentialRampToValueAtTime(300, now + 0.45);

    osc2.connect(gainNode);
    osc2.start(now + 0.25);
    osc2.stop(now + 0.45);
  }, [generation, isMuted, masterVolume]);

  // Explicit opt-in owns AudioContext creation and the existing confirmation.
  const toggleMute = useCallback(() => {
    if (consentRef.current) {
      releaseOutput();
      setIsMuted(true);
      return;
    }

    consentRef.current = true;
    generationRef.current++;
    try {
      const ctx = initAudioContext();
      const output = outputRef.current;
      if (!ctx || !output) throw new Error("Audio unavailable");

      // A failed or obsolete resume must not change the replacement context.
      if (ctx.state !== "running") {
        void ctx
          .resume()
          .then(() => {
            if (audioContextRef.current === ctx && ctx.state !== "running") {
              releaseOutput();
              setIsMuted(true);
            }
          })
          .catch(() => {
            if (audioContextRef.current === ctx) {
              releaseOutput();
              setIsMuted(true);
            }
          });
      }

      const now = ctx.currentTime;
      const gainNode = ctx.createGain();
      const osc = ctx.createOscillator();
      gainNode.connect(output);
      gainNode.gain.setValueAtTime(0, now);
      gainNode.gain.linearRampToValueAtTime(masterVolume * 0.22, now + 0.015);
      gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.16);
      osc.type = "sine";
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.exponentialRampToValueAtTime(659.25, now + 0.12);
      osc.connect(gainNode);
      osc.start(now);
      osc.stop(now + 0.18);

      setIsMuted(false);
    } catch {
      releaseOutput();
      setIsMuted(true);
    }
  }, [initAudioContext, releaseOutput, masterVolume]);

  // Update master volume
  const setVolume = useCallback((volume: number) => {
    setMasterVolume(Math.max(0, Math.min(1, volume)));
  }, []);

  // Cleanup on unmount revokes without updating unmounted React state.
  useEffect(() => releaseOutput, [releaseOutput]);

  return {
    isMuted,
    masterVolume,
    toggleMute,
    setVolume,
    playBootUpSound,
    playSectionTransition,
    playClickSound,
    playHoverSound,
    playSuccessSound,
    playErrorSound,
  };
};
