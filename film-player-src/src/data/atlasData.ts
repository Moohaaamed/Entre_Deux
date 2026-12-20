// All figures strictly sourced from ENTRE-DEUX validated datasets:
// https://moohaaamed.github.io/Entre_Deux/data/*.js
// Official institutional sources: HCP (RGPH 2014 & 2024, Enquête Emploi 2019–2025,
// Rapport régional ODD 2025, CERED), MSPS (Carte sanitaire 2024).

import casaAerialImg from '../assets/images/casa_aerial_opening_1797783177221.jpg';
import casaUrbanImg from '../assets/images/casa_urban_dense_1797783177525.jpg';
import sidiBennourRuralImg from '../assets/images/sidi_bennour_rural_1797783179251.jpg';
import nouaceurPeripheryImg from '../assets/images/nouaceur_periphery_1797783178872.jpg';
import classroomEduImg from '../assets/images/morocco_classroom_edu_1797783178684.jpg';
import coastRoadImg from '../assets/images/casablanca_coast_road_1797783178054.jpg';

export const MEDIA = {
  casaAerial: casaAerialImg,
  casaUrban: casaUrbanImg,
  sidiBennourRural: sidiBennourRuralImg,
  nouaceurPeriphery: nouaceurPeripheryImg,
  classroomEdu: classroomEduImg,
  coastRoad: coastRoadImg,
} as const;

export const FILM_DURATION = 120; // 02:00 exact duration

export interface SceneDefinition {
  id: number;
  code: string;
  title: string;
  start: number;
  end: number;
}

export const SCENES: SceneDefinition[] = [
  { id: 1, code: '01', title: "L'ouverture", start: 0, end: 12 },
  { id: 2, code: '02', title: 'La contradiction', start: 12, end: 27 },
  { id: 3, code: '03', title: '2014 → 2024', start: 27, end: 45 },
  { id: 4, code: '04', title: 'Sept dimensions', start: 45, end: 70 },
  { id: 5, code: '05', title: 'La révélation', start: 70, end: 95 },
  { id: 6, code: '06', title: 'La conclusion', start: 95, end: 112 },
  { id: 7, code: '07', title: 'ENTRE-DEUX', start: 112, end: 120 },
];

export interface TerritoryData {
  id:
    | 'casablanca'
    | 'mohammedia'
    | 'nouaceur'
    | 'mediouna'
    | 'berrechid'
    | 'benslimane'
    | 'eljadida'
    | 'settat'
    | 'sidibennour';
  name: string;
  shortName: string;
  type: 'Préfecture' | 'Province';
  profile: 'metropole' | 'couronne' | 'intermediaire' | 'rural';
  p14: number;
  p24: number;
  delta: number;
  growthPct: number;
  taam: number;
  urb14: number;
  urb24: number;
  h14: number;
  h24: number;
  hGrowthPct: number;
  size14: number;
  size24: number;
  med10k24: number;
  litsPub10k24: number;
  essp24: number;
  cliniques24: number;
  illitCommuneRef24: number; // commune de référence RGPH 2024 (Tit Mellil pour Médiouna)
  illitCommuneLabel: string;
  multidimPoverty24: number | null; // null if n.d. in published regional report
  // Optional label offset on 1000x680 SVG map to avoid overlap
  labelOffset: { dx: number; dy: number; anchor?: 'start' | 'middle' | 'end' };
}

