import { useEffect, useRef, useState } from 'react';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Sliders,
  Sparkles,
  Mic,
  Music,
  Waves,
  MoveHorizontal,
} from 'lucide-react';
import { assetUrl } from '../utils/assetUrl';
import Tilt3DCard from './Tilt3DCard';
import KineticHeading from './KineticHeading';

const LUT_PRESETS = [
  {
    id: 'amber',
    name: 'Cinema Amber & Teal',
    filter: 'contrast(1.22) saturate(1.25) sepia(0.14) brightness(1.02)',
  },
  {
    id: 'luxury',
    name: 'Luxury Commercial',
    filter: 'contrast(1.18) saturate(1.18) brightness(1.05)',
  },
  {
    id: 'moody',
    name: 'Moody 35mm Film',
    filter: 'contrast(1.28) saturate(0.92) sepia(0.22) brightness(0.96)',
  },
];

export default function LiveProjectsLab() {
  const rawVideoRef = useRef(null);
  const gradedVideoRef = useRef(null);
  const containerRef = useRef(null);

  // Web Audio refs for live 3-channel mixer feedback
  const audioCtxRef = useRef(null);
  const sfxGainRef = useRef(null);
  const musicGainRef = useRef(null);
  const sfxIntervalRef = useRef(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [splitPos, setSplitPos] = useState(52);
  const [isDragging, setIsDragging] = useState(false);
  const [activeLut, setActiveLut] = useState(LUT_PRESETS[0]);

  // Sound Design & 3-Channel Mixer State
  const [soundDesignOn, setSoundDesignOn] = useState(true);
  const [dialogueVol, setDialogueVol] = useState(85);
  const [sfxVol, setSfxVol] = useState(78);
  const [musicVol, setMusicVol] = useState(65);

  // Initialize or update Web Audio API engine so user hears real-time SFX & Music stem changes
  const initAudioEngine = () => {
    if (audioCtxRef.current) {
      if (audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume();
      }
      return;
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    audioCtxRef.current = ctx;

    // Music Bus: Warm cinematic pad (two detuned lowpass oscillators)
    const musicGain = ctx.createGain();
    const musicFilter = ctx.createBiquadFilter();
    musicFilter.type = 'lowpass';
    musicFilter.frequency.value = 420;

    const osc1 = ctx.createOscillator();
    osc1.type = 'sawtooth';
    osc1.frequency.value = 110; // A2

    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.value = 164.81; // E3

    osc1.connect(musicFilter);
    osc2.connect(musicFilter);
    musicFilter.connect(musicGain);
    musicGain.connect(ctx.destination);

    osc1.start();
    osc2.start();
    musicGain.gain.value = 0;
    musicGainRef.current = musicGain;

    // SFX Bus: Subtle cinematic whoosh / sub-pulse generator
    const sfxGain = ctx.createGain();
    sfxGain.gain.value = 0;
    sfxGain.connect(ctx.destination);
    sfxGainRef.current = sfxGain;

    sfxIntervalRef.current = setInterval(() => {
      if (!audioCtxRef.current || !sfxGainRef.current) return;
      const now = audioCtxRef.current.currentTime;
      const pulseOsc = audioCtxRef.current.createOscillator();
      const pulseEnv = audioCtxRef.current.createGain();
      pulseOsc.type = 'sine';
      pulseOsc.frequency.setValueAtTime(95, now);
      pulseOsc.frequency.exponentialRampToValueAtTime(38, now + 0.35);

      pulseEnv.gain.setValueAtTime(0.001, now);
      pulseEnv.gain.linearRampToValueAtTime(0.28, now + 0.04);
      pulseEnv.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

      pulseOsc.connect(pulseEnv);
      pulseEnv.connect(sfxGainRef.current);
      pulseOsc.start(now);
      pulseOsc.stop(now + 0.5);
    }, 2400);
  };

  // Sync audio levels whenever sliders, play state, or Sound Design toggle change
  useEffect(() => {
    const rawVid = rawVideoRef.current;
    if (rawVid) {
      rawVid.muted = !isPlaying;
      rawVid.volume = Math.min(1, Math.max(0, dialogueVol / 100));
    }

    if (audioCtxRef.current && musicGainRef.current && sfxGainRef.current) {
      const now = audioCtxRef.current.currentTime;
      const activeMusic = isPlaying && soundDesignOn ? (musicVol / 100) * 0.055 : 0;
      const activeSfx = isPlaying && soundDesignOn ? (sfxVol / 100) * 0.45 : 0;

      musicGainRef.current.gain.setTargetAtTime(activeMusic, now, 0.08);
      sfxGainRef.current.gain.setTargetAtTime(activeSfx, now, 0.08);
    }
  }, [isPlaying, soundDesignOn, dialogueVol, sfxVol, musicVol]);

  useEffect(() => {
    return () => {
      if (sfxIntervalRef.current) clearInterval(sfxIntervalRef.current);
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const togglePlay = () => {
    const raw = rawVideoRef.current;
    const graded = gradedVideoRef.current;
    if (!raw || !graded) return;

    if (isPlaying) {
      raw.pause();
      graded.pause();
      setIsPlaying(false);
    } else {
      initAudioEngine();
      graded.currentTime = raw.currentTime;
      raw.play().catch(() => {});
      graded.play().catch(() => {});
      setIsPlaying(true);
    }
  };

  const handleSplitMove = (clientX) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSplitPos(Math.min(96, Math.max(4, pct)));
  };

  const applyMixPreset = (d, s, m, sdOn = true) => {
    setSoundDesignOn(sdOn);
    setDialogueVol(d);
    setSfxVol(s);
    setMusicVol(m);
  };

  return (
    <section id="live-lab" className="relative py-20 sm:py-28">
      {/* Subtle warm radial backdrop */}
      <div className="pointer-events-none absolute top-1/3 left-1/2 h-[520px] w-[720px] -translate-x-1/2 rounded-full bg-[#FF5E14]/10 blur-[120px]" />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#FF5E14]/35 bg-[#FF5E14]/10 px-3 py-1 text-xs font-medium text-[#FF7A2F]">
              <Sliders className="h-3.5 w-3.5" />
              Interactive Live Projects Lab
            </div>
            <KineticHeading
              as="h2"
              className="mt-3 font-display text-3xl font-extrabold uppercase tracking-tight text-white sm:text-5xl"
              segments={[
                { text: 'Color Grade &' },
                { text: 'Sound Mixer', className: 'text-[#FF5E14]', accentOnHover: true },
              ]}
            />
          </div>
          <p className="max-w-md text-sm leading-relaxed text-white/65">
            Drag the split slider to compare raw log footage against final color grading, then
            toggle Sound Design and mix Dialogue, SFX, and Music in real time.
          </p>
        </div>

        {/* Main Interactive Studio Card */}
        <Tilt3DCard
          maxTilt={2.5}
          className="mt-10 rounded-3xl border border-white/12 bg-[#0d0d12]/95 p-4 sm:p-6 shadow-[0_30px_90px_rgba(0,0,0,0.85)]"
        >
          {/* Top Bar: LUT Selector + Playback */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono-tech text-[11px] uppercase tracking-wider text-white/45">
                LUT Profile:
              </span>
              {LUT_PRESETS.map((lut) => (
                <button
                  key={lut.id}
                  type="button"
                  onClick={() => setActiveLut(lut)}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium transition-all ${
                    activeLut.id === lut.id
                      ? 'bg-[#FF5E14] text-white shadow-[0_0_16px_rgba(255,94,20,0.45)]'
                      : 'border border-white/12 bg-white/5 text-white/70 hover:text-white'
                  }`}
                >
                  {lut.name}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={togglePlay}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#FF5E14] hover:border-[#FF5E14]"
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 fill-white" />}
              {isPlaying ? 'Pause Live Preview' : 'Play & Hear Live Mix'}
            </button>
          </div>

          {/* Before / After Color Grading Split Video Stage */}
          <div
            ref={containerRef}
            data-cursor="drag"
            onMouseDown={() => setIsDragging(true)}
            onMouseUp={() => setIsDragging(false)}
            onMouseLeave={() => setIsDragging(false)}
            onMouseMove={(e) => {
              if (isDragging) handleSplitMove(e.clientX);
            }}
            onTouchMove={(e) => {
              if (e.touches[0]) handleSplitMove(e.touches[0].clientX);
            }}
            onClick={(e) => handleSplitMove(e.clientX)}
            className="relative aspect-video w-full select-none overflow-hidden rounded-2xl border border-white/10 bg-black"
          >
            {/* Base Layer: Graded (Right side) */}
            <video
              ref={gradedVideoRef}
              src={`${assetUrl('/demo-reel.mp4')}#t=0.2`}
              muted
              loop
              playsInline
              preload="auto"
              onLoadedMetadata={(e) => {
                if (e.currentTarget.currentTime === 0) e.currentTarget.currentTime = 0.2;
              }}
              style={{ filter: activeLut.filter }}
              className="absolute inset-0 h-full w-full object-cover"
            />

            {/* Clipped Layer: Raw / Uncorrected (Left side) */}
            <div
              className="absolute inset-0 overflow-hidden"
              style={{ clipPath: `inset(0 ${100 - splitPos}% 0 0)` }}
            >
              <video
                ref={rawVideoRef}
                src={`${assetUrl('/demo-reel.mp4')}#t=0.2`}
                loop
                playsInline
                preload="auto"
                onLoadedMetadata={(e) => {
                  if (e.currentTarget.currentTime === 0) e.currentTarget.currentTime = 0.2;
                }}
                style={{
                  filter: 'grayscale(48%) contrast(0.82) brightness(1.06) saturate(0.62)',
                }}
                className="h-full w-full object-cover"
              />
            </div>

            {/* Labels (compact on mobile so they never overlap) */}
            <div className="pointer-events-none absolute top-2.5 left-2.5 rounded-full border border-white/20 bg-black/70 px-2.5 py-0.5 font-mono-tech text-[9px] uppercase tracking-wider text-white/85 backdrop-blur-md sm:top-4 sm:left-4 sm:px-3 sm:py-1 sm:text-[11px]">
              BEFORE <span className="hidden sm:inline">• RAW LOG</span>
            </div>
            <div className="pointer-events-none absolute top-2.5 right-2.5 rounded-full border border-[#FF5E14]/50 bg-[#FF5E14]/85 px-2.5 py-0.5 font-mono-tech text-[9px] uppercase tracking-wider text-white backdrop-blur-md sm:top-4 sm:right-4 sm:px-3 sm:py-1 sm:text-[11px]">
              AFTER <span className="hidden sm:inline">• {activeLut.name}</span>
            </div>

            {/* Split Divider Line + Handle */}
            <div
              className="pointer-events-none absolute inset-y-0 z-20 w-0.5 bg-white shadow-[0_0_16px_rgba(255,255,255,0.9)]"
              style={{ left: `${splitPos}%` }}
            >
              <div className="absolute top-1/2 left-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-[#FF5E14] text-white shadow-[0_0_24px_rgba(255,94,20,0.85)]">
                <MoveHorizontal className="h-4 w-4" />
              </div>
            </div>

            {!isPlaying && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  togglePlay();
                }}
                className="absolute inset-0 z-10 flex items-center justify-center bg-black/25 transition-colors hover:bg-black/10"
              >
                <span className="flex h-16 w-16 items-center justify-center rounded-full border border-white/30 bg-[#FF5E14]/90 text-white shadow-[0_0_40px_rgba(255,94,20,0.65)] backdrop-blur-md">
                  <Play className="ml-1 h-7 w-7 fill-white" />
                </span>
              </button>
            )}
          </div>

          {/* Sound Design On/Off + 3-Channel Controller Mixer Bars */}
          <div className="mt-6 rounded-2xl border border-white/10 bg-[#08080b] p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FF5E14]/15 text-[#FF7A2F]">
                  <Sparkles className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-white">
                    Sound Design & 3-Stem Audio Controller
                  </h3>
                  <p className="text-xs text-white/50">
                    Toggle Sound Design or adjust Dialogue, SFX, and Music bars live.
                  </p>
                </div>
              </div>

              {/* Master Sound Design On/Off Toggle */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSoundDesignOn((v) => !v)}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                    soundDesignOn
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 shadow-[0_0_20px_rgba(16,185,129,0.2)]'
                      : 'bg-white/5 text-white/55 border border-white/15'
                  }`}
                >
                  {soundDesignOn ? (
                    <Volume2 className="h-3.5 w-3.5" />
                  ) : (
                    <VolumeX className="h-3.5 w-3.5" />
                  )}
                  Sound Design: {soundDesignOn ? 'ON' : 'OFF'}
                </button>

                <button
                  type="button"
                  onClick={() => applyMixPreset(85, 78, 65, true)}
                  className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] text-white/70 hover:text-white"
                >
                  Full Mix
                </button>
                <button
                  type="button"
                  onClick={() => applyMixPreset(100, 15, 15, true)}
                  className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] text-white/70 hover:text-white"
                >
                  Dialogue Focus
                </button>
              </div>
            </div>

            {/* 3 Mixer Bars */}
            <div className="mt-5 grid gap-5 md:grid-cols-3">
              {/* Channel 1: Dialogue */}
              <div className="rounded-xl border border-white/8 bg-white/[0.02] p-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-xs font-semibold text-white">
                    <Mic className="h-3.5 w-3.5 text-sky-400" />
                    01. Dialogue
                  </span>
                  <span className="font-mono-tech text-xs text-sky-300">{dialogueVol}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={dialogueVol}
                  onChange={(e) => setDialogueVol(Number(e.target.value))}
                  className="mixer-slider w-full"
                />
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/8">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-sky-500 to-sky-300 transition-all duration-150"
                    style={{ width: `${isPlaying ? dialogueVol : dialogueVol * 0.35}%` }}
                  />
                </div>
              </div>

              {/* Channel 2: Sound Design / SFX */}
              <div
                className={`rounded-xl border border-white/8 bg-white/[0.02] p-4 transition-opacity ${
                  soundDesignOn ? 'opacity-100' : 'opacity-45'
                }`}
              >
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-[11px] font-semibold text-white lg:text-xs">
                    <Waves className="h-3.5 w-3.5 shrink-0 text-[#FF5E14]" />
                    02. SFX / Sound
                  </span>
                  <span className="font-mono-tech text-xs text-[#FF7A2F]">
                    {soundDesignOn ? `${sfxVol}%` : 'BYPASS'}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  disabled={!soundDesignOn}
                  value={sfxVol}
                  onChange={(e) => setSfxVol(Number(e.target.value))}
                  className="mixer-slider w-full"
                />
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/8">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#FF5E14] to-[#ffb085] transition-all duration-150"
                    style={{
                      width: `${soundDesignOn ? (isPlaying ? sfxVol : sfxVol * 0.35) : 0}%`,
                    }}
                  />
                </div>
              </div>

              {/* Channel 3: Music */}
              <div
                className={`rounded-xl border border-white/8 bg-white/[0.02] p-4 transition-opacity ${
                  soundDesignOn ? 'opacity-100' : 'opacity-45'
                }`}
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-xs font-semibold text-white">
                    <Music className="h-3.5 w-3.5 text-emerald-400" />
                    03. Music Score
                  </span>
                  <span className="font-mono-tech text-xs text-emerald-300">
                    {soundDesignOn ? `${musicVol}%` : 'BYPASS'}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  disabled={!soundDesignOn}
                  value={musicVol}
                  onChange={(e) => setMusicVol(Number(e.target.value))}
                  className="mixer-slider w-full"
                />
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/8">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-300 transition-all duration-150"
                    style={{
                      width: `${soundDesignOn ? (isPlaying ? musicVol : musicVol * 0.35) : 0}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </Tilt3DCard>
      </div>
    </section>
  );
}
