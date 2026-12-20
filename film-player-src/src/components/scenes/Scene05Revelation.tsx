import {
  REGION_TOTALS,
  TERRITORIES,
  easeInOutCubic,
  easeOutCubic,
  formatFrDec,
  lerp,
  rangeProgress,
} from '../../data/atlasData';
import { RegionalMap } from '../RegionalMap';

interface SceneProps {
  t: number; // global timeline seconds (70..95)
}

type RevealPhase = 0 | 1 | 2;

export function Scene05Revelation({ t }: SceneProps) {
  const local = Math.max(0, Math.min(25, t - 70));

  // Intro headline beat (0 -> 2.8s), then stays as subtle top kicker
  const introIn = easeOutCubic(rangeProgress(local, 0, 1.0));
  const titleLift = easeInOutCubic(rangeProgress(local, 2.2, 3.2));

  // Three distinct analytical revelation phases contrasting:
  //   Casablanca (cœur métropolitain) · Nouaceur (couronne périurbaine) · Sidi Bennour (plaine rurale)
  // Phase 0 (2.8 -> 9.8s): Croissance démographique (RGPH 2014–2024)
  // Phase 1 (9.8 -> 17.2s): Densité médicale & offre de soins (MSPS 2024)
  // Phase 2 (17.2 -> 25s): Pauvreté multidimensionnelle & analphabétisme (RGPH 2024 / ODD 2025)
  const phase: RevealPhase = local < 9.8 ? 0 : local < 17.2 ? 1 : 2;
  const phaseStart = phase === 0 ? 2.8 : phase === 1 ? 9.8 : 17.2;
  const phaseDur = phase === 0 ? 7.0 : phase === 1 ? 7.4 : 7.8;
  const pLocal = Math.max(0, local - phaseStart);
  const pIn = easeOutCubic(rangeProgress(pLocal, 0, 0.7));
  const pFade =
    phase === 2
      ? 1 - easeInOutCubic(rangeProgress(local, 23.6, 25.0))
      : 1 - easeInOutCubic(rangeProgress(pLocal, phaseDur - 0.5, phaseDur));

  const mergeOut = easeInOutCubic(rangeProgress(local, 23.2, 25.0));

  const casa = TERRITORIES.find((x) => x.id === 'casablanca')!;
  const nouaceur = TERRITORIES.find((x) => x.id === 'nouaceur')!;
  const sidi = TERRITORIES.find((x) => x.id === 'sidibennour')!;

  const mapFill = (terrId: string): string => {
    if (mergeOut > 0.35) {
      // Smoothly unify back toward one shared Atlantic tone
      return '#1D4963';
    }
    const terr = TERRITORIES.find((x) => x.id === terrId);
    if (!terr) return '#152942';

    if (phase === 0) {
      // Croissance démographique 2014–2024
      if (terr.growthPct > 80) return '#D45B2C';
      if (terr.growthPct > 25) return '#B86A42';
      if (terr.growthPct > 10) return '#39607A';
      if (terr.growthPct >= 0) return '#27445C';
      return '#1D6B68'; // Casablanca -4.2% & Sidi Bennour -0.1%
    }
    if (phase === 1) {
      // Densité médicale / 10 000 hab. (MSPS 2024)
      if (terr.med10k24 >= 15) return '#8CD3CF';
      if (terr.med10k24 >= 7) return '#1D6B68';
      if (terr.med10k24 >= 5) return '#2B4C66';
      if (terr.med10k24 >= 3.5) return '#B85E3B';
      return '#D45B2C'; // Sidi Bennour 2.72 & Médiouna 3.24
    }
    // Phase 2: Pauvreté multidimensionnelle / analphabétisme communes réf. 2024
    if (terr.id === 'casablanca') return '#1D6B68';
    if (terr.id === 'sidibennour') return '#D45B2C';
    if (terr.id === 'nouaceur') return '#3E6B8E';
    if (terr.illitCommuneRef24 >= 16) return '#B85E3B';
    return '#213B56';
  };

  const phaseMeta =
    phase === 0
      ? {
          kicker: 'INDICATEUR 01 · CROISSANCE DÉMOGRAPHIQUE (2014–2024)',
          avgLabel: 'Moyenne régionale',
          avgValue: '+12,1 %',
          source: 'HCP · RGPH 2014 & 2024 (provinces & préfectures)',
          rows: [
            {
              name: 'Casablanca',
              role: 'Cœur métropolitain',
              value: '−4,2 %',
              detail: '−141 782 hab.',
              barPct: 4.2,
              max: 110,
              color: '#8CD3CF',
            },
            {
              name: 'Nouaceur',
              role: 'Couronne périurbaine',
              value: '+101,5 %',
              detail: '+338 720 hab. (×2,02)',
              barPct: 101.5,
              max: 110,
              color: '#D45B2C',
            },
            {
              name: 'Sidi Bennour',
              role: 'Plaine rurale',
              value: '−0,1 %',
              detail: '−518 hab.',
              barPct: 1.5,
              max: 110,
              color: '#9AACCA',
            },
          ],
        }
      : phase === 1
        ? {
            kicker: 'INDICATEUR 02 · MÉDECINS POUR 10 000 HABITANTS (2024)',
            avgLabel: 'Moyenne nationale (Maroc)',
            avgValue: '8,64 / 10k',
            source: 'MSPS · Carte sanitaire 2024 (Anfa 116,8 vs Ben M’sick 6,2 à Casablanca)',
            rows: [
              {
                name: 'Casablanca',
                role: '111 cliniques privées',
                value: `${formatFrDec(casa.med10k24, 2)}`,
                detail: '64 % du secteur privé',
                barPct: casa.med10k24,
                max: 25,
                color: '#8CD3CF',
              },
              {
                name: 'Nouaceur',
                role: '0,89 lit public / 10k',
                value: `${formatFrDec(nouaceur.med10k24, 2)}`,
                detail: '32 015 hab. / ESSP',
                barPct: nouaceur.med10k24,
                max: 25,
                color: '#F2AC8C',
              },
              {
                name: 'Sidi Bennour',
                role: '2 cliniques privées',
                value: `${formatFrDec(sidi.med10k24, 2)}`,
                detail: '8,3× moins qu’à Casablanca',
                barPct: sidi.med10k24,
                max: 25,
                color: '#D45B2C',
              },
            ],
          }
        : {
            kicker: 'INDICATEUR 03 · ANALPHABÉTISME (COMMUNES DE RÉF., 2024)',
            avgLabel: 'Analphabétisme régional (10 ans +)',
            avgValue: `${formatFrDec(100 - REGION_TOTALS.literacyRegion24)} %`,
            source: 'HCP · RGPH 2024 (communes de réf., 10 ans et +) & ODD 2025',
            rows: [
              {
                name: 'Casablanca',
                role: 'Commune de réf. · Pauvr. multidim. 2024 : 2,0 %',
                value: '12,3 %',
                detail: 'IDH provincial 2014 : 0,838',
                barPct: 12.3,
                max: 25,
                color: '#8CD3CF',
              },
              {
                name: 'Nouaceur',
                role: 'Commune de réf. · Pauvr. multidim. : n.d.',
                value: '13,2 %',
                detail: 'Scolarisation 6–11 ans : 96,8 %',
                barPct: 13.2,
                max: 25,
                color: '#F2AC8C',
              },
              {
                name: 'Sidi Bennour',
                role: 'Commune de réf. · Pauvr. multidim. 2024 : 11,7 %',
                value: '21,6 %',
                detail: 'IDH provincial 2014 : 0,680 (El Jadida réf. : 10,6 %)',
                barPct: 21.6,
                max: 25,
                color: '#D45B2C',
              },
            ],
          };

  return (
    <div className="relative w-full h-full bg-[#071C33] atlas-grid-dark overflow-hidden select-none">
      {/* Subtle warm radial focus behind map */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 46% 54%, rgba(212, 91, 44, 0.12) 0%, transparent 56%)',
        }}
      />

      {/* Main statement: animates from center to top */}
      <div
        className="absolute inset-x-0 z-20 text-center px-10 pointer-events-none will-change-transform"
        style={{
          top: `${lerp(42, 7.5, titleLift)}%`,
          transform: `translate3d(0, ${(1 - introIn) * 18}px, 0) scale(${lerp(1, 0.68, titleLift)})`,
          opacity: introIn * (1 - mergeOut * 0.7),
        }}
      >
        <p className="font-data text-[0.76rem] tracking-[0.26em] text-[#F2AC8C] mb-2">
          LA RÉVÉLATION
        </p>
        <h2 className="font-display text-[clamp(2.3rem,4.7vw,4.2rem)] font-semibold leading-[1.05] text-[#F6F4EF]">
          La moyenne ne raconte pas toute l’histoire.
        </h2>
      </div>

      {/* Main split composition: Choropleth map + 3-territory comparison */}
      <div
        className="absolute inset-0 pt-32 pb-12 px-12 grid grid-cols-12 gap-8 items-center"
        style={{ opacity: rangeProgress(local, 2.6, 3.4) * (1 - mergeOut * 0.55) }}
      >
        {/* Left / Center choropleth map */}
        <div className="col-span-6 h-full flex items-center justify-center">
          <RegionalMap
            className="w-full h-full max-h-[86%]"
            showGraticule
            focusIds={mergeOut > 0.3 ? [] : ['casablanca', 'nouaceur', 'sidibennour']}
            getFill={(terr) => mapFill(terr.id)}
            getOpacity={(terr) =>
              mergeOut > 0.3
                ? 0.78
                : ['casablanca', 'nouaceur', 'sidibennour'].includes(terr.id)
                  ? 0.96
                  : 0.42
            }
            getStroke={(terr) =>
              ['casablanca', 'nouaceur', 'sidibennour'].includes(terr.id)
                ? '#F6F4EF'
                : '#354861'
            }
            getStrokeWidth={(terr) =>
              ['casablanca', 'nouaceur', 'sidibennour'].includes(terr.id) ? 2.1 : 1.0
            }
            showLabels={(terr) =>
              mergeOut < 0.45 && ['casablanca', 'nouaceur', 'sidibennour'].includes(terr.id)
            }
            labelContent={(terr) => {
              if (phase === 0) {
                const sign = terr.growthPct > 0 ? '+' : '';
                return {
                  title: terr.shortName,
                  metric: `${sign}${formatFrDec(terr.growthPct, 1).replace('-', '−')} %`,
                };
              }
              if (phase === 1) {
                return {
                  title: terr.shortName,
                  metric: `${formatFrDec(terr.med10k24, 2)} / 10k`,
                };
              }
              return {
                title: terr.shortName,
                metric: `${formatFrDec(terr.illitCommuneRef24, 1)} % analph.*`,
              };
            }}
            metricColor="#F6F4EF"
          />
        </div>

        {/* Right comparison bars */}
        <div
          className="col-span-6 pl-4 flex flex-col justify-center"
          style={{
            opacity: pIn * pFade,
            transform: `translate3d(0, ${(1 - pIn) * 16}px, 0)`,
          }}
        >
          <p className="font-data text-[0.72rem] tracking-[0.2em] text-[#F2AC8C]">
            {phaseMeta.kicker}
          </p>

          {/* Reference average strip */}
          <div className="mt-4 flex items-baseline justify-between border-y border-[#F6F4EF]/15 py-3">
            <span className="text-sm text-[#C4C6CE]">{phaseMeta.avgLabel}</span>
            <span className="font-data text-lg font-semibold text-[#F6F4EF]">
              {phaseMeta.avgValue}
            </span>
          </div>

          {/* Three contrasted territories */}
          <div className="mt-6 space-y-6">
            {phaseMeta.rows.map((row) => (
              <div key={`${phase}-${row.name}`}>
                <div className="flex items-baseline justify-between gap-4">
                  <div>
                    <span className="font-display text-[1.45rem] font-semibold text-[#F6F4EF]">
                      {row.name}
                    </span>
                    <span className="ml-3 text-xs text-[#9AACCA]">{row.role}</span>
                  </div>
                  <span
                    className="font-data text-[1.35rem] font-semibold"
                    style={{ color: row.color }}
                  >
                    {row.value}
                  </span>
                </div>

                <div className="mt-2 h-2.5 bg-[#F6F4EF]/10 overflow-hidden">
                  <div
                    className="h-full origin-left will-change-transform"
                    style={{
                      width: `${Math.min(100, (row.barPct / row.max) * 100)}%`,
                      backgroundColor: row.color,
                      transform: `scaleX(${easeOutCubic(rangeProgress(pLocal, 0.25, 1.55))})`,
                    }}
                  />
                </div>
                <p className="mt-1.5 font-data text-[0.7rem] text-[#9AACCA]">{row.detail}</p>
              </div>
            ))}
          </div>

          {/* Phase progress indicator & source */}
          <div className="mt-8 flex items-center justify-between gap-4">
            <p className="font-data text-[0.65rem] tracking-[0.08em] text-[#9AACCA]/85">
              SOURCE · {phaseMeta.source}
            </p>
            <div className="flex items-center gap-2 shrink-0">
              {[0, 1, 2].map((idx) => (
                <div
                  key={idx}
                  className="h-[3px] transition-all duration-300"
                  style={{
                    width: idx === phase ? '24px' : '10px',
                    backgroundColor: idx === phase ? '#D45B2C' : 'rgba(246,244,239,0.22)',
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