export const TERRITORIES: TerritoryData[] = [
  {
    id: 'casablanca',
    name: 'Casablanca',
    shortName: 'Casablanca',
    type: 'Préfecture',
    profile: 'metropole',
    p14: 3359818,
    p24: 3218036,
    delta: -141782,
    growthPct: -4.2,
    taam: -0.43,
    urb14: 100.0,
    urb24: 100.0,
    h14: 819954,
    h24: 909829,
    hGrowthPct: 11.0,
    size14: 4.1,
    size24: 3.54,
    med10k24: 22.5,
    litsPub10k24: 8.49,
    essp24: 30648,
    cliniques24: 111,
    illitCommuneRef24: 12.3,
    illitCommuneLabel: 'Commune de Casablanca',
    multidimPoverty24: 2.0,
    labelOffset: { dx: -78, dy: -28, anchor: 'end' },
  },
  {
    id: 'mohammedia',
    name: 'Mohammedia',
    shortName: 'Mohammedia',
    type: 'Préfecture',
    profile: 'metropole',
    p14: 404648,
    p24: 514057,
    delta: 109409,
    growthPct: 27.0,
    taam: 2.42,
    urb14: 71.4,
    urb24: 77.3,
    h14: 96351,
    h24: 137265,
    hGrowthPct: 42.5,
    size14: 4.2,
    size24: 3.74,
    med10k24: 8.05,
    litsPub10k24: 2.26,
    essp24: 28559,
    cliniques24: 6,
    illitCommuneRef24: 11.1,
    illitCommuneLabel: 'Commune de Mohammedia',
    multidimPoverty24: null,
    labelOffset: { dx: 18, dy: -32, anchor: 'start' },
  },
  {
    id: 'nouaceur',
    name: 'Nouaceur',
    shortName: 'Nouaceur',
    type: 'Province',
    profile: 'couronne',
    p14: 333604,
    p24: 672324,
    delta: 338720,
    growthPct: 101.5,
    taam: 7.26,
    urb14: 83.4,
    urb24: 85.2,
    h14: 76711,
    h24: 183539,
    hGrowthPct: 139.3,
    size14: 4.35,
    size24: 3.66,
    med10k24: 4.33,
    litsPub10k24: 0.89,
    essp24: 32015,
    cliniques24: 5,
    illitCommuneRef24: 13.2,
    illitCommuneLabel: 'Commune de Nouaceur',
    multidimPoverty24: null,
    labelOffset: { dx: -76, dy: 24, anchor: 'end' },
  },
  {
    id: 'mediouna',
    name: 'Médiouna',
    shortName: 'Médiouna',
    type: 'Province',
    profile: 'couronne',
    p14: 172680,
    p24: 345787,
    delta: 173107,
    growthPct: 100.2,
    taam: 7.19,
    urb14: 69.5,
    urb24: 50.3,
    h14: 39560,
    h24: 88190,
    hGrowthPct: 122.9,
    size14: 4.37,
    size24: 3.92,
    med10k24: 3.24,
    litsPub10k24: 1.16,
    essp24: 26599,
    cliniques24: 0,
    illitCommuneRef24: 16.2,
    illitCommuneLabel: 'Tit Mellil (réf. Médiouna)',
    multidimPoverty24: null,
    labelOffset: { dx: 82, dy: 8, anchor: 'start' },
  },
  {
    id: 'berrechid',
    name: 'Berrechid',
    shortName: 'Berrechid',
    type: 'Province',
    profile: 'intermediaire',
    p14: 484518,
    p24: 640657,
    delta: 156139,
    growthPct: 32.2,
    taam: 2.83,
    urb14: 56.5,
    urb24: 63.4,
    h14: 103803,
    h24: 160957,
    hGrowthPct: 55.1,
    size14: 4.67,
    size24: 3.98,
    med10k24: 5.18,
    litsPub10k24: 0.78,
    essp24: 18843,
    cliniques24: 5,
    illitCommuneRef24: 14.7,
    illitCommuneLabel: 'Commune de Berrechid',
    multidimPoverty24: null,
    labelOffset: { dx: 0, dy: 28, anchor: 'middle' },
  },
  {
    id: 'benslimane',
    name: 'Benslimane',
    shortName: 'Benslimane',
    type: 'Province',
    profile: 'intermediaire',
    p14: 233123,
    p24: 279517,
    delta: 46394,
    growthPct: 19.9,
    taam: 1.83,
    urb14: 49.0,
    urb24: 54.4,
    h14: 49108,
    h24: 69353,
    hGrowthPct: 41.2,
    size14: 4.75,
    size24: 4.03,
    med10k24: 5.19,
    litsPub10k24: 1.43,
    essp24: 11647,
    cliniques24: 0,
    illitCommuneRef24: 15.4,
    illitCommuneLabel: 'Commune de Benslimane',
    multidimPoverty24: null,
    labelOffset: { dx: 18, dy: 0, anchor: 'start' },
  },
  {
    id: 'eljadida',
    name: 'El Jadida',
    shortName: 'El Jadida',
    type: 'Province',
    profile: 'rural',
    p14: 786716,
    p24: 914367,
    delta: 127651,
    growthPct: 16.2,
    taam: 1.52,
    urb14: 39.7,
    urb24: 41.1,
    h14: 167602,
    h24: 221678,
    hGrowthPct: 32.3,
    size14: 4.69,
    size24: 4.12,
    med10k24: 6.12,
    litsPub10k24: 3.49,
    essp24: 22302,
    cliniques24: 9,
    illitCommuneRef24: 10.6,
    illitCommuneLabel: 'Commune d’El Jadida',
    multidimPoverty24: null,
    labelOffset: { dx: -8, dy: 4, anchor: 'middle' },
  },
  {
    id: 'settat',
    name: 'Settat',
    shortName: 'Settat',
    type: 'Province',
    profile: 'rural',
    p14: 634184,
    p24: 652292,
    delta: 18108,
    growthPct: 2.9,
    taam: 0.28,
    urb14: 34.3,
    urb24: 37.9,
    h14: 119283,
    h24: 148224,
    hGrowthPct: 24.3,
    size14: 5.32,
    size24: 4.4,
    med10k24: 4.81,
    litsPub10k24: 4.05,
    essp24: 7585,
    cliniques24: 4,
    illitCommuneRef24: 16.7,
    illitCommuneLabel: 'Commune de Settat',
    multidimPoverty24: null,
    labelOffset: { dx: 0, dy: 4, anchor: 'middle' },
  },
  {
    id: 'sidibennour',
    name: 'Sidi Bennour',
    shortName: 'Sidi Bennour',
    type: 'Province',
    profile: 'rural',
    p14: 452448,
    p24: 451930,
    delta: -518,
    growthPct: -0.1,
    taam: -0.01,
    urb14: 18.9,
    urb24: 20.0,
    h14: 87032,
    h24: 101997,
    hGrowthPct: 17.2,
    size14: 5.2,
    size24: 4.43,
    med10k24: 2.72,
    litsPub10k24: 1.97,
    essp24: 14578,
    cliniques24: 2,
    illitCommuneRef24: 21.6,
    illitCommuneLabel: 'Commune de Sidi Bennour',
    multidimPoverty24: 11.7,
    labelOffset: { dx: 0, dy: 6, anchor: 'middle' },
  },
];

