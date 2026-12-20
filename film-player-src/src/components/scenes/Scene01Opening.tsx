import { MEDIA, easeInOutCubic, easeOutCubic, lerp, rangeProgress } from '../../data/atlasData';
import { DocumentaryMedia } from '../DocumentaryMedia';
import { EntreDeuxLogo } from '../EntreDeuxLogo';
import { RegionalMap } from '../RegionalMap';

interface SceneProps {
  t: number; // global timeline seconds (0..12)
}

export function Scene01Opening({ t }: SceneProps) {
  const local = Math.max(0, Math.min(12, t));

  // Logo reveal (0.4 -> 2.8s), fade out (3.2 -> 4.3s)
  const logoDraw = easeOutCubic(rangeProgress(local, 0.35, 2.15));
  const logoOpacity =
    rangeProgress(local, 0.25, 1.0) * (1 - easeInOutCubic(rangeProgress(local, 3.1, 4.25)));

  // Aerial Casablanca footage slow fade-in (3.0 -> 5.0s) with gentle Ken Burns drift
  const footageOpacity = easeInOutCubic(rangeProgress(local, 3.0, 5.2));
  const aerialScale = lerp(1.09, 1.02, rangeProgress(local, 3.0, 12.0));
  const aerialX = lerp(-1.2, 0.8, rangeProgress(local, 3.0, 12.0));

  // Progressive title typography
  const eyebrowProgress = easeOutCubic(rangeProgress(local, 4.8, 5.9));
  const headlineProgress = easeOutCubic(rangeProgress(local, 6.2, 7.6));
  const textFadeOut = 1 - easeInOutCubic(rangeProgress(local, 10.6, 11.75));

  // Subtle geographical outline emerging over the aerial view (8.0 -> 11.8s)
  const outlineDraw = easeInOutCubic(rangeProgress(local, 7.9, 11.5));
  const outlineOpacity = rangeProgress(local, 7.8, 9.0) * 0.65;

  return (
    <div className="relative w-full h-full bg-[#071C33] overflow-hidden select-none">
      {/* Cinematic aerial Casablanca footage */}
      <div
        className="absolute inset-0 will-change-transform"
        style={{
          opacity: footageOpacity,
          transform: `scale(${aerialScale}) translate3d(${aerialX}%, 0, 0)`,
        }}
      >
        <DocumentaryMedia
          src={MEDIA.casaAerial}
          alt="Vue aérienne de Casablanca et de la côte atlantique à l'aube"
          objectPosition="50% 52%"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#071C33]/90 via-[#071C33]/40 to-[#071C33]/55" />
      </div>

      {/* Subtle emerging regional coastline & boundary outline */}
      <div
        className="absolute inset-0 flex items-center justify-center pointer-events-none"
        style={{
          opacity: outlineOpacity,
          transform: `scale(${lerp(0.96, 1.03, outlineDraw)})`,
        }}
      >
        <RegionalMap
          className="w-[62%] h-auto max-h-[82%]"
          outlineOnlyProgress={outlineDraw}
          coastlineAccent
          getStrokeWidth={() => 1.5}
        />
      </div>

      {/* Subtle vignette */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at center, transparent 42%, rgba(7, 28, 51, 0.72) 100%)',
        }}
      />

      {/* Opening original logo mark */}
      <div
        className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none"
        style={{
          opacity: logoOpacity,
          transform: `scale(${lerp(0.94, 1.0, logoDraw)})`,
        }}
      >
        <EntreDeuxLogo size={92} reveal={logoDraw} />
        <p
          className="mt-5 font-display text-[2.1rem] tracking-[0.22em] text-[#F6F4EF] font-semibold"
          style={{ opacity: rangeProgress(local, 1.2, 2.2) }}
        >
          ENTRE-DEUX
        </p>
      </div>

      {/* Title card: CASABLANCA-SETTAT, MAROC / Une région. */}
      <div
        className="absolute inset-0 flex flex-col items-center justify-center px-12 text-center pointer-events-none"
        style={{ opacity: textFadeOut }}
      >
        <p
          className="font-data text-[clamp(0.75rem,1.15vw,0.95rem)] tracking-[0.34em] text-[#F2AC8C] font-medium"
          style={{
            opacity: eyebrowProgress,
            transform: `translate3d(0, ${(1 - eyebrowProgress) * 14}px, 0)`,
          }}
        >
          CASABLANCA-SETTAT, MAROC
        </p>
        <div
          className="my-5 h-px bg-[#F6F4EF]/35"
          style={{
            width: `${eyebrowProgress * 64}px`,
            opacity: eyebrowProgress,
          }}
        />
        <h1
          className="font-display text-[clamp(3rem,7.2vw,6.2rem)] leading-[0.98] font-semibold tracking-[-0.02em] text-[#F6F4EF]"
          style={{
            opacity: headlineProgress,
            transform: `translate3d(0, ${(1 - headlineProgress) * 20}px, 0)`,
          }}
        >
          Une région.
        </h1>
      </div>

      {/* Subtle corner coordinates matching ENTRE-DEUX website */}
      <div
        className="absolute bottom-7 left-10 font-data text-[0.7rem] tracking-[0.18em] text-[#F6F4EF]/65 pointer-events-none"
        style={{ opacity: eyebrowProgress * textFadeOut }}
      >
        33.57°N · 7.59°W
      </div>
      <div
        className="absolute bottom-7 right-10 font-data text-[0.7rem] tracking-[0.18em] text-[#F6F4EF]/65 pointer-events-none"
        style={{ opacity: eyebrowProgress * textFadeOut }}
      >
        ATLAS TERRITORIAL · 2014–2024
      </div>
    </div>
  );
}
