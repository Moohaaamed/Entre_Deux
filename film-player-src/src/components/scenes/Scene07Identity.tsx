import { easeInOutCubic, easeOutCubic, lerp, rangeProgress } from '../../data/atlasData';
import { EntreDeuxLogo } from '../EntreDeuxLogo';
import { RegionalMap } from '../RegionalMap';

interface SceneProps {
  t: number; // global timeline seconds (112..120)
}

export function Scene07Identity({ t }: SceneProps) {
  const local = Math.max(0, Math.min(8, t - 112));

  // Faint map silhouette converges cleanly into center during first 1.6s
  const mapCollapse = easeInOutCubic(rangeProgress(local, 0, 1.8));
  const mapOpacity = (1 - mapCollapse) * 0.42;

  // Original logo reveal (0.7 -> 2.8s) and confident hold to 02:00
  const logoDraw = easeOutCubic(rangeProgress(local, 0.55, 2.5));
  const wordmarkIn = easeOutCubic(rangeProgress(local, 1.8, 3.0));
  const taglineIn = easeOutCubic(rangeProgress(local, 2.9, 4.1));
  const metaIn = easeOutCubic(rangeProgress(local, 3.7, 4.7));

  return (
    <div className="relative w-full h-full bg-[#071C33] atlas-grid-dark overflow-hidden select-none flex flex-col items-center justify-center px-12 text-center">
      {/* Subtle collapsing regional map halo */}
      {mapOpacity > 0.01 && (
        <div
          className="absolute inset-0 flex items-center justify-center pointer-events-none"
          style={{
            opacity: mapOpacity,
            transform: `scale(${lerp(1.05, 0.22, mapCollapse)})`,
          }}
        >
          <RegionalMap
            className="w-[62%] h-auto"
            outlineOnlyProgress={1}
            coastlineAccent
            getStrokeWidth={() => 1.4}
          />
        </div>
      )}

      {/* Subtle warm horizon accent */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at center, rgba(212, 91, 44, 0.14) 0%, transparent 52%)',
        }}
      />

      {/* Exact original ENTRE-DEUX logo */}
      <div
        className="relative z-10 flex flex-col items-center"
        style={{ transform: `scale(${lerp(0.95, 1, logoDraw)})` }}
      >
        <EntreDeuxLogo size={108} reveal={logoDraw} />

        <h1
          className="mt-7 font-display text-[clamp(2.8rem,5.8vw,5rem)] font-semibold tracking-[0.14em] text-[#F6F4EF] leading-none"
          style={{
            opacity: wordmarkIn,
            transform: `translate3d(0, ${(1 - wordmarkIn) * 14}px, 0)`,
          }}
        >
          ENTRE-DEUX
        </h1>

        <p
          className="mt-3 font-data text-[clamp(0.74rem,1.05vw,0.88rem)] tracking-[0.32em] text-[#F2AC8C]"
          style={{ opacity: wordmarkIn }}
        >
          ATLAS TERRITORIAL · CASABLANCA-SETTAT
        </p>

        <div
          className="my-6 h-px bg-[#F6F4EF]/25"
          style={{ width: `${taglineIn * 96}px` }}
        />

        <p
          className="font-display italic text-[clamp(1.25rem,2.3vw,1.95rem)] text-[#F6F4EF]/92 max-w-2xl"
          style={{
            opacity: taglineIn,
            transform: `translate3d(0, ${(1 - taglineIn) * 10}px, 0)`,
          }}
        >
          « Une région. Des réalités qui ne se ressemblent pas. »
        </p>

        <p
          className="mt-8 font-data text-[0.7rem] tracking-[0.2em] text-[#9AACCA]/75"
          style={{ opacity: metaIn }}
        >
          DONNÉES HCP & MSPS · 2014–2024 · moohaaamed.github.io/Entre_Deux
        </p>
      </div>
    </div>
  );
}
