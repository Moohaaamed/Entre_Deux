import {
  MEDIA,
  REGION_TOTALS,
  easeInOutCubic,
  easeOutCubic,
  formatFrDec,
  lerp,
  rangeProgress,
} from '../../data/atlasData';
import { DocumentaryMedia } from '../DocumentaryMedia';
import { RegionalMap } from '../RegionalMap';

interface SceneProps {
  t: number; // global timeline seconds (45..70)
}

interface DimensionSpec {
  id: string;
  index: string;
  name: string;
  stat: string;
  unit: string;
  subline: string;
  source: string;
  accent: string;
}

const DIMENSIONS: DimensionSpec[] = [
  {
    id: 'demographie',
    index: '01',
    name: 'Démographie',
    stat: '+827 228',
    unit: 'habitants en 10 ans',
    subline: '61,9 % du gain net régional se concentre à Nouaceur et Médiouna.',
    source: 'HCP · RGPH 2014–2024',
    accent: '#D45B2C',
  },
  {
    id: 'urbanisation',
    index: '02',
    name: 'Urbanisation',
    stat: '73,3 %',
    unit: 'de population urbaine',
    subline: 'Contre 73,6 % en 2014 : l’étalement déborde des périmètres urbains.',
    source: 'HCP · RGPH 2024 (Maroc : 62,8 %)',
    accent: '#F2AC8C',
  },
  {
    id: 'menages',
    index: '03',
    name: 'Ménages',
    stat: '3,80',
    unit: 'personnes / ménage',
    subline: 'En 10 ans, le nombre de ménages (+29,6 %) croît 2,4× plus vite que la population.',
    source: 'HCP · RGPH 2014–2024 (4,40 → 3,80)',
    accent: '#8CD3CF',
  },
  {
    id: 'education',
    index: '04',
    name: 'Éducation',
    stat: '22,5 pts',
    unit: 'd’écart urbain / rural',
    subline: 'Taux d’alphabétisation (10 ans et +) : 86,2 % en ville contre 63,7 % en rural.',
    source: 'HCP · Rapport régional ODD 2025',
    accent: '#F2AC8C',
  },
  {
    id: 'sante',
    index: '05',
    name: 'Santé',
    stat: '20 614',
    unit: 'habitants par ESSP',
    subline: 'Face à une moyenne nationale de 12 016 habitants par centre de santé primaire.',
    source: 'MSPS · Carte sanitaire 2024',
    accent: '#D45B2C',
  },
  {
    id: 'emploi',
    index: '06',
    name: 'Emploi',
    stat: '42,9 %',
    unit: 'de chômage (15–24 ans)',
    subline: 'Activité féminine limitée à 23,3 % (contre 69,4 % pour les hommes).',
    source: 'HCP · Enquête emploi 2024 (distincte du RGPH)',
    accent: '#8CD3CF',
  },
  {
    id: 'conditions',
    index: '07',
    name: 'Conditions de vie',
    stat: '7,6 %',
    unit: 'd’habitat insalubre urbain',
    subline: 'Plus du double de la moyenne nationale (3,3 %). Indice de Gini : 42,4 (2022).',
    source: 'HCP · RGPH 2024 & ODD 2025',
    accent: '#D45B2C',
  },
];

