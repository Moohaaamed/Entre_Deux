/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Download,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { soundEngine } from './audio/soundEngine';
import { EntreDeuxLogo } from './components/EntreDeuxLogo';
import { ExportVideoModal } from './components/ExportVideoModal';
import { FilmStage } from './components/FilmStage';
import {
  FILM_DURATION,
  MEDIA,
  SCENES,
  SOURCES_CATALOG,
  formatTime,
} from './data/atlasData';
import { DocumentaryMedia } from './components/DocumentaryMedia';

export default function App() {
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [muted, setMuted] = useState(false);
  const [speed, setSpeed] = useState<1 | 1.25 | 1.5>(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [sourcesOpen, setSourcesOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);

  const stageWrapRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastFrameRef = useRef<number | null>(null);
  const timeRef = useRef(0);

  timeRef.current = time;

  const activeScene =
    SCENES.find((s, i) =>
      i === SCENES.length - 1 ? time >= s.start : time >= s.start && time < s.end,
    ) ?? SCENES[0];

  // Frame-accurate playback loop using requestAnimationFrame
  useEffect(() => {
    if (!playing) {
      soundEngine.pause();
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      lastFrameRef.current = null;
      return;
    }

    const step = (now: number) => {
      if (lastFrameRef.current === null) {
        lastFrameRef.current = now;
      }
      const dt = Math.min(0.1, (now - lastFrameRef.current) / 1000) * speed;
      lastFrameRef.current = now;

      const next = Math.min(FILM_DURATION, timeRef.current + dt);
      timeRef.current = next;
      setTime(next);
      soundEngine.update(next, true);

      if (next >= FILM_DURATION) {
        setPlaying(false);
        soundEngine.pause();
        return;
      }
      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [playing, speed]);

  // Sync mute state with Web Audio engine
  useEffect(() => {
    soundEngine.setMuted(muted);
  }, [muted]);

  // Track fullscreen changes
  useEffect(() => {
    const onFs = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  const handleStartFilm = useCallback(() => {
    soundEngine.ensureInitialized();
    soundEngine.resetCues();
    if (timeRef.current >= FILM_DURATION) {
      timeRef.current = 0;
      setTime(0);
    }
    setHasStarted(true);
    setPlaying(true);
  }, []);

  const handleTogglePlay = useCallback(() => {
    soundEngine.ensureInitialized();
    if (!hasStarted) {
      setHasStarted(true);
      setPlaying(true);
      return;
    }
    if (timeRef.current >= FILM_DURATION) {
      soundEngine.resetCues();
      timeRef.current = 0;
      setTime(0);
      setPlaying(true);
      return;
    }
    setPlaying((p) => !p);
  }, [hasStarted]);

  const handleRestart = useCallback(() => {
    soundEngine.ensureInitialized();
    soundEngine.resetCues();
    timeRef.current = 0;
    setTime(0);
    setHasStarted(true);
    setPlaying(true);
  }, []);

  const handleSeek = useCallback((nextTime: number) => {
    const clamped = Math.max(0, Math.min(FILM_DURATION, nextTime));
    soundEngine.resetCues();
    timeRef.current = clamped;
    setTime(clamped);
    setHasStarted(true);
  }, []);

  const handleToggleFullscreen = useCallback(() => {
    const el = stageWrapRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  const handleCycleSpeed = useCallback(() => {
    setSpeed((prev) => (prev === 1 ? 1.25 : prev === 1.25 ? 1.5 : 1));
  }, []);

  // Keyboard shortcuts for comfortable screening
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === 'Space') {
        e.preventDefault();
        handleTogglePlay();
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        handleSeek(timeRef.current + 5);
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        handleSeek(timeRef.current - 5);
      } else if (e.key === 'm' || e.key === 'M') {
        setMuted((m) => !m);
      } else if (e.key === 'f' || e.key === 'F') {
        handleToggleFullscreen();
      } else if (e.key === 'r' || e.key === 'R') {
        handleRestart();
      } else if (e.key >= '1' && e.key <= '7') {
        const scene = SCENES[Number(e.key) - 1];
        if (scene) handleSeek(scene.start);
      } else if (e.key === 'Escape' && sourcesOpen) {
        setSourcesOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleRestart, handleSeek, handleToggleFullscreen, handleTogglePlay, sourcesOpen]);

  return (
    <div className="min-h-screen bg-[#071C33] text-[#F6F4EF] flex flex-col">
      {/* Minimal 3-zone top bar */}
      <header className="w-full max-w-[1440px] mx-auto px-6 md:px-10 py-4 flex items-center justify-between gap-8 border-b border-[#F6F4EF]/10">
        <a
          href="https://moohaaamed.github.io/Entre_Deux/"
          target="_blank"
          rel="noopener noreferrer"
          className="font-display text-xl font-semibold tracking-[0.14em] text-[#F6F4EF] whitespace-nowrap shrink-0 hover:text-[#F2AC8C] transition-colors"
        >
          ENTRE-DEUX
        </a>

        <nav className="hidden md:flex items-center gap-6 text-xs font-data tracking-[0.12em] text-[#9AACCA]">
          <button
            type="button"
            onClick={() => handleSeek(0)}
            className="whitespace-nowrap shrink-0 hover:text-[#F6F4EF] transition-colors cursor-pointer"
          >
            Ouverture
          </button>
          <button
            type="button"
            onClick={() => handleSeek(27)}
            className="whitespace-nowrap shrink-0 hover:text-[#F6F4EF] transition-colors cursor-pointer"
          >
            2014–2024
          </button>
          <button
            type="button"
            onClick={() => handleSeek(45)}
            className="whitespace-nowrap shrink-0 hover:text-[#F6F4EF] transition-colors cursor-pointer"
          >
            Sept dimensions
          </button>
          <button
            type="button"
            onClick={() => handleSeek(70)}
            className="whitespace-nowrap shrink-0 hover:text-[#F6F4EF] transition-colors cursor-pointer"
          >
            La révélation
          </button>
        </nav>

        <button
          type="button"
          onClick={() => {
            setPlaying(false);
            setExportOpen(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold tracking-wide bg-[#D45B2C] text-[#F6F4EF] rounded-[3px] hover:bg-[#A63A0B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" aria-hidden="true" />
          Télécharger HD
        </button>
      </header>

      {/* Main screening room */}
      <main className="flex-1 w-full max-w-[1380px] mx-auto px-4 sm:px-6 md:px-10 py-6 md:py-8 flex flex-col justify-center">
        {/* 16:9 Cinema frame */}
        <div
          ref={stageWrapRef}
          className={`relative w-full aspect-video bg-[#071C33] border border-[#F6F4EF]/14 shadow-[0_32px_90px_rgba(0,0,0,0.65)] overflow-hidden ${
            isFullscreen ? 'fixed inset-0 z-50 w-screen h-screen aspect-auto border-0' : ''
          }`}
        >
          {/* Active animated film stage */}
          <FilmStage time={time} />

          {/* Pre-play atmospheric poster overlay (unlocks Web Audio smoothly on click) */}
          {!hasStarted && (
            <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#071C33]">
              <div className="absolute inset-0 opacity-45">
                <DocumentaryMedia
                  src={MEDIA.casaAerial}
                  alt="Casablanca vue aérienne"
                  objectPosition="50% 52%"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#071C33] via-[#071C33]/55 to-[#071C33]/70" />
              </div>

              <div className="relative z-10 flex flex-col items-center text-center px-8">
                <EntreDeuxLogo size={76} reveal={1} />
                <p className="mt-5 font-data text-[0.76rem] tracking-[0.28em] text-[#F2AC8C]">
                  CASABLANCA-SETTAT · 2014–2024 · 02:00
                </p>
                <h1 className="mt-3 font-display text-[clamp(2.3rem,5vw,4.4rem)] font-semibold leading-[1.04] text-[#F6F4EF] max-w-3xl text-balance">
                  Une région. Des réalités qui ne se ressemblent pas.
                </h1>
                <p className="mt-3 font-editorial text-sm md:text-base text-[#C4C6CE] max-w-xl">
                  Film documentaire animé issu de l’atlas territorial ENTRE-DEUX.
                </p>

                <button
                  type="button"
                  onClick={handleStartFilm}
                  className="mt-8 inline-flex items-center gap-3 px-7 py-3.5 bg-[#D45B2C] text-[#F6F4EF] text-sm font-semibold tracking-wide rounded-[3px] hover:bg-[#A63A0B] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F2AC8C]"
                >
                  <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                  Lancer le film
                </button>
              </div>
            </div>
          )}

          {/* Subtle click-to-toggle overlay during active playback */}
          {hasStarted && (
            <button
              type="button"
              onClick={handleTogglePlay}
              aria-label={playing ? 'Mettre en pause' : 'Reprendre la lecture'}
              className="absolute inset-0 z-20 cursor-pointer bg-transparent"
            />
          )}

          {/* Subtle end-of-film replay button overlay */}
          {hasStarted && !playing && time >= FILM_DURATION && (
            <div className="absolute bottom-8 right-10 z-30">
              <button
                type="button"
                onClick={handleRestart}
                className="inline-flex items-center gap-2.5 px-5 py-2.5 bg-[#D45B2C] text-[#F6F4EF] text-xs font-semibold tracking-wide rounded-[3px] hover:bg-[#A63A0B] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Revoir le film
              </button>
            </div>
          )}

          {/* Minimal fullscreen exit control when fullscreen is active */}
          {isFullscreen && (
            <button
              type="button"
              onClick={handleToggleFullscreen}
              aria-label="Quitter le plein écran"
              className="absolute top-5 right-6 z-40 p-2 bg-[#071C33]/75 text-[#F6F4EF] border border-[#F6F4EF]/20 rounded-[3px] hover:border-[#D45B2C] transition-colors cursor-pointer"
            >
              <Minimize2 className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Transport controls & timeline scrubber beneath the 16:9 frame */}
        <div className="mt-5 space-y-4">
          <div className="relative flex items-center gap-4">
            <button
              type="button"
              onClick={handleTogglePlay}
              aria-label={playing ? 'Pause' : 'Lecture'}
              className="w-10 h-10 flex items-center justify-center bg-[#D45B2C] text-[#F6F4EF] rounded-[3px] hover:bg-[#A63A0B] transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2AC8C]"
            >
              {playing ? (
                <Pause className="w-4 h-4 fill-current" aria-hidden="true" />
              ) : (
                <Play className="w-4 h-4 fill-current ml-0.5" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={handleRestart}
              aria-label="Recommencer"
              className="w-10 h-10 flex items-center justify-center border border-[#F6F4EF]/15 text-[#C4C6CE] rounded-[3px] hover:text-[#F6F4EF] hover:border-[#F6F4EF]/40 transition-colors shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
            </button>

            <div className="font-data text-xs text-[#F6F4EF] whitespace-nowrap shrink-0 min-w-[86px]">
              <span>{formatTime(time)}</span>
              <span className="text-[#9AACCA]"> / {formatTime(FILM_DURATION)}</span>
            </div>

            {/* Scrubber track with chapter ticks */}
            <div className="relative flex-1 flex items-center">
              <div className="absolute inset-x-0 h-[3px] bg-[#F6F4EF]/15 pointer-events-none">
                <div
                  className="h-full bg-[#D45B2C]"
                  style={{ width: `${(time / FILM_DURATION) * 100}%` }}
                />
                {SCENES.slice(1).map((scene) => (
                  <div
                    key={scene.id}
                    className="absolute top-1/2 -translate-y-1/2 w-px h-2.5 bg-[#F6F4EF]/45"
                    style={{ left: `${(scene.start / FILM_DURATION) * 100}%` }}
                  />
                ))}
              </div>
              <input
                type="range"
                min={0}
                max={FILM_DURATION}
                step={0.05}
                value={time}
                onChange={(e) => handleSeek(Number(e.target.value))}
                aria-label="Position dans le film"
                className="film-scrubber relative z-10 w-full h-6"
              />
            </div>

            <button
              type="button"
              onClick={handleCycleSpeed}
              aria-label="Vitesse de lecture"
              className="px-2.5 h-10 font-data text-xs border border-[#F6F4EF]/15 text-[#C4C6CE] rounded-[3px] hover:text-[#F6F4EF] hover:border-[#F6F4EF]/40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {speed}×
            </button>

            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              aria-label={muted ? 'Activer le son' : 'Couper le son'}
              className="w-10 h-10 flex items-center justify-center border border-[#F6F4EF]/15 text-[#C4C6CE] rounded-[3px] hover:text-[#F6F4EF] hover:border-[#F6F4EF]/40 transition-colors shrink-0 cursor-pointer"
            >
              {muted ? (
                <VolumeX className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Volume2 className="w-4 h-4" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setSourcesOpen(true)}
              aria-label="Sources et méthodologie"
              className="inline-flex items-center gap-1.5 px-3 h-10 border border-[#F6F4EF]/15 text-xs text-[#C4C6CE] rounded-[3px] hover:text-[#F6F4EF] hover:border-[#F6F4EF]/40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Sources</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setPlaying(false);
                setExportOpen(true);
              }}
              aria-label="Télécharger la vidéo en 1080p HD"
              className="inline-flex items-center gap-1.5 px-3 h-10 border border-[#D45B2C]/70 text-xs font-medium text-[#F2AC8C] rounded-[3px] hover:bg-[#D45B2C] hover:text-[#F6F4EF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">1080p</span>
            </button>

            <button
              type="button"
              onClick={handleToggleFullscreen}
              aria-label={isFullscreen ? 'Quitter le plein écran' : 'Plein écran'}
              className="w-10 h-10 flex items-center justify-center border border-[#F6F4EF]/15 text-[#C4C6CE] rounded-[3px] hover:text-[#F6F4EF] hover:border-[#F6F4EF]/40 transition-colors shrink-0 cursor-pointer"
            >
              {isFullscreen ? (
                <Minimize2 className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Maximize2 className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>

          {/* Chapter navigation strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 pt-3 border-t border-[#F6F4EF]/10">
            {SCENES.map((scene) => {
              const isCurrent = activeScene.id === scene.id;
              return (
                <button
                  key={scene.id}
                  type="button"
                  onClick={() => handleSeek(scene.start)}
                  className={`text-left px-3 py-2 border rounded-[2px] transition-colors cursor-pointer ${
                    isCurrent
                      ? 'border-[#D45B2C] bg-[#152942] text-[#F6F4EF]'
                      : 'border-transparent hover:border-[#F6F4EF]/15 text-[#9AACCA] hover:text-[#F6F4EF]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 font-data text-[0.68rem]">
                    <span className={isCurrent ? 'text-[#F2AC8C]' : 'text-[#9AACCA]'}>
                      {scene.code}
                    </span>
                    <span className="text-[#9AACCA]/75">{formatTime(scene.start)}</span>
                  </div>
                  <p className="mt-0.5 text-xs font-medium truncate">{scene.title}</p>
                </button>
              );
            })}
          </div>
        </div>
      </main>

      {/* Quiet footer */}
      <footer className="w-full max-w-[1380px] mx-auto px-6 md:px-10 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#9AACCA] border-t border-[#F6F4EF]/10">
        <p>ENTRE-DEUX · Atlas territorial de Casablanca-Settat (2014–2024)</p>
        <p className="font-data text-[0.68rem]">
          Raccourcis : Espace · ←/→ · M (son) · F (plein écran) · 1–7 (scènes)
        </p>
      </footer>

      {/* Sources & methodological notes slide-over drawer */}
      {sourcesOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-[#071C33]/75 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="sources-title"
          onClick={() => setSourcesOpen(false)}
        >
          <div
            className="w-full max-w-lg h-full bg-[#0E2239] border-l border-[#F6F4EF]/15 p-8 overflow-y-auto flex flex-col justify-between"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="flex items-center justify-between pb-5 border-b border-[#F6F4EF]/15">
                <div>
                  <p className="font-data text-[0.68rem] tracking-[0.2em] text-[#F2AC8C]">
                    INTÉGRITÉ DES DONNÉES
                  </p>
                  <h2
                    id="sources-title"
                    className="mt-1 font-display text-2xl font-semibold text-[#F6F4EF]"
                  >
                    Sources & précautions de lecture
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSourcesOpen(false)}
                  aria-label="Fermer"
                  className="w-9 h-9 flex items-center justify-center border border-[#F6F4EF]/15 rounded-[3px] text-[#C4C6CE] hover:text-[#F6F4EF] hover:border-[#D45B2C] transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <p className="mt-5 text-sm leading-relaxed text-[#C4C6CE]">
                Toutes les statistiques présentées dans ce film proviennent des jeux de données
                validés de l’atlas territorial ENTRE-DEUX. Aucune valeur n’est interpolée ou
                inventée.
              </p>

              <div className="mt-6 space-y-5">
                {SOURCES_CATALOG.map((item) => (
                  <div
                    key={item.corpus}
                    className="pb-5 border-b border-[#F6F4EF]/12 last:border-b-0"
                  >
                    <p className="font-display text-lg font-semibold text-[#F6F4EF]">
                      {item.corpus}
                    </p>
                    <p className="mt-1 font-data text-[0.7rem] text-[#F2AC8C]">
                      {item.producer} · {item.period}
                    </p>
                    <p className="mt-1.5 text-xs text-[#9AACCA]">{item.scope}</p>
                    <p className="mt-2 text-sm leading-relaxed text-[#C4C6CE]">{item.note}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-6 border-t border-[#F6F4EF]/15 text-xs text-[#9AACCA]">
              <p>
                Contours administratifs : geoBoundaries MAR ADM2 (projection corrigée en
                latitude).
              </p>
              <p className="mt-2">
                Étude complète :{' '}
                <a
                  href="https://moohaaamed.github.io/Entre_Deux/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#F2AC8C] underline underline-offset-4 hover:text-[#F6F4EF]"
                >
                  moohaaamed.github.io/Entre_Deux
                </a>
              </p>
            </div>
          </div>
        </div>
      )}

      {/* High-quality 1080p video export modal */}
      <ExportVideoModal
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        onBeforeExport={() => {
          setPlaying(false);
          setHasStarted(true);
        }}
      />
    </div>
  );
}
