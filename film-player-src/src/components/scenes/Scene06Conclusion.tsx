import { MEDIA, easeInOutCubic, easeOutCubic, lerp, rangeProgress } from '../../data/atlasData';
import { DocumentaryMedia } from '../DocumentaryMedia';

interface SceneProps {
  t: number; // global timeline seconds (95..112)
}

export function Scene06Conclusion({ t }: SceneProps) {
  const local = Math.max(0, Math.min(17, t - 95));

  // First half: split urban/rural slowly dissolves into unified coastal horizon
  const splitFadeOut = 1 - easeInOutCubic(rangeProgress(local, 3.8, 7.6));
  const roadFadeIn = easeInOutCubic(rangeProgress(local, 3.2, 7.0));
  const roadScale = lerp(1.1, 1.01, rangeProgress(local, 0, 17));
  const endDarken = easeInOutCubic(rangeProgress(local, 14.8, 17.0));

  // Two-beat concluding reflection with deliberate pause
  const line1In = easeOutCubic(rangeProgress(local, 1.4, 3.0));
  const line1Out = 1 - easeInOutCubic(rangeProgress(local, 7.4, 8.8));
  const line2In = easeOutCubic(rangeProgress(local, 8.2, 9.8));
  const line2Out = 1 - easeInOutCubic(rangeProgress(local, 14.8, 16.4));

  return (
    <div className="relative w-full h-full bg-[#071C33] overflow-hidden select-none">
      {/* Unified Atlantic coastal horizon connecting city and plains */}
      <div
        className="absolute inset-0 will-change-transform"
        style={{
          opacity: roadFadeIn,
          transform: `scale(${roadScale})`,
        }}
      >
        <DocumentaryMedia
          src={MEDIA.coastRoad}
          alt="Route côtière reliant la métropole de Casablanca aux plaines atlantiques au crépuscule"
          objectPosition="50% 60%"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#071C33]/88 via-[#071C33]/42 to-[#071C33]/55" />
      </div>

      {/* Echo of the split screen from Scene 02 gently merging into unity */}
      {splitFadeOut > 0.01 && (
        <div className="absolute inset-0 flex" style={{ opacity: splitFadeOut }}>
          <div
            className="w-1/2 h-full overflow-hidden will-change-transform"
            style={{
              transform: `scale(${lerp(1.04, 1.0, 1 - splitFadeOut)})`,
            }}
          >
            <DocumentaryMedia src={MEDIA.casaUrban} alt="Casablanca urbain" />
            <div className="absolute inset-0 bg-[#071C33]/45" />
          </div>
          <div
            className="w-1/2 h-full overflow-hidden will-change-transform"
            style={{
              transform: `scale(${lerp(1.06, 1.0, 1 - splitFadeOut)})`,
            }}
          >
            <DocumentaryMedia src={MEDIA.sidiBennourRural} alt="Sidi Bennour rural" />
            <div className="absolute inset-0 bg-[#071C33]/45" />
          </div>
        </div>
      )}

      {/* Soft cinematic vignette */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at center, transparent 35%, rgba(7, 28, 51, 0.72) 100%)',
        }}
      />

      {/* Concluding message — Beat 1 */}
      <div
        className="absolute inset-0 flex items-center justify-center px-16 text-center pointer-events-none"
        style={{
          opacity: line1In * line1Out,
          transform: `translate3d(0, ${(1 - line1In) * 16}px, 0)`,
        }}
      >
        <p className="max-w-4xl font-display text-[clamp(2rem,4.1vw,3.6rem)] font-medium leading-[1.2] text-[#F6F4EF]">
          Comprendre un territoire, ce n’est pas seulement mesurer sa croissance.
        </p>
      </div>

      {/* Concluding message — Beat 2 */}
      <div
        className="absolute inset-0 flex flex-col items-center justify-center px-16 text-center pointer-events-none"
        style={{
          opacity: line2In * line2Out,
          transform: `translate3d(0, ${(1 - line2In) * 16}px, 0)`,
        }}
      >
        <div
          className="mb-6 h-px bg-[#D45B2C]"
          style={{ width: `${line2In * 72}px` }}
        />
        <p className="max-w-4xl font-display italic text-[clamp(2.2rem,4.4vw,3.9rem)] font-medium leading-[1.18] text-[#F6F4EF]">
          C’est comprendre comment cette croissance se répartit.
        </p>
      </div>

      {/* Smooth fade to Atlantic Navy for Identity Reveal */}
      <div
        className="absolute inset-0 bg-[#071C33] pointer-events-none"
        style={{ opacity: endDarken }}
      />
    </div>
  );
}