function DimensionIcon({ id, color }: { id: string; color: string }) {
  switch (id) {
    case 'demographie':
      return (
        <svg width="44" height="28" viewBox="0 0 36 24" aria-hidden="true">
          <circle cx="12" cy="12" r="8" fill="none" stroke="#F6F4EF" strokeWidth="1.4" />
          <circle cx="24" cy="12" r="5" fill="none" stroke={color} strokeWidth="1.4" />
        </svg>
      );
    case 'urbanisation':
      return (
        <svg width="44" height="28" viewBox="0 0 36 24" aria-hidden="true">
          <rect x="4" y="9" width="8" height="11" fill="none" stroke="#F6F4EF" strokeWidth="1.4" />
          <rect x="14" y="4" width="8" height="16" fill="none" stroke={color} strokeWidth="1.4" />
          <rect x="24" y="13" width="8" height="7" fill="none" stroke="#F6F4EF" strokeWidth="1.4" />
        </svg>
      );
    case 'menages':
      return (
        <svg width="44" height="28" viewBox="0 0 36 24" aria-hidden="true">
          <polygon points="6,20 18,4 30,20" fill="none" stroke="#F6F4EF" strokeWidth="1.4" />
          <line x1="12" y1="14" x2="24" y2="14" stroke={color} strokeWidth="1.4" />
        </svg>
      );
    case 'education':
      return (
        <svg width="44" height="28" viewBox="0 0 36 24" aria-hidden="true">
          <line x1="4" y1="18" x2="32" y2="6" stroke={color} strokeWidth="1.6" />
          <circle cx="10" cy="15.5" r="2.5" fill="#F6F4EF" />
          <circle cx="26" cy="8.5" r="2.5" fill={color} />
        </svg>
      );
    case 'sante':
      return (
        <svg width="44" height="28" viewBox="0 0 36 24" aria-hidden="true">
          <line x1="18" y1="4" x2="18" y2="20" stroke="#F6F4EF" strokeWidth="1.6" />
          <line x1="10" y1="12" x2="26" y2="12" stroke={color} strokeWidth="1.6" />
        </svg>
      );
    case 'emploi':
      return (
        <svg width="44" height="28" viewBox="0 0 36 24" aria-hidden="true">
          <path d="M 4,18 L 12,10 L 20,14 L 32,6" fill="none" stroke={color} strokeWidth="1.6" />
        </svg>
      );
    default:
      return (
        <svg width="44" height="28" viewBox="0 0 36 24" aria-hidden="true">
          <rect x="6" y="6" width="24" height="12" fill="none" stroke="#F6F4EF" strokeWidth="1.4" />
          <line x1="6" y1="12" x2="30" y2="12" stroke={color} strokeWidth="1.4" />
        </svg>
      );
  }
}

