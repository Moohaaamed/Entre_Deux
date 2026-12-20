import { MEDIA, easeInOutCubic, easeOutCubic, lerp, rangeProgress } from '../../data/atlasData';
import { DocumentaryMedia } from '../DocumentaryMedia';
import { RegionalMap } from '../RegionalMap';

interface SceneProps {
  t: number; // global timeline seconds (12..27)
}

export function Scene02Contradiction({ t }: SceneProps) {
  const local = Math.max(0, Math.min(15, t - 12));

  // Split panels enter smoothly (0 -> 1.8s), then converge toward map (12 -> 15s)
  const enter = easeOutCubic(rangeProgress(local, 0, 1.8));
  const merge = easeInOutCubic(rangeProgress(local, 11.4, 14.8));

  // Opposing subtle camera drifts
  const urbanScale = lerp(1.12, 1.04, rangeProgress(local, 0, 15));
  const urbanX = lerp(-2.2, 1.6, rangeProgress(local, 0, 15));
  const ruralScale = lerp(1.06, 1.14, rangeProgress(local, 0, 15));
  const ruralX = lerp(2.0, -1.8, rangeProgress(local, 0, 15));

  // Regional map emerges as the bridge (4.2 -> 10.5s), then expands to fill frame (11.4 -> 14.8s)
  const mapIn = easeOutCubic(rangeProgress(local, 4.0, 6.2));
  const mapScale = lerp(0.56, 1.02, merge);
  const mapCenterY = lerp(4, 0, merge);

  // Headline appears cleanly (6.5 -> 11.8s)
  const phraseIn = easeOutCubic(rangeProgress(local, 6.4, 8.0));
  const phraseOut = 1 - easeInOutCubic(rangeProgress(local, 12.2, 13.8));

  // Reveal all 9 territorial divisions one by one
  const divisionsProgress = rangeProgress(local, 4.6, 10.2);
  const visibleCount = Math.floor(divisionsProgress * 9.99);

  return (
    <div className="relative w-full h-full bg-[#071C33] overflow-hidden select-none">
      {/* LEFT — Dense urban Casablanca */}
      <div
        className="absolute inset-y-0 left-0 w-1/2 overflow-hidden will-change-transform"
        style={{
          opacity: (1 - merge * 0.88) * Math.min(1, enter * 1.2),
          transform: `translate3d(${lerp(-18, 0, enter) + merge * 12}%, 0, 0)`,
        }}
      >
        <div
          className="w-full h-full will-change-transform"
          style={{
            transform: `scale(${urbanScale}) translate3d(${urbanX}%, 0, 0)`,
          }}
        >
          <DocumentaryMedia
            src={MEDIA.casaUrban}
            alt="Centre urbain dense de Casablanca avec boulevard et tramway"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-[#071C33]/55 via-[#071C33]/25 to-[#071C33]/75" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#071C33]/85 via-transparent to-[#071C33]/30" />

        <div
          className="absolute bottom-10 left-10 max-w-xs"
          style={{ opacity: enter * (1 - merge) }}
        >
          <p className="font-data text-[0.72rem] tracking-[0.2em] text-[#F2AC8C]">
            CASABLANCA · 100 % URBAIN
          </p>
          <p className="mt-1.5 font-display text-[clamp(1.35rem,2.1vw,1.85rem)] leading-tight text-[#F6F4EF]">
            Cœur métropolitain
          </p>
        </div>
      </div>

      {/* RIGHT — Rural Doukkala / Sidi Bennour */}
      <div
        className="absolute inset-y-0 right-0 w-1/2 overflow-hidden will-change-transform"
        style={{
          opacity: (1 - merge * 0.88) * Math.min(1, enter * 1.2),
          transform: `translate3d(${lerp(18, 0, enter) - merge * 12}%, 0, 0)`,
        }}
      >
        <div
          className="w-full h-full will-change-transform"
          style={{
            transform: `scale(${ruralScale}) translate3d(${ruralX}%, 0, 0)`,
          }}
        >
          <DocumentaryMedia
            src={MEDIA.sidiBennourRural}
            alt="Paysages agricoles ruraux de Sidi Bennour dans les plaines des Doukkala"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-l from-[#071C33]/55 via-[#071C33]/25 to-[#071C33]/75" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#071C33]/85 via-transparent to-[#071C33]/30" />

        <div
          className="absolute bottom-10 right-10 text-right max-w-xs"
          style={{ opacity: enter * (1 - merge) }}
        >
          <p className="font-data text-[0.72rem] tracking-[0.2em] text-[#8CD3CF]">
            SIDI BENNOUR · 80 % RURAL
          </p>
          <p className="mt-1.5 font-display text-[clamp(1.35rem,2.1vw,1.85rem)] leading-tight text-[#F6F4EF]">
            Plaines agricoles
          </p>
        </div>
      </div>

      {/* Crisp center divider line fading as map takes over */}
      <div
        className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-px bg-[#F6F4EF]/45 pointer-events-none"
        style={{ opacity: enter * (1 - merge) * (1 - mapIn * 0.65) }}
      />

      {/* Regional map bridge — progressively reveals all 9 territories */}
      <div
        className="absolute inset-0 flex items-center justify-center pointer-events-none"
        style={{
          opacity: mapIn,
          transform: `translate3d(0, ${mapCenterY}%, 0) scale(${mapScale})`,
        }}
      >
        <div
          className="relative w-[86%] max-w-[900px] aspect-[1000/680]"
          style={{
            background:
              merge > 0.1
                ? 'transparent'
                : 'radial-gradient(ellipse at center, rgba(7,28,51,0.78) 0%, rgba(7,28,51,0.35) 55%, transparent 78%)',
          }}
        >
          <RegionalMap
            className="w-full h-full drop-shadow-[0_24px_60px_rgba(0,0,0,0.55)]"
            showGraticule={merge > 0.25}
            getFill={(terr, idx) => {
              if (idx >= visibleCount) return 'rgba(14, 34, 57, 0.35)';
              if (terr.profile === 'metropole') return '#D45B2C';
              if (terr.profile === 'couronne') return '#B85E3B';
              if (terr.profile === 'intermediaire') return '#2A5568';
              return '#1D6B68';
            }}
            getOpacity={(_terr, idx) => (idx < visibleCount ? 0.9 : 0.22)}
            getStroke={(_terr, idx) => (idx < visibleCount ? '#F6F4EF' : '#354861')}
            getStrokeWidth={(_terr, idx) => (idx < visibleCount ? 1.5 : 0.9)}
            showLabels={(_terr, idx) => idx < visibleCount && local > 5.0 && merge < 0.72}
          />
        </div>
      </div>

      {/* Central contradiction statement */}
      <div
        className="absolute top-12 inset-x-0 flex flex-col items-center text-center px-10 pointer-events-none"
        style={{
          opacity: phraseIn * phraseOut,
          transform: `translate3d(0, ${(1 - phraseIn) * -14}px, 0)`,
        }}
      >
        <h2
          className="font-display text-[clamp(2.2rem,4.6vw,4.1rem)] font-semibold leading-[1.06] text-[#F6F4EF] tracking-[-0.015em]"
          style={{ textShadow: '0 6px 28px rgba(7,28,51,0.85)' }}
        >
          Mais pas une seule réalité.
        </h2>
        <p className="mt-2 font-data text-[0.76rem] tracking-[0.22em] text-[#F6F4EF]/80">
          2 PRÉFECTURES · 7 PROVINCES · 7 688 967 HABITANTS (RGPH 2024)
        </p>
      </div>
    </div>
  );
}