export const REGION_TOTALS = {
  p14: 6861739,
  p24: 7688967,
  delta: 827228,
  growthPct: 12.1,
  shareMoroccoPct: 20.9,
  urb14: 73.6,
  urb24: 73.3,
  moroccoUrb24: 62.8,
  h14: 1559404,
  h24: 2021032,
  hGrowthPct: 29.6,
  size14: 4.4,
  size24: 3.8,
  couronneShareOfNetGainPct: 61.9, // (338720 + 173107) / 827228 = 61.87%
  literacyRegion24: 80.4,
  literacyUrban24: 86.2,
  literacyRural24: 63.7,
  literacyMen24: 86.5,
  literacyWomen24: 74.5,
  publicHospitals: 27,
  habPerEsspRegion: 20614,
  habPerEsspMorocco: 12016,
  med10kMorocco: 8.64,
  paramedicalRegion10k: 7.67,
  paramedicalMorocco10k: 10.87,
  amoCoverageRegionPct: 67.4,
  amoCoverageMoroccoPct: 69.8,
  anfaMed10k: 116.8,
  benMsickMed10k: 6.2,
  unemploymentRgph24: 18.8,
  unemploymentSurvey24: 15.0,
  unemploymentYouth24: 42.9,
  activityWomen24: 23.3,
  activityMen24: 69.4,
  unemploymentUrban24: 17.5,
  unemploymentRural24: 6.7,
  multidimPovertyRegion14: 6.7,
  multidimPovertyRegion24: 4.3,
  multidimPovertyUrban24: 2.3,
  multidimPovertyRural24: 9.9,
  multidimPovertyMorocco24: 6.8,
  substandardHousingUrban14: 9.7,
  substandardHousingUrban24: 7.6,
  substandardHousingMorocco24: 3.3,
  gini14: 39.6,
  gini22: 42.4,
  giniMorocco22: 40.5,
  interdecile14: 11.1,
  interdecile22: 12.5,
} as const;

export const SOURCES_CATALOG = [
  {
    corpus: 'Recensement Général de la Population et de l’Habitat (RGPH)',
    period: '2014 & 2024',
    producer: 'Haut-Commissariat au Plan (HCP)',
    scope: '9 préfectures/provinces · 168 communes et arrondissements',
    note: 'Données exhaustives de population légale, urbanisation, ménages, analphabétisme et habitat.',
  },
  {
    corpus: 'Enquête nationale sur l’emploi',
    period: '2019–2025 (donnée affichée : 2024)',
    producer: 'Haut-Commissariat au Plan (HCP)',
    scope: 'Région Casablanca-Settat (milieux urbain et rural)',
    note: 'Distincte du recensement RGPH par sa définition et sa saisonnalité : les deux séries ne sont jamais agrégées.',
  },
  {
    corpus: 'Rapport régional ODD 2025',
    period: '2024–2025',
    producer: 'Haut-Commissariat au Plan (HCP)',
    scope: 'Région Casablanca-Settat · comparaison Maroc',
    note: 'Alphabétisation (10 ans et +), pauvreté multidimensionnelle, inégalités de dépenses (Gini 2022).',
  },
  {
    corpus: 'Carte sanitaire & offre de soins',
    period: '2024',
    producer: 'Ministère de la Santé et de la Protection Sociale (MSPS)',
    scope: '9 préfectures/provinces · 8 délégations médicales de Casablanca',
    note: 'Densité médicale pour 10 000 hab., lits publics somatiques, cliniques privées et pression sur les ESSP.',
  },
] as const;

// Helper math utilities for smooth compositor-friendly film choreography
export function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

export function rangeProgress(t: number, start: number, end: number): number {
  if (end <= start) return t >= end ? 1 : 0;
  return clamp01((t - start) / (end - start));
}

export function easeOutCubic(x: number): number {
  return 1 - Math.pow(1 - clamp01(x), 3);
}

export function easeInOutCubic(x: number): number {
  const t = clamp01(x);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function easeOutExpo(x: number): number {
  const t = clamp01(x);
  return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function formatFrInt(n: number): string {
  return Math.round(n)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f');
}

export function formatFrDec(n: number, digits = 1): string {
  return n.toFixed(digits).replace('.', ',');
}

export function formatTime(seconds: number): string {
  const s = Math.max(0, Math.min(FILM_DURATION, Math.floor(seconds)));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}