export function Scene04Dimensions({ t }: SceneProps) {
  const local = Math.max(0, Math.min(25, t - 45));

  // Intro title beat: 0 -> 2.8s
  const introIn = easeOutCubic(rangeProgress(local, 0, 0.9));
  const introOut = 1 - easeInOutCubic(rangeProgress(local, 2.3, 3.0));

  // 7 connected dimensions from 2.8s to 24.5s (3.1s each)
  const seqStart = 2.8;
  const seqLen = 3.1;
  const activeIdx = Math.max(
    0,
    Math.min(6, Math.floor(Math.max(0, local - seqStart) / seqLen)),
  );
  const subT = Math.max(0, Math.min(seqLen, local - seqStart - activeIdx * seqLen));
  const dim = DIMENSIONS[activeIdx];
  const dimEnter = easeOutCubic(rangeProgress(subT, 0, 0.65));
  const dimExit = activeIdx === 6 ? 1 : 1 - easeInOutCubic(rangeProgress(subT, seqLen - 0.35, seqLen));
  const dimOpacity = local < 2.6 ? 0 : dimEnter * dimExit;

  // Convergence toward regional map in last 1.2s
  const converge = easeInOutCubic(rangeProgress(local, 23.6, 25.0));

  return (
    <div className="relative w-full h-full bg-[#0E2239] atlas-grid-dark overflow-hidden select-none">
      {/* Continuous ambient visual backing matching active dimension */}
      {local >= 2.6 && (
        <div
          className="absolute inset-0 transition-opacity duration-500"
          style={{ opacity: dimOpacity * (1 - converge) }}
        >
          {dim.id === 'urbanisation' && (
            <div
              className="absolute inset-y-0 right-0 w-[56%] overflow-hidden will-change-transform"
              style={{
                transform: `scale(${lerp(1.08, 1.01, subT / seqLen)})`,
              }}
            >
              <DocumentaryMedia
                src={MEDIA.nouaceurPeriphery}
                alt="Frontière périurbaine en expansion rapide dans la province de Nouaceur"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#0E2239] via-[#0E2239]/45 to-transparent" />
            </div>
          )}

          {dim.id === 'education' && (
            <div
              className="absolute inset-y-0 right-0 w-[56%] overflow-hidden will-change-transform"
              style={{
                transform: `scale(${lerp(1.06, 1.0, subT / seqLen)})`,
              }}
            >
              <DocumentaryMedia
                src={MEDIA.classroomEdu}
                alt="Salle de classe marocaine baignée de lumière naturelle"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#0E2239] via-[#0E2239]/40 to-transparent" />
            </div>
          )}
        </div>
      )}

      {/* Top continuous horizontal chapter rail connecting all 7 dimensions */}
      <div
        className="absolute top-8 left-12 right-12 flex items-center justify-between border-b border-[#F6F4EF]/15 pb-4 z-20"
        style={{ opacity: rangeProgress(local, 2.5, 3.2) * (1 - converge) }}
      >
        <div className="flex items-center gap-6">
          {DIMENSIONS.map((d, i) => {
            const isActive = i === activeIdx;
            const isPast = i < activeIdx;
            return (
              <div
                key={d.id}
                className="flex items-center gap-2 transition-opacity duration-200"
                style={{ opacity: isActive ? 1 : isPast ? 0.52 : 0.25 }}
              >
                <span
                  className="font-data text-[0.72rem]"
                  style={{ color: isActive ? '#F2AC8C' : '#F6F4EF' }}
                >
                  {d.index}
                </span>
                <span className="text-[0.76rem] font-medium tracking-wide text-[#F6F4EF] whitespace-nowrap">
                  {d.name}
                </span>
              </div>
            );
          })}
        </div>
        <span className="font-data text-[0.7rem] tracking-[0.16em] text-[#9AACCA] whitespace-nowrap">
          0{activeIdx + 1} / 07
        </span>
      </div>

      {/* Intro title beat */}
      {local < 3.1 && (
        <div
          className="absolute inset-0 flex flex-col items-center justify-center px-12 text-center z-20 pointer-events-none"
          style={{
            opacity: introIn * introOut,
            transform: `translate3d(0, ${(1 - introIn) * 18}px, 0)`,
          }}
        >
          <p className="font-data text-[0.78rem] tracking-[0.28em] text-[#F2AC8C]">
            L’ENQUÊTE TERRITORIALE
          </p>
          <h2 className="mt-4 font-display text-[clamp(2.5rem,5.4vw,4.6rem)] font-semibold text-[#F6F4EF] leading-[1.06]">
            Sept dimensions. Une même région.
          </h2>
        </div>
      )}

      {/* Active dimension visual + typographic layout */}
      {local >= 2.6 && (
        <div
          className="absolute inset-0 pt-24 pb-16 px-12 grid grid-cols-12 gap-10 items-center z-10"
          style={{
            opacity: dimOpacity * (1 - converge),
            transform: `translate3d(${(1 - dimEnter) * 26}px, 0, 0) scale(${lerp(1, 0.9, converge)})`,
          }}
        >
          {/* Left copy column (always consistent visual language) */}
          <div className="col-span-6 flex flex-col justify-center">
            <div className="flex items-center gap-4">
              <DimensionIcon id={dim.id} color={dim.accent} />
              <span className="font-data text-[0.8rem] tracking-[0.24em] text-[#9AACCA]">
                {dim.index} · DIMENSION
              </span>
            </div>

            <h3 className="mt-5 font-display text-[clamp(2.4rem,4.4vw,3.9rem)] font-semibold text-[#F6F4EF] leading-none">
              {dim.name}
            </h3>

            <div className="mt-8 pt-6 border-t border-[#F6F4EF]/15">
              <div className="flex items-baseline gap-4 flex-wrap">
                <span
                  className="font-data text-[clamp(2.8rem,5.2vw,4.6rem)] font-semibold leading-none tracking-tight"
                  style={{ color: dim.accent }}
                >
                  {dim.stat}
                </span>
              </div>
              <p className="mt-2 font-editorial text-lg font-medium text-[#F6F4EF]">
                {dim.unit}
              </p>
              <p className="mt-4 max-w-lg text-[1rem] leading-relaxed text-[#C4C6CE]">
                {dim.subline}
              </p>
            </div>

            <p className="mt-8 font-data text-[0.68rem] tracking-[0.14em] text-[#9AACCA]/85">
              SOURCE · {dim.source}
            </p>
          </div>

          {/* Right representative visual sequence */}
          <div className="col-span-6 h-full flex items-center justify-center">
            {dim.id === 'demographie' && (
              <div className="w-full max-w-[460px]">
                <RegionalMap
                  className="w-full h-auto"
                  getFill={(terr) =>
                    terr.id === 'nouaceur' || terr.id === 'mediouna'
                      ? '#D45B2C'
                      : terr.id === 'casablanca'
                        ? '#1D6B68'
                        : '#1F3149'
                  }
                  getBubble={(terr) => ({
                    value: Math.sqrt(terr.p24 / 3218036) * 44 * easeOutCubic(subT / 1.4),
                    color: terr.delta > 150000 ? '#D45B2C' : terr.delta < 0 ? '#1D6B68' : '#3E6B8E',
                    opacity: 0.78,
                  })}
                  getStroke={() => '#354861'}
                />
              </div>
            )}

            {dim.id === 'urbanisation' && (
              <div className="relative z-10 w-full max-w-[420px] self-end mb-6 ml-auto bg-[#071C33]/82 backdrop-blur-sm border border-[#F6F4EF]/15 p-6">
                <p className="font-data text-[0.68rem] tracking-[0.2em] text-[#F2AC8C]">
                  TAUX D’URBANISATION · 2024
                </p>
                <div className="mt-4 space-y-3.5">
                  {[
                    { label: 'Casablanca-Settat', val: REGION_TOTALS.urb24, col: '#D45B2C' },
                    { label: 'Moyenne Maroc', val: REGION_TOTALS.moroccoUrb24, col: '#8CD3CF' },
                  ].map((b) => (
                    <div key={b.label}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-[#F6F4EF]">{b.label}</span>
                        <span className="font-data text-[#F6F4EF]">{formatFrDec(b.val)} %</span>
                      </div>
                      <div className="h-2 bg-[#F6F4EF]/12 overflow-hidden">
                        <div
                          className="h-full origin-left will-change-transform"
                          style={{
                            backgroundColor: b.col,
                            width: `${b.val}%`,
                            transform: `scaleX(${easeOutCubic(rangeProgress(subT, 0.25, 1.45))})`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {dim.id === 'menages' && (
              <div className="w-full max-w-[440px] space-y-7">
                <div className="grid grid-cols-10 gap-2.5">
                  {Array.from({ length: 40 }).map((_, idx) => {
                    const reveal = rangeProgress(subT, idx * 0.025, idx * 0.025 + 0.45);
                    const isNewHousehold = idx >= 31; // +29.6% growth visually represented
                    return (
                      <div
                        key={idx}
                        className="aspect-square rounded-[2px] border transition-transform"
                        style={{
                          backgroundColor: isNewHousehold ? '#D45B2C' : '#1D6B68',
                          borderColor: isNewHousehold ? '#F2AC8C' : '#8CD3CF',
                          opacity: reveal * (isNewHousehold ? 0.95 : 0.72),
                          transform: `scale(${lerp(0.4, 1, reveal)})`,
                        }}
                      />
                    );
                  })}
                </div>
                <div className="flex justify-between items-baseline border-t border-[#F6F4EF]/15 pt-4 font-data text-xs">
                  <span className="text-[#8CD3CF]">2014 : 1 559 404 ménages (4,40 pers.)</span>
                  <span className="text-[#F2AC8C]">2024 : 2 021 032 (+29,6 %)</span>
                </div>
              </div>
            )}

            {dim.id === 'education' && (
              <div className="relative z-10 w-full max-w-[420px] self-end mb-6 ml-auto bg-[#071C33]/84 backdrop-blur-sm border border-[#F6F4EF]/15 p-6">
                <p className="font-data text-[0.68rem] tracking-[0.2em] text-[#F2AC8C]">
                  ALPHABÉTISATION (10 ANS ET +) · ODD 2025
                </p>
                <div className="mt-4 space-y-3.5">
                  {[
                    { label: 'Milieu urbain', val: REGION_TOTALS.literacyUrban24, col: '#8CD3CF' },
                    { label: 'Ensemble région', val: REGION_TOTALS.literacyRegion24, col: '#F6F4EF' },
                    { label: 'Milieu rural', val: REGION_TOTALS.literacyRural24, col: '#D45B2C' },
                  ].map((b) => (
                    <div key={b.label}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-[#F6F4EF]">{b.label}</span>
                        <span className="font-data text-[#F6F4EF]">{formatFrDec(b.val)} %</span>
                      </div>
                      <div className="h-2 bg-[#F6F4EF]/12 overflow-hidden">
                        <div
                          className="h-full origin-left will-change-transform"
                          style={{
                            backgroundColor: b.col,
                            width: `${b.val}%`,
                            transform: `scaleX(${easeOutCubic(rangeProgress(subT, 0.25, 1.4))})`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {dim.id === 'sante' && (
              <div className="w-full max-w-[440px] space-y-6">
                <p className="font-data text-[0.7rem] tracking-[0.2em] text-[#F2AC8C]">
                  HABITANTS PAR CENTRE DE SANTÉ PRIMAIRE (ESSP)
                </p>
                {[
                  { label: 'Nouaceur (périphérie)', val: 32015, max: 35000, col: '#D45B2C' },
                  { label: 'Casablanca (préf.)', val: 30648, max: 35000, col: '#F2AC8C' },
                  { label: 'Moyenne régionale', val: REGION_TOTALS.habPerEsspRegion, max: 35000, col: '#9AACCA' },
                  { label: 'Moyenne Maroc', val: REGION_TOTALS.habPerEsspMorocco, max: 35000, col: '#8CD3CF' },
                ].map((row) => (
                  <div key={row.label}>
                    <div className="flex justify-between text-sm mb-1.5">
                      <span className="text-[#F6F4EF]">{row.label}</span>
                      <span className="font-data text-[#F6F4EF]">
                        {Math.round(row.val).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f')}
                      </span>
                    </div>
                    <div className="h-2.5 bg-[#F6F4EF]/10 overflow-hidden">
                      <div
                        className="h-full origin-left will-change-transform"
                        style={{
                          width: `${(row.val / row.max) * 100}%`,
                          backgroundColor: row.col,
                          transform: `scaleX(${easeOutCubic(rangeProgress(subT, 0.2, 1.35))})`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {dim.id === 'emploi' && (
              <div className="w-full max-w-[440px] space-y-6">
                <p className="font-data text-[0.7rem] tracking-[0.2em] text-[#8CD3CF]">
                  ENQUÊTE NATIONALE SUR L’EMPLOI · 2024
                </p>
                {[
                  { label: 'Chômage des 15–24 ans', val: REGION_TOTALS.unemploymentYouth24, col: '#D45B2C' },
                  { label: 'Chômage urbain', val: REGION_TOTALS.unemploymentUrban24, col: '#F2AC8C' },
                  { label: 'Chômage régional (enquête)', val: REGION_TOTALS.unemploymentSurvey24, col: '#F6F4EF' },
                  { label: 'Chômage rural', val: REGION_TOTALS.unemploymentRural24, col: '#8CD3CF' },
                ].map((row) => (
                  <div key={row.label}>
                    <div className="flex justify-between text-sm mb-1.5">
                      <span className="text-[#F6F4EF]">{row.label}</span>
                      <span className="font-data text-[#F6F4EF]">{formatFrDec(row.val)} %</span>
                    </div>
                    <div className="h-2.5 bg-[#F6F4EF]/10 overflow-hidden">
                      <div
                        className="h-full origin-left will-change-transform"
                        style={{
                          width: `${(row.val / 50) * 100}%`,
                          backgroundColor: row.col,
                          transform: `scaleX(${easeOutCubic(rangeProgress(subT, 0.2, 1.3))})`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {dim.id === 'conditions' && (
              <div className="w-full max-w-[440px] space-y-6">
                <p className="font-data text-[0.7rem] tracking-[0.2em] text-[#F2AC8C]">
                  INÉGALITÉS & HABITAT · 2022–2024
                </p>
                {[
                  { label: 'Habitat insalubre urbain (région)', val: 7.6, max: 12, col: '#D45B2C', suffix: ' %' },
                  { label: 'Habitat insalubre urbain (Maroc)', val: 3.3, max: 12, col: '#8CD3CF', suffix: ' %' },
                  { label: 'Pauvreté multidim. rurale (2024)', val: 9.9, max: 12, col: '#F2AC8C', suffix: ' %' },
                  { label: 'Pauvreté multidim. urbaine (2024)', val: 2.3, max: 12, col: '#F6F4EF', suffix: ' %' },
                ].map((row) => (
                  <div key={row.label}>
                    <div className="flex justify-between text-sm mb-1.5">
                      <span className="text-[#F6F4EF]">{row.label}</span>
                      <span className="font-data text-[#F6F4EF]">
                        {formatFrDec(row.val)}
                        {row.suffix}
                      </span>
                    </div>
                    <div className="h-2.5 bg-[#F6F4EF]/10 overflow-hidden">
                      <div
                        className="h-full origin-left will-change-transform"
                        style={{
                          width: `${(row.val / row.max) * 100}%`,
                          backgroundColor: row.col,
                          transform: `scaleX(${easeOutCubic(rangeProgress(subT, 0.2, 1.3))})`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Subtle bottom progress tick across current dimension */}
      {local >= 2.6 && (
        <div
          className="absolute bottom-0 inset-x-0 h-[2px] bg-[#F6F4EF]/10"
          style={{ opacity: 1 - converge }}
        >
          <div
            className="h-full bg-[#D45B2C] origin-left"
            style={{ width: `${((local - seqStart) / (seqLen * 7)) * 100}%` }}
          />
        </div>
      )}
    </div>
  );
}
