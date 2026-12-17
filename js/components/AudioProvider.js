import { TRACKS } from '../config.js';

/**
 * Shared singleton audio manager for all <Vinyl /> instances and booklet sync.
 * Fails gracefully (visual spin + simulated progress) if MP3 files are missing.
 */
class AudioManager {
  constructor() {
    this.tracks = TRACKS;
    this.currentIndex = 0;
    this.isPlaying = false;
    this.hasUnlocked = false;
    this.isMuted = false;
    this.progress = 0;
    this.missingTracks = new Set();
    this.listeners = new Set();

    // Two decks for smooth 600ms crossfade
    this.decks = [this._createDeck(), this._createDeck()];
    this.activeDeckIdx = 0;
    this.fadeTimer = null;
    this.simTimer = null;
    this.simElapsed = 0;
    this.simDuration = 165; // fallback visual cycle duration in seconds

    this.webAudioCtx = null;
  }

  _createDeck() {
    const audio = new Audio();
    audio.preload = 'none';
    audio.loop = true;
    audio.volume = 0.85;
    audio.addEventListener('timeupdate', () => {
      const activeDeck = this.decks[this.activeDeckIdx];
      if (audio === activeDeck && audio.duration && Number.isFinite(audio.duration)) {
        this.progress = Math.min(1, Math.max(0, audio.currentTime / audio.duration));
        this._emit();
      }
    });
    return audio;
  }

  subscribe(fn) {
    this.listeners.add(fn);
    fn(this.getState());
    return () => this.listeners.delete(fn);
  }

  _emit() {
    const state = this.getState();
    this.listeners.forEach((fn) => fn(state));
  }

  getState() {
    return {
      isPlaying: this.isPlaying,
      isMuted: this.isMuted,
      hasUnlocked: this.hasUnlocked,
      currentIndex: this.currentIndex,
      track: this.tracks[this.currentIndex],
      progress: this.progress,
    };
  }

  unlockAudio() {
    this.hasUnlocked = true;
    if (!this.webAudioCtx && (window.AudioContext || window.webkitAudioContext)) {
      try {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        this.webAudioCtx = new Ctx();
        if (this.webAudioCtx.state === 'suspended') {
          this.webAudioCtx.resume().catch(() => {});
        }
      } catch {
        // Ignore if audio context cannot initialize
      }
    }
    this._emit();
  }

  setMuted(muted) {
    this.isMuted = Boolean(muted);
    this.decks.forEach((d) => {
      d.muted = this.isMuted;
    });
    this._emit();
  }

  async togglePlay() {
    this.unlockAudio();
    if (this.isPlaying) {
      this.pause();
    } else {
      await this.play();
    }
  }

  async play() {
    this.unlockAudio();
    this.isPlaying = true;
    this._emit();

    const track = this.tracks[this.currentIndex];
    if (this.missingTracks.has(track.id)) {
      this._startVisualSimulation();
      return;
    }

    const deck = this.decks[this.activeDeckIdx];
    const targetSrc = new URL(track.src, window.location.href).href;
    if (deck.src !== targetSrc) {
      deck.src = track.src;
    }
    deck.muted = this.isMuted;
    deck.volume = 0.85;

    try {
      await deck.play();
      this._stopVisualSimulation();
    } catch {
      // Missing file or blocked play: gracefully fall back to visual spin
      this.missingTracks.add(track.id);
      this._startVisualSimulation();
    }
  }

  pause() {
    this.isPlaying = false;
    this._stopVisualSimulation();
    this.decks.forEach((d) => {
      try {
        d.pause();
      } catch {
        // Ignore
      }
    });
    this._emit();
  }

  async nextTrack() {
    const nextIdx = (this.currentIndex + 1) % this.tracks.length;
    await this.selectTrack(nextIdx, { autoPlay: true });
  }

  async prevTrack() {
    const prevIdx = (this.currentIndex - 1 + this.tracks.length) % this.tracks.length;
    await this.selectTrack(prevIdx, { autoPlay: true });
  }

  async selectTrackById(trackId, opts = {}) {
    const idx = this.tracks.findIndex((t) => t.id === trackId);
    if (idx !== -1) {
      await this.selectTrack(idx, opts);
    }
  }

