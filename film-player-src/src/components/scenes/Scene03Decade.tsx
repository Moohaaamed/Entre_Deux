import {
  REGION_TOTALS,
  TERRITORIES,
  easeInOutCubic,
  easeOutCubic,
  formatFrDec,
  formatFrInt,
  lerp,
  rangeProgress,
} from '../../data/atlasData';
import { RegionalMap } from '../RegionalMap';

interface SceneProps {
  t: number; // global timeline seconds (27..45)
}

export function Scene03Decade({ t }: SceneProps) {
  const local = Math.max(0, Math.min(18, t - 27));

  // Timeline scrub 2014 -> 2024 happens cleanly between local 2.2s and 13.0s
  const yearT = easeInOutCubic(rangeProgress(local, 2.2, 13.0));
  const currentYear = Math.round(lerp(2014, 2024, yearT));
  const totalPop = lerp(REGION_TOTALS.p14, REGION_TOTALS.p24, yearT);

  const headerIn = easeOutCubic(rangeProgress(local, 0.2, 1.5));
  const bubbleAppear = easeOutCubic(rangeProgress(local, 1.0, 2.5));
  const exitScale = lerp(1, 1.18, easeInOutCubic(rangeProgress(local, 16.0, 18.0)));
  const exitOpacity = 1 - easeInOutCubic(rangeProgress(local, 16.6, 18.0));

  // Subtle morphing ring expanding from Nouaceur at the very end to transition to Scene 04
  const morphExpand = easeInOutCubic(rangeProgress(local, 15.8, 17.9));

  // Highlight Nouaceur & Médiouna as the decade progresses
  const highlightRing = rangeProgress(local, 7.2, 9.2);

  return (
    <div
      className="relative w-full h-full bg-[#071C33] atlas-grid-dark overflow-hidden select-none"
      style={{ opacity: exitOpacity }}
    >
      {/* Subtle atmospheric glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 60% 48%, rgba(212, 91, 44, 0.14) 0%, rgba(14, 34, 57, 0.0) 52%)',
        }}
      />

      {/* Left editorial rail: year counter, regional total & key finding */}
      <div
        className="absolute inset-y-0 left-0 w-[34%] flex flex-col justify-between py-12 pl-12 pr-6 z-10"
        style={{
          opacity: headerIn,
          transform: `translate3d(${(1 - headerIn) * -18}px, 0, 0)`,
        }}
      >
        <div>
          <p className="font-data text-[0.72rem] tracking-[0.24em] text-[#F2AC8C]">
            UNE DÉCENNIE DE TRANSFORMATION
          </p>
          <div className="mt-4 flex items-baseline gap-4 font-display">
            <span className="text-[clamp(2.4rem,4.4vw,3.9rem)] font-semibold text-[#F6F4EF] leading-none">
              2014
            </span>
            <span className="text-[#D45B2C] text-[clamp(1.6rem,2.6vw,2.3rem)]">→</span>
            <span className="text-[clamp(2.4rem,4.4vw,3.9rem)] font-semibold text-[#F2AC8C] leading-none">
              {currentYear}
            </span>
          </div>

          <div className="mt-8 pt-6 border-t border-[#F6F4EF]/15">
            <p className="font-data text-[0.68rem] tracking-[0.2em] text-[#9AACCA]">
              POPULATION LÉGALE · CASABLANCA-SETTAT
            </p>
            <p className="mt-2 font-data text-[clamp(1.9rem,3.1vw,2.7rem)] font-semibold text-[#F6F4EF] tracking-tight leading-none">
              {formatFrInt(totalPop)}
            </p>
            <p className="mt-2 font-editorial text-sm text-[#C4C6CE]">
              {yearT > 0.15 ? (
                <>
                  <span className="font-data text-[#F2AC8C]">
                    +{formatFrInt(REGION_TOTALS.delta * yearT)}
                  </span>{' '}
                  habitants ·{' '}
                  <span className="font-data">+{formatFrDec(REGION_TOTALS.growthPct * yearT)} %</span>
                </>
              ) : (
                'Recensement général de la population'
              )}
            </p>
          </div>
        </div>

        {/* Highlight callout revealing Nouaceur + Médiouna */}
        <div
          className="space-y-4"
          style={{
            opacity: highlightRing,
            transform: `translate3d(0, ${(1 - highlightRing) * 14}px, 0)`,
          }}
        >
          <div className="pt-5 border-t border-[#F6F4EF]/15 space-y-2.5">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-sm text-[#F6F4EF] font-medium">Nouaceur</span>
              <span className="font-data text-sm text-[#F2AC8C] font-semibold">
                +101,5 % (+338 720)
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-sm text-[#F6F4EF] font-medium">Médiouna</span>
              <span className="font-data text-sm text-[#F2AC8C] font-semibold">
                +100,2 % (+173 107)
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-sm text-[#F6F4EF]/80">Casablanca (préf.)</span>
              <span className="font-data text-sm text-[#8CD3CF] font-semibold">
                −4,2 % (−141 782)
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-sm text-[#F6F4EF]/80">Sidi Bennour</span>
              <span className="font-data text-sm text-[#9AACCA]">−0,1 % (−518)</span>
            </div>
          </div>

          <p className="font-data text-[0.66rem] tracking-[0.12em] text-[#9AACCA]/80">
            SOURCE · HCP, RGPH 2014 & 2024
          </p>
        </div>
      </div>

      {/* Right map canvas with animated proportional population bubbles */}
      <div
        className="absolute inset-y-0 right-0 w-[68%] flex items-center justify-center p-8 pb-20 will-change-transform"
        style={{ transform: `scale(${exitScale})` }}
      >
        <RegionalMap
          className="w-full h-full max-h-[82%]"
          showGraticule
          getFill={(terr) => {
            if (terr.id === 'nouaceur' || terr.id === 'mediouna') {
              return yearT > 0.35 ? 'rgba(212, 91, 44, 0.34)' : '#152942';
            }
            if (terr.id === 'casablanca') {
              return yearT > 0.35 ? 'rgba(29, 107, 104, 0.32)' : '#152942';
            }
            return '#152942';
          }}
          getStroke={(terr) =>
            terr.id === 'nouaceur' || terr.id === 'mediouna'
              ? yearT > 0.35
                ? '#F2AC8C'
                : '#354861'
              : '#354861'
          }
          getStrokeWidth={(terr) =>
            terr.id === 'nouaceur' || terr.id === 'mediouna' ? 1.8 : 1.0
          }
          getBubble={(terr) => {
            const popNow = lerp(terr.p14, terr.p24, yearT);
            // Area proportional to actual population: sqrt scaling
            const radius = Math.sqrt(popNow / 3359818) * 58 * bubbleAppear;
            const isExploding = terr.id === 'nouaceur' || terr.id === 'mediouna';
            const isShrinking = terr.delta < 0;
            const color = isExploding
              ? '#D45B2C'
              : isShrinking
                ? '#1D6B68'
                : terr.growthPct > 20
                  ? '#B85E3B'
                  : '#2E5678';
            return {
              value: radius,
              color,
              opacity: isExploding ? 0.85 : 0.72,
              label:
                terr.id === 'casablanca' || yearT > 0.55
                  ? popNow >= 1000000
                    ? `${formatFrDec(popNow / 1000000, 2)} M`
                    : `${Math.round(popNow / 1000)} k`
                  : undefined,
            };
          }}
          showLabels={(terr) => {
            if (local < 2.0) return false;
            return ['casablanca', 'nouaceur', 'mediouna', 'eljadida', 'settat', 'sidibennour', 'berrechid'].includes(
              terr.id,
            );
          }}
          labelContent={(terr) => {
            const pctNow = terr.growthPct * yearT;
            const sign = pctNow > 0 ? '+' : '';
            const metric =
              yearT > 0.25
                ? `${sign}${formatFrDec(pctNow, 1).replace('-', '−')} %`
                : undefined;
            return { title: terr.shortName, metric };
          }}
          metricColor="#F2AC8C"
        />
      </div>

      {/* Bottom chronological scrubber bar (2014 -> 2024) */}
      <div className="absolute bottom-8 left-[34%] right-12 flex items-center gap-4">
        <span className="font-data text-xs text-[#F6F4EF]/80">2014</span>
        <div className="relative flex-1 h-px bg-[#F6F4EF]/20">
          <div
            className="absolute inset-y-0 left-0 bg-[#D45B2C]"
            style={{ width: `${yearT * 100}%`, height: '2px', top: '-0.5px' }}
          />
          <div
            className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-[#F6F4EF] border-2 border-[#D45B2C]"
            style={{ left: `${yearT * 100}%` }}
          />
        </div>
        <span className="font-data text-xs text-[#F2AC8C] font-semibold">2024</span>
      </div>

      {/* Expanding bubble transition morph into Scene 04 */}
      {morphExpand > 0.01 && (
        <div
          className="absolute inset-0 pointer-events-none flex items-center justify-center"
          style={{ opacity: morphExpand }}
        >
          <div
            className="rounded-full bg-[#0E2239] border border-[#D45B2C]/60"
            style={{
              width: `${lerp(40, 2200, morphExpand)}px`,
              height: `${lerp(40, 2200, morphExpand)}px`,
            }}
          />
        </div>
      )}

      {/* Quiet dimension index count */}
      <span className="sr-only">
        {TERRITORIES.length} territoires suivis de 2014 à 2024
      </span>
    </div>
  );
}
