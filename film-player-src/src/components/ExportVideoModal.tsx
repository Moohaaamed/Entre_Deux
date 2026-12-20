import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Download, Film, X } from 'lucide-react';
import { FILM_DURATION, formatFrInt, formatTime } from '../data/atlasData';
import {
  exportFilmToMp4,
  isWebCodecsMp4Supported,
  type ExportResult,
} from '../export/videoExporter';

interface ExportVideoModalProps {
  open: boolean;
  onClose: () => void;
  onBeforeExport: () => void;
}

export function ExportVideoModal({
  open,
  onClose,
  onBeforeExport,
}: ExportVideoModalProps) {
  const [durationChoice, setDurationChoice] = useState<number>(FILM_DURATION);
  const [resolution, setResolution] = useState<'1080p' | '720p'>('1080p');
  const [status, setStatus] = useState<'idle' | 'rendering' | 'done' | 'error'>('idle');
  const [phase, setPhase] = useState<'audio' | 'video' | 'mux'>('audio');
  const [currentFrame, setCurrentFrame] = useState(0);
  const [totalFrames, setTotalFrames] = useState(FILM_DURATION * 30);
  const [etaSec, setEtaSec] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');
  const [result, setResult] = useState<ExportResult | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const supported = isWebCodecsMp4Supported();

  useEffect(() => {
    if (!open && abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
  }, [open]);

  useEffect(() => {
    return () => {
      if (result?.url) URL.revokeObjectURL(result.url);
    };
  }, [result]);

  if (!open) return null;

  const triggerDownload = (res: ExportResult) => {
    const a = document.createElement('a');
    a.href = res.url;
    a.download = res.filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleStartExport = async () => {
    onBeforeExport();
    setStatus('rendering');
    setPhase('audio');
    setCurrentFrame(0);
    setTotalFrames(durationChoice * 30);
    setEtaSec(0);
    setErrorMsg('');
    if (result?.url) {
      URL.revokeObjectURL(result.url);
      setResult(null);
    }

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await exportFilmToMp4({
        durationSec: durationChoice,
        resolution,
        fps: 30,
        onProgress: (info) => {
          setPhase(info.phase);
          setCurrentFrame(info.currentFrame);
          setTotalFrames(info.totalFrames);
          setEtaSec(info.etaSec);
        },
        signal: controller.signal,
      });
      setResult(res);
      setStatus('done');
      triggerDownload(res);
    } catch (err) {
      if (controller.signal.aborted) {
        setStatus('idle');
      } else {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : 'Impossible de générer le MP4 dans ce navigateur.',
        );
        setStatus('error');
      }
    } finally {
      abortRef.current = null;
    }
  };

  const handleCancel = () => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    setStatus('idle');
  };

  const handleClose = () => {
    handleCancel();
    onClose();
  };

  const pct = totalFrames > 0 ? Math.min(100, (currentFrame / totalFrames) * 100) : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#071C33]/82 backdrop-blur-sm px-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
      onClick={status === 'rendering' ? undefined : handleClose}
    >
      <div
        className="w-full max-w-lg bg-[#0E2239] border border-[#F6F4EF]/16 shadow-[0_30px_90px_rgba(0,0,0,0.6)] p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#F6F4EF]/14">
          <div>
            <p className="font-data text-[0.7rem] tracking-[0.22em] text-[#F2AC8C]">
              RENDU IMAGE PAR IMAGE · ZÉRO SACCADE
            </p>
            <h2
              id="export-modal-title"
              className="mt-1 font-display text-2xl font-semibold text-[#F6F4EF]"
            >
              Exporter en MP4 (H.264)
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Fermer"
            className="w-9 h-9 flex items-center justify-center border border-[#F6F4EF]/15 rounded-[3px] text-[#C4C6CE] hover:text-[#F6F4EF] hover:border-[#D45B2C] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 space-y-5">
          {/* Technical specs */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-data text-xs text-[#9AACCA]">
            <span>{resolution === '1080p' ? '1920 × 1080' : '1280 × 720'}</span>
            <span aria-hidden="true">·</span>
            <span>30 fps constant</span>
            <span aria-hidden="true">·</span>
            <span>H.264 MP4</span>
            <span aria-hidden="true">·</span>
            <span>Audio synchronisé</span>
          </div>

          {!supported && (
            <p className="text-xs leading-relaxed text-[#F2AC8C] border border-[#D45B2C]/40 bg-[#D45B2C]/10 p-3 rounded-[3px]">
              Votre navigateur ne prend pas en charge WebCodecs. Utilisez une version récente de
              Google Chrome, Microsoft Edge ou Safari pour l’export MP4 image par image.
            </p>
          )}

          {status === 'idle' && (
            <>
              {/* Resolution */}
              <div className="space-y-2">
                <p className="text-xs font-medium text-[#C4C6CE]">Résolution</p>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setResolution('1080p')}
                    className={`p-3 text-left border rounded-[3px] transition-colors cursor-pointer ${
                      resolution === '1080p'
                        ? 'border-[#D45B2C] bg-[#152942] text-[#F6F4EF]'
                        : 'border-[#F6F4EF]/15 text-[#9AACCA] hover:text-[#F6F4EF]'
                    }`}
                  >
                    <p className="font-data text-xs text-[#F2AC8C]">1920 × 1080</p>
                    <p className="mt-0.5 text-sm font-semibold">Full HD 1080p</p>
                    <p className="mt-0.5 text-xs text-[#9AACCA]">8 Mbps · Qualité max</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setResolution('720p')}
                    className={`p-3 text-left border rounded-[3px] transition-colors cursor-pointer ${
                      resolution === '720p'
                        ? 'border-[#D45B2C] bg-[#152942] text-[#F6F4EF]'
                        : 'border-[#F6F4EF]/15 text-[#9AACCA] hover:text-[#F6F4EF]'
                    }`}
                  >
                    <p className="font-data text-xs text-[#8CD3CF]">1280 × 720</p>
                    <p className="mt-0.5 text-sm font-semibold">HD 720p</p>
                    <p className="mt-0.5 text-xs text-[#9AACCA]">4,2 Mbps · Plus rapide</p>
                  </button>
                </div>
              </div>

              {/* Duration */}
              <div className="space-y-2">
                <p className="text-xs font-medium text-[#C4C6CE]">Durée</p>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setDurationChoice(FILM_DURATION)}
                    className={`p-3 text-left border rounded-[3px] transition-colors cursor-pointer ${
                      durationChoice === FILM_DURATION
                        ? 'border-[#D45B2C] bg-[#152942] text-[#F6F4EF]'
                        : 'border-[#F6F4EF]/15 text-[#9AACCA] hover:text-[#F6F4EF]'
                    }`}
                  >
                    <p className="font-data text-xs text-[#F2AC8C]">02:00</p>
                    <p className="mt-0.5 text-sm font-semibold">Film complet</p>
                    <p className="mt-0.5 text-xs text-[#9AACCA]">3 600 images exactes</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDurationChoice(30)}
                    className={`p-3 text-left border rounded-[3px] transition-colors cursor-pointer ${
                      durationChoice === 30
                        ? 'border-[#D45B2C] bg-[#152942] text-[#F6F4EF]'
                        : 'border-[#F6F4EF]/15 text-[#9AACCA] hover:text-[#F6F4EF]'
                    }`}
                  >
                    <p className="font-data text-xs text-[#8CD3CF]">00:30</p>
                    <p className="mt-0.5 text-sm font-semibold">Extrait rapide</p>
                    <p className="mt-0.5 text-xs text-[#9AACCA]">900 images exactes</p>
                  </button>
                </div>
              </div>

              <p className="text-xs leading-relaxed text-[#9AACCA]">
                Chaque image est calculée et encodée une par une à cadence constante (30 fps) avec
                l’audio mixé hors ligne : aucune image perdue, lecture fluide sur QuickTime,
                Windows, VLC, Premiere et réseaux sociaux.
              </p>

              <button
                type="button"
                disabled={!supported}
                onClick={handleStartExport}
                className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3.5 bg-[#D45B2C] text-[#F6F4EF] text-sm font-semibold tracking-wide rounded-[3px] hover:bg-[#A63A0B] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <Film className="w-4 h-4" aria-hidden="true" />
                Générer le MP4 {resolution} ({formatTime(durationChoice)})
              </button>
            </>
          )}

          {status === 'rendering' && (
            <div className="space-y-4 py-2">
              <div className="flex items-center justify-between text-sm gap-4">
                <span className="text-[#F6F4EF] font-medium">
                  {phase === 'audio'
                    ? 'Mixage de la bande sonore…'
                    : phase === 'mux'
                      ? 'Finalisation du conteneur MP4…'
                      : `Encodage image ${formatFrInt(currentFrame)} / ${formatFrInt(totalFrames)}`}
                </span>
                <span className="font-data text-[#F2AC8C] shrink-0">
                  {phase === 'video' ? `${Math.round(pct)} %` : '…'}
                </span>
              </div>
              <div className="h-2.5 bg-[#F6F4EF]/12 overflow-hidden rounded-[2px]">
                <div
                  className="h-full bg-[#D45B2C] transition-all duration-100"
                  style={{ width: `${phase === 'audio' ? 4 : phase === 'mux' ? 100 : Math.max(4, pct)}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-xs text-[#9AACCA] font-data">
                <span>
                  {phase === 'video' && etaSec > 1
                    ? `Environ ${Math.ceil(etaSec)} s restantes`
                    : 'Cadence exacte · 0 image perdue'}
                </span>
                <span>{resolution} · 30 fps</span>
              </div>
              <button
                type="button"
                onClick={handleCancel}
                className="w-full px-4 py-2.5 border border-[#F6F4EF]/20 text-xs font-medium text-[#C4C6CE] rounded-[3px] hover:border-[#D45B2C] hover:text-[#F6F4EF] transition-colors cursor-pointer"
              >
                Annuler l’export
              </button>
            </div>
          )}

          {status === 'done' && result && (
            <div className="space-y-4 py-2">
              <div className="flex items-start gap-3 text-[#8CD3CF]">
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-[#F6F4EF]">
                    MP4 prêt et téléchargé
                  </p>
                  <p className="mt-1 font-data text-xs text-[#9AACCA] break-all">
                    {result.filename} · {(result.blob.size / (1024 * 1024)).toFixed(1)} Mo ·{' '}
                    {result.audioCodecLabel}
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => triggerDownload(result)}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 bg-[#D45B2C] text-[#F6F4EF] text-sm font-semibold rounded-[3px] hover:bg-[#A63A0B] transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  Télécharger à nouveau
                </button>
                <button
                  type="button"
                  onClick={() => setStatus('idle')}
                  className="px-4 py-3 border border-[#F6F4EF]/20 text-xs font-medium text-[#C4C6CE] rounded-[3px] hover:text-[#F6F4EF] transition-colors cursor-pointer"
                >
                  Autre export
                </button>
              </div>
            </div>
          )}

          {status === 'error' && (
            <div className="space-y-4 py-2">
              <p className="text-sm text-[#F2AC8C]">{errorMsg}</p>
              <button
                type="button"
                onClick={() => setStatus('idle')}
                className="w-full px-4 py-2.5 border border-[#F6F4EF]/20 text-xs font-medium text-[#F6F4EF] rounded-[3px] hover:border-[#D45B2C] transition-colors cursor-pointer"
              >
                Réessayer
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