  /**
   * Switches track with a smooth 600ms crossfade when already playing.
   */
  async selectTrack(index, { autoPlay = false } = {}) {
    if (index < 0 || index >= this.tracks.length) return;
    if (index === this.currentIndex && !autoPlay) return;

    const wasPlaying = this.isPlaying;
    this.currentIndex = index;
    this.progress = 0;
    this.simElapsed = 0;
    this._emit();

    const shouldPlay = autoPlay || (wasPlaying && this.hasUnlocked);
    if (!shouldPlay) return;

    this.unlockAudio();
    this.isPlaying = true;
    this._emit();

    const track = this.tracks[this.currentIndex];
    if (this.missingTracks.has(track.id)) {
      this._fadeOutDeck(this.decks[this.activeDeckIdx], 600);
      this._startVisualSimulation();
      return;
    }

    const outgoingDeck = this.decks[this.activeDeckIdx];
    const incomingIdx = 1 - this.activeDeckIdx;
    const incomingDeck = this.decks[incomingIdx];
    this.activeDeckIdx = incomingIdx;

    incomingDeck.src = track.src;
    incomingDeck.currentTime = 0;
    incomingDeck.muted = this.isMuted;
    incomingDeck.volume = 0;

    try {
      await incomingDeck.play();
      this._stopVisualSimulation();
      this._crossfadeDecks(outgoingDeck, incomingDeck, 600);
    } catch (err) {
      // On iOS Safari, secondary <audio> decks may require a direct gesture; reuse unlocked outgoingDeck
      if (err && err.name === 'NotAllowedError') {
        try {
          this.activeDeckIdx = 1 - incomingIdx;
          outgoingDeck.src = track.src;
          outgoingDeck.currentTime = 0;
          outgoingDeck.muted = this.isMuted;
          outgoingDeck.volume = 0.85;
          await outgoingDeck.play();
          this._stopVisualSimulation();
          return;
        } catch {
          // Still blocked: fall through to visual spin without marking file missing
        }
      } else {
        this.missingTracks.add(track.id);
      }
      this._fadeOutDeck(outgoingDeck, 600);
      this._startVisualSimulation();
    }
  }

  _fadeOutDeck(deck, durationMs) {
    const startVol = deck.volume || 0.85;
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - start) / durationMs);
      try {
        deck.volume = Math.max(0, startVol * (1 - t));
      } catch {
        // iOS read-only volume fallback
      }
      if (t < 1) {
        requestAnimationFrame(step);
      } else {
        try {
          deck.pause();
        } catch {
          // Ignore
        }
      }
    };
    requestAnimationFrame(step);
  }

  _crossfadeDecks(outDeck, inDeck, durationMs) {
    if (this.fadeTimer) cancelAnimationFrame(this.fadeTimer);
    const start = performance.now();
    const outStartVol = outDeck.paused ? 0 : outDeck.volume || 0.85;
    const targetVol = 0.85;

    const tick = (now) => {
      const t = Math.min(1, (now - start) / durationMs);
      try {
        inDeck.volume = targetVol * t;
        if (!outDeck.paused) {
          outDeck.volume = Math.max(0, outStartVol * (1 - t));
        }
      } catch {
        // Ignore on read-only volume devices
      }
      if (t < 1) {
        this.fadeTimer = requestAnimationFrame(tick);
      } else {
        try {
          outDeck.pause();
        } catch {
          // Ignore
        }
      }
    };
    this.fadeTimer = requestAnimationFrame(tick);
  }

  _startVisualSimulation() {
    this._stopVisualSimulation();
    this.simTimer = window.setInterval(() => {
      if (!this.isPlaying) return;
      this.simElapsed = (this.simElapsed + 0.25) % this.simDuration;
      this.progress = this.simElapsed / this.simDuration;
      this._emit();
    }, 250);
  }

  _stopVisualSimulation() {
    if (this.simTimer) {
      clearInterval(this.simTimer);
      this.simTimer = null;
    }
  }

  /**
   * Very soft paper-flip sound via Web Audio API (muted if audio not unlocked).
   */
  playPageFlip() {
    if (!this.hasUnlocked || this.isMuted || !this.webAudioCtx) return;
    try {
      const ctx = this.webAudioCtx;
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      const bufferSize = Math.floor(ctx.sampleRate * 0.08);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize) * 0.22;
      }
      const source = ctx.createBufferSource();
      source.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1400;
      filter.Q.value = 1.2;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.06, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);

      source.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      source.start();
    } catch {
      // Fail silently
    }
  }

  /**
   * Soft warm chime played at 00:00:00 if audio was unlocked on the countdown screen.
   */
  playCelebrationChime() {
    if (!this.hasUnlocked || this.isMuted || !this.webAudioCtx) return;
    try {
      const ctx = this.webAudioCtx;
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 major arpeggio
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const t0 = ctx.currentTime + idx * 0.09;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t0);
        gain.gain.setValueAtTime(0.001, t0);
        gain.gain.exponentialRampToValueAtTime(0.08, t0 + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.9);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t0);
        osc.stop(t0 + 0.95);
      });
    } catch {
      // Fail silently
    }
  }
}

export const audioProvider = new AudioManager();
