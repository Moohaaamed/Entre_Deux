// Offline frame-by-frame constant-frame-rate H.264 MP4 exporter powered by WebCodecs + mp4-muxer.
// Zero dropped frames, zero real-time recording lag, fastStart MP4 atom for instant playback
// everywhere (QuickTime, Windows Media Player, VLC, Premiere, Instagram, YouTube).

import { ArrayBufferTarget, Muxer } from 'mp4-muxer';
import { renderSoundtrackOffline } from '../audio/soundEngine';
import {
  FILM_DURATION,
  MEDIA,
  REGION_TOTALS,
  TERRITORIES,
  easeInOutCubic,
  easeOutCubic,
  formatFrDec,
  formatFrInt,
  lerp,
  rangeProgress,
} from '../data/atlasData';
import { MAP_VIEWBOX, TERRITORY_PATHS } from '../data/mapPaths';

const BASE_W = 1920;
const BASE_H = 1080;

const NAVY = '#0E2239';
const DEEP = '#071C33';
const ALABASTER = '#F6F4EF';
const TERRACOTTA = '#D45B2C';
const TERRACOTTA_SOFT = '#F2AC8C';
const TEAL = '#1D6B68';
const TEAL_LIGHT = '#8CD3CF';
const MUTED = '#9AACCA';
const BODY_LIGHT = '#C4C6CE';

const LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="240" height="240"><rect x="2" y="2" width="44" height="44" rx="10" fill="#0E2239" stroke="#D45B2C" stroke-width="2"/><path d="M12 14h15M12 14v20h15M12 24h11" fill="none" stroke="#F6F4EF" stroke-width="3.2" stroke-linecap="square" stroke-linejoin="miter"/><path d="M29 14h3a10 10 0 1 1 0 20h-3V14Z" fill="none" stroke="#F2AC8C" stroke-width="3.2" stroke-linejoin="round"/><circle cx="24" cy="24" r="1.6" fill="#D45B2C"/></svg>`;

const DIMENSIONS = [
  {
    id: 'demographie',
    index: '01',
    name: 'Démographie',
    stat: '+827 228',
    unit: 'habitants en 10 ans',
    subline: '61,9 % du gain net régional se concentre à Nouaceur et Médiouna.',
    source: 'HCP · RGPH 2014–2024',
    accent: TERRACOTTA,
  },
  {
    id: 'urbanisation',
    index: '02',
    name: 'Urbanisation',
    stat: '73,3 %',
    unit: 'de population urbaine',
    subline: 'Contre 73,6 % en 2014 : l’étalement déborde des périmètres urbains.',
    source: 'HCP · RGPH 2024 (Maroc : 62,8 %)',
    accent: TERRACOTTA_SOFT,
  },
  {
    id: 'menages',
    index: '03',
    name: 'Ménages',
    stat: '3,80',
    unit: 'personnes / ménage',
    subline: 'En 10 ans, le nombre de ménages (+29,6 %) croît 2,4× plus vite que la population.',
    source: 'HCP · RGPH 2014–2024 (4,40 → 3,80)',
    accent: TEAL_LIGHT,
  },
  {
    id: 'education',
    index: '04',
    name: 'Éducation',
    stat: '22,5 pts',
    unit: 'd’écart urbain / rural',
    subline: 'Alphabétisation (10 ans et +) : 86,2 % en ville contre 63,7 % en rural.',
    source: 'HCP · Rapport régional ODD 2025',
    accent: TERRACOTTA_SOFT,
  },
  {
    id: 'sante',
    index: '05',
    name: 'Santé',
    stat: '20 614',
    unit: 'habitants par ESSP',
    subline: 'Face à une moyenne nationale de 12 016 habitants par centre primaire.',
    source: 'MSPS · Carte sanitaire 2024',
    accent: TERRACOTTA,
  },
  {
    id: 'emploi',
    index: '06',
    name: 'Emploi',
    stat: '42,9 %',
    unit: 'de chômage (15–24 ans)',
    subline: 'Activité féminine limitée à 23,3 % (contre 69,4 % pour les hommes).',
    source: 'HCP · Enquête emploi 2024 (distincte du RGPH)',
    accent: TEAL_LIGHT,
  },
  {
    id: 'conditions',
    index: '07',
    name: 'Conditions de vie',
    stat: '7,6 %',
    unit: 'd’habitat insalubre urbain',
    subline: 'Plus du double de la moyenne nationale (3,3 %). Indice de Gini : 42,4 (2022).',
    source: 'HCP · RGPH 2024 & ODD 2025',
    accent: TERRACOTTA,
  },
];

interface LoadedAssets {
  images: Record<keyof typeof MEDIA, HTMLImageElement | null>;
  logo: HTMLImageElement | null;
  paths: Record<string, Path2D>;
  gridCanvas: HTMLCanvasElement;
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function buildGridCache(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = BASE_W;
  c.height = BASE_H;
  const g = c.getContext('2d')!;
  g.strokeStyle = 'rgba(246, 244, 239, 0.042)';
  g.lineWidth = 1;
  for (let x = 0; x < BASE_W; x += 64) {
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x, BASE_H);
    g.stroke();
  }
  for (let y = 0; y < BASE_H; y += 64) {
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(BASE_W, y);
    g.stroke();
  }
  return c;
}

async function preloadAssets(): Promise<LoadedAssets> {
  await document.fonts?.ready?.catch(() => {});
  const keys = Object.keys(MEDIA) as Array<keyof typeof MEDIA>;
  const entries = await Promise.all(keys.map(async (k) => [k, await loadImage(MEDIA[k])] as const));
  const images = Object.fromEntries(entries) as Record<keyof typeof MEDIA, HTMLImageElement | null>;

  const logoBlob = new Blob([LOGO_SVG], { type: 'image/svg+xml' });
  const logoUrl = URL.createObjectURL(logoBlob);
  const logo = await loadImage(logoUrl);
  URL.revokeObjectURL(logoUrl);

  const paths: Record<string, Path2D> = {};
  TERRITORIES.forEach((t) => {
    const g = TERRITORY_PATHS[t.id];
    if (g) paths[t.id] = new Path2D(g.d);
  });

  return { images, logo, paths, gridCanvas: buildGridCache() };
}

function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  x: number,
  y: number,
  w: number,
  h: number,
  scale = 1,
  panX = 0,
  panY = 0,
  alpha = 1,
) {
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  if (!img) {
    const g = ctx.createLinearGradient(x, y, x + w, y + h);
    g.addColorStop(0, NAVY);
    g.addColorStop(1, '#1D4963');
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
    return;
  }

  const iw = img.naturalWidth || BASE_W;
  const ih = img.naturalHeight || BASE_H;
  const baseScale = Math.max(w / iw, h / ih) * scale;
  const dw = iw * baseScale;
  const dh = ih * baseScale;
  const dx = x + (w - dw) / 2 + panX * w;
  const dy = y + (h - dh) / 2 + panY * h;
  ctx.drawImage(img, dx, dy, dw, dh);
  ctx.restore();
}

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  align: CanvasTextAlign = 'left',
) {
  ctx.textAlign = align;
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (let i = 0; i < words.length; i++) {
    const test = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, cy);
      line = words[i];
      cy += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, cy);
}

function drawMap(
  ctx: CanvasRenderingContext2D,
  assets: LoadedAssets,
  boxX: number,
  boxY: number,
  boxW: number,
  boxH: number,
  opts: {
    getFill?: (id: string, idx: number) => string;
    getStroke?: (id: string, idx: number) => string;
    getStrokeW?: (id: string, idx: number) => number;
    getAlpha?: (id: string, idx: number) => number;
    fillAlpha?: number;
    bubble?: (id: string) => { r: number; color: string; label?: string } | null;
    label?: (id: string) => { title: string; metric?: string } | null;
    graticule?: boolean;
  },
) {
  const s = Math.min(boxW / MAP_VIEWBOX.width, boxH / MAP_VIEWBOX.height);
  const ox = boxX + (boxW - MAP_VIEWBOX.width * s) / 2;
  const oy = boxY + (boxH - MAP_VIEWBOX.height * s) / 2;

  ctx.save();
  ctx.translate(ox, oy);
  ctx.scale(s, s);

  if (opts.graticule) {
    ctx.save();
    ctx.strokeStyle = 'rgba(154, 172, 202, 0.16)';
    ctx.setLineDash([4, 7]);
    ctx.lineWidth = 0.8;
    [120, 260, 400, 540, 680, 820].forEach((gx) => {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, MAP_VIEWBOX.height);
      ctx.stroke();
    });
    [100, 220, 340, 460, 580].forEach((gy) => {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(MAP_VIEWBOX.width, gy);
      ctx.stroke();
    });
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(154, 172, 202, 0.45)';
    ctx.font = '500 14px "Source Code Pro", monospace';
    ctx.translate(196, 196);
    ctx.rotate((-26 * Math.PI) / 180);
    ctx.fillText('OCÉAN ATLANTIQUE', 0, 0);
    ctx.restore();
  }

  TERRITORIES.forEach((terr, idx) => {
    const p = assets.paths[terr.id];
    if (!p) return;
    ctx.save();
    const alpha = opts.getAlpha ? opts.getAlpha(terr.id, idx) : 1;
    ctx.globalAlpha = alpha * (opts.fillAlpha ?? 1);
    if (opts.getFill) {
      ctx.fillStyle = opts.getFill(terr.id, idx);
      ctx.fill(p);
    }
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = opts.getStroke ? opts.getStroke(terr.id, idx) : '#354861';
    ctx.lineWidth = opts.getStrokeW ? opts.getStrokeW(terr.id, idx) : 1.3;
    ctx.lineJoin = 'round';
    ctx.stroke(p);
    ctx.restore();
  });

  if (opts.bubble) {
    TERRITORIES.forEach((terr) => {
      const g = TERRITORY_PATHS[terr.id];
      const b = opts.bubble?.(terr.id);
      if (!g || !b || b.r < 0.8) return;
      ctx.save();
      ctx.beginPath();
      ctx.arc(g.cx, g.cy, b.r, 0, Math.PI * 2);
      ctx.fillStyle = b.color;
      ctx.globalAlpha = 0.8;
      ctx.fill();
      ctx.globalAlpha = 0.9;
      ctx.strokeStyle = ALABASTER;
      ctx.lineWidth = 1.4;
      ctx.stroke();
      if (b.label && b.r > 20) {
        ctx.fillStyle = ALABASTER;
        ctx.font = `600 ${b.r > 36 ? 15 : 12}px "Source Code Pro", monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(b.label, g.cx, g.cy);
      }
      ctx.restore();
    });
  }

  if (opts.label) {
    TERRITORIES.forEach((terr) => {
      const g = TERRITORY_PATHS[terr.id];
      const l = opts.label?.(terr.id);
      if (!g || !l) return;
      const lx = g.cx + terr.labelOffset.dx;
      const ly = g.cy + terr.labelOffset.dy;
      const anchor = terr.labelOffset.anchor ?? 'middle';
      ctx.save();
      if (Math.hypot(terr.labelOffset.dx, terr.labelOffset.dy) > 32) {
        ctx.strokeStyle = 'rgba(246, 244, 239, 0.55)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(g.cx, g.cy);
        ctx.lineTo(anchor === 'end' ? lx + 6 : anchor === 'start' ? lx - 6 : lx, ly - 4);
        ctx.stroke();
        ctx.fillStyle = ALABASTER;
        ctx.beginPath();
        ctx.arc(g.cx, g.cy, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.textAlign = anchor === 'middle' ? 'center' : anchor;
      ctx.font = '600 15px Lato, sans-serif';
      ctx.lineWidth = 4;
      ctx.strokeStyle = DEEP;
      ctx.strokeText(l.title, lx, ly);
      ctx.fillStyle = ALABASTER;
      ctx.fillText(l.title, lx, ly);
      if (l.metric) {
        ctx.font = '600 13px "Source Code Pro", monospace';
        ctx.strokeText(l.metric, lx, ly + 17);
        ctx.fillStyle = TERRACOTTA_SOFT;
        ctx.fillText(l.metric, lx, ly + 17);
      }
      ctx.restore();
    });
  }

  ctx.restore();
}

function renderLogicalFrame(ctx: CanvasRenderingContext2D, t: number, assets: LoadedAssets) {
  ctx.fillStyle = DEEP;
  ctx.fillRect(0, 0, BASE_W, BASE_H);

  if (t < 12) {
    const local = t;
    const logoAlpha =
      rangeProgress(local, 0.25, 1.0) * (1 - easeInOutCubic(rangeProgress(local, 3.1, 4.25)));
    const aerialAlpha = easeInOutCubic(rangeProgress(local, 3.0, 5.2));
    const scale = lerp(1.09, 1.02, rangeProgress(local, 3.0, 12.0));
    const pan = lerp(-0.015, 0.01, rangeProgress(local, 3.0, 12.0));

    drawImageCover(ctx, assets.images.casaAerial, 0, 0, BASE_W, BASE_H, scale, pan, 0, aerialAlpha);
    const sc = ctx.createLinearGradient(0, 0, 0, BASE_H);
    sc.addColorStop(0, 'rgba(7,28,51,0.58)');
    sc.addColorStop(0.5, 'rgba(7,28,51,0.34)');
    sc.addColorStop(1, 'rgba(7,28,51,0.88)');
    ctx.fillStyle = sc;
    ctx.fillRect(0, 0, BASE_W, BASE_H);

    const outAlpha = rangeProgress(local, 7.8, 9.2) * 0.6;
    if (outAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = outAlpha;
      drawMap(ctx, assets, BASE_W * 0.19, BASE_H * 0.12, BASE_W * 0.62, BASE_H * 0.76, {
        fillAlpha: 0,
        getStroke: () => TERRACOTTA_SOFT,
        getStrokeW: () => 1.8,
      });
      ctx.restore();
    }

    if (logoAlpha > 0.01 && assets.logo) {
      ctx.save();
      ctx.globalAlpha = logoAlpha;
      ctx.drawImage(assets.logo, BASE_W / 2 - 72, BASE_H / 2 - 110, 144, 144);
      ctx.fillStyle = ALABASTER;
      ctx.textAlign = 'center';
      ctx.font = '600 44px "Crimson Pro", Georgia, serif';
      ctx.fillText('ENTRE-DEUX', BASE_W / 2, BASE_H / 2 + 94);
      ctx.restore();
    }

    const eye = easeOutCubic(rangeProgress(local, 4.8, 5.9));
    const head = easeOutCubic(rangeProgress(local, 6.2, 7.6));
    const out = 1 - easeInOutCubic(rangeProgress(local, 10.6, 11.75));
    if (eye * out > 0.01) {
      ctx.save();
      ctx.textAlign = 'center';
      ctx.globalAlpha = eye * out;
      ctx.fillStyle = TERRACOTTA_SOFT;
      ctx.font = '500 22px "Source Code Pro", monospace';
      ctx.fillText('CASABLANCA-SETTAT, MAROC', BASE_W / 2, BASE_H / 2 - 78 + (1 - eye) * 16);
      ctx.fillStyle = 'rgba(246,244,239,0.4)';
      ctx.fillRect(BASE_W / 2 - 52 * eye, BASE_H / 2 - 48, 104 * eye, 1.5);
      ctx.globalAlpha = head * out;
      ctx.fillStyle = ALABASTER;
      ctx.font = '600 132px "Crimson Pro", Georgia, serif';
      ctx.fillText('Une région.', BASE_W / 2, BASE_H / 2 + 78 + (1 - head) * 24);
      ctx.restore();
    }
    ctx.save();
    ctx.globalAlpha = eye * out * 0.7;
    ctx.fillStyle = ALABASTER;
    ctx.font = '400 16px "Source Code Pro", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('33.57°N · 7.59°W', 64, BASE_H - 52);
    ctx.textAlign = 'right';
    ctx.fillText('ATLAS TERRITORIAL · 2014–2024', BASE_W - 64, BASE_H - 52);
    ctx.restore();
  } else if (t < 27) {
    const local = t - 12;
    const enter = easeOutCubic(rangeProgress(local, 0, 1.8));
    const merge = easeInOutCubic(rangeProgress(local, 11.4, 14.8));
    const mapIn = easeOutCubic(rangeProgress(local, 4.0, 6.2));
    const visCount = Math.floor(rangeProgress(local, 4.6, 10.2) * 9.99);

    drawImageCover(
      ctx,
      assets.images.casaUrban,
      0,
      0,
      BASE_W / 2,
      BASE_H,
      lerp(1.12, 1.04, local / 15),
      lerp(-0.02, 0.015, local / 15),
      0,
      (1 - merge * 0.85) * enter,
    );
    drawImageCover(
      ctx,
      assets.images.sidiBennourRural,
      BASE_W / 2,
      0,
      BASE_W / 2,
      BASE_H,
      lerp(1.06, 1.14, local / 15),
      lerp(0.02, -0.015, local / 15),
      0,
      (1 - merge * 0.85) * enter,
    );
    ctx.fillStyle = 'rgba(7, 28, 51, 0.48)';
    ctx.fillRect(0, 0, BASE_W, BASE_H);
    ctx.fillStyle = 'rgba(246,244,239,0.4)';
    ctx.fillRect(BASE_W / 2 - 1, 0, 2, BASE_H * (1 - merge));

    ctx.save();
    ctx.globalAlpha = enter * (1 - merge);
    ctx.textAlign = 'left';
    ctx.fillStyle = TERRACOTTA_SOFT;
    ctx.font = '500 18px "Source Code Pro", monospace';
    ctx.fillText('CASABLANCA · 100 % URBAIN', 68, BASE_H - 106);
    ctx.fillStyle = ALABASTER;
    ctx.font = '600 42px "Crimson Pro", Georgia, serif';
    ctx.fillText('Cœur métropolitain', 68, BASE_H - 56);

    ctx.textAlign = 'right';
    ctx.fillStyle = TEAL_LIGHT;
    ctx.font = '500 18px "Source Code Pro", monospace';
    ctx.fillText('SIDI BENNOUR · 80 % RURAL', BASE_W - 68, BASE_H - 106);
    ctx.fillStyle = ALABASTER;
    ctx.font = '600 42px "Crimson Pro", Georgia, serif';
    ctx.fillText('Plaines agricoles', BASE_W - 68, BASE_H - 56);
    ctx.restore();

    if (mapIn > 0.01) {
      ctx.save();
      ctx.globalAlpha = mapIn;
      const ms = lerp(0.56, 1.0, merge);
      const mw = 1120 * ms;
      const mh = 760 * ms;
      drawMap(ctx, assets, (BASE_W - mw) / 2, (BASE_H - mh) / 2 + 24 * (1 - merge), mw, mh, {
        graticule: merge > 0.25,
        getFill: (id, idx) => {
          if (idx >= visCount) return 'rgba(14, 34, 57, 0.35)';
          const terr = TERRITORIES.find((x) => x.id === id);
          if (terr?.profile === 'metropole') return TERRACOTTA;
          if (terr?.profile === 'couronne') return '#B85E3B';
          if (terr?.profile === 'intermediaire') return '#2A5568';
          return TEAL;
        },
        getAlpha: (_id, idx) => (idx < visCount ? 0.92 : 0.22),
        getStroke: (_id, idx) => (idx < visCount ? ALABASTER : '#354861'),
        getStrokeW: (_id, idx) => (idx < visCount ? 1.6 : 0.9),
      });
      ctx.restore();
    }

    const pIn = easeOutCubic(rangeProgress(local, 6.4, 8.0));
    const pOut = 1 - easeInOutCubic(rangeProgress(local, 12.2, 13.8));
    if (pIn * pOut > 0.01) {
      ctx.save();
      ctx.globalAlpha = pIn * pOut;
      ctx.textAlign = 'center';
      ctx.fillStyle = ALABASTER;
      ctx.font = '600 84px "Crimson Pro", Georgia, serif';
      ctx.fillText('Mais pas une seule réalité.', BASE_W / 2, 148);
      ctx.fillStyle = 'rgba(246,244,239,0.8)';
      ctx.font = '500 18px "Source Code Pro", monospace';
      ctx.fillText('2 PRÉFECTURES · 7 PROVINCES · 7 688 967 HABITANTS (RGPH 2024)', BASE_W / 2, 192);
      ctx.restore();
    }
  } else if (t < 45) {
    const local = t - 27;
    const yearT = easeInOutCubic(rangeProgress(local, 2.2, 13.0));
    const yr = Math.round(lerp(2014, 2024, yearT));
    const pop = lerp(REGION_TOTALS.p14, REGION_TOTALS.p24, yearT);
    const bubbleAppear = easeOutCubic(rangeProgress(local, 1.0, 2.5));
    const hl = rangeProgress(local, 7.2, 9.2);

    ctx.drawImage(assets.gridCanvas, 0, 0);
    ctx.textAlign = 'left';
    ctx.fillStyle = TERRACOTTA_SOFT;
    ctx.font = '500 18px "Source Code Pro", monospace';
    ctx.fillText('UNE DÉCENNIE DE TRANSFORMATION', 84, 118);

    ctx.fillStyle = ALABASTER;
    ctx.font = '600 88px "Crimson Pro", Georgia, serif';
    ctx.fillText('2014', 84, 214);
    ctx.fillStyle = TERRACOTTA;
    ctx.fillText('→', 292, 210);
    ctx.fillStyle = TERRACOTTA_SOFT;
    ctx.fillText(String(yr), 368, 214);

    ctx.fillStyle = 'rgba(246,244,239,0.16)';
    ctx.fillRect(84, 260, 480, 1.5);

    ctx.fillStyle = MUTED;
    ctx.font = '500 16px "Source Code Pro", monospace';
    ctx.fillText('POPULATION LÉGALE · CASABLANCA-SETTAT', 84, 306);
    ctx.fillStyle = ALABASTER;
    ctx.font = '600 66px "Source Code Pro", monospace';
    ctx.fillText(formatFrInt(pop), 84, 384);
    ctx.fillStyle = BODY_LIGHT;
    ctx.font = '400 22px Lato, sans-serif';
    ctx.fillText(
      `+${formatFrInt(REGION_TOTALS.delta * yearT)} habitants · +${formatFrDec(REGION_TOTALS.growthPct * yearT)} %`,
      84,
      424,
    );

    if (hl > 0.01) {
      ctx.save();
      ctx.globalAlpha = hl;
      ctx.fillStyle = 'rgba(246,244,239,0.16)';
      ctx.fillRect(84, 670, 480, 1.5);
      const rows = [
        ['Nouaceur', '+101,5 % (+338 720)', TERRACOTTA_SOFT],
        ['Médiouna', '+100,2 % (+173 107)', TERRACOTTA_SOFT],
        ['Casablanca (préf.)', '−4,2 % (−141 782)', TEAL_LIGHT],
        ['Sidi Bennour', '−0,1 % (−518)', MUTED],
      ];
      rows.forEach(([label, val, col], i) => {
        ctx.textAlign = 'left';
        ctx.fillStyle = ALABASTER;
        ctx.font = '500 22px Lato, sans-serif';
        ctx.fillText(label, 84, 720 + i * 52);
        ctx.textAlign = 'right';
        ctx.fillStyle = col;
        ctx.font = '600 22px "Source Code Pro", monospace';
        ctx.fillText(val, 564, 720 + i * 52);
      });
      ctx.textAlign = 'left';
      ctx.fillStyle = MUTED;
      ctx.font = '400 15px "Source Code Pro", monospace';
      ctx.fillText('SOURCE · HCP, RGPH 2014 & 2024', 84, 962);
      ctx.restore();
    }

    drawMap(ctx, assets, 640, 74, 1180, 860, {
      graticule: true,
      getFill: (id) => {
        if ((id === 'nouaceur' || id === 'mediouna') && yearT > 0.35) return 'rgba(212,91,44,0.34)';
        if (id === 'casablanca' && yearT > 0.35) return 'rgba(29,107,104,0.34)';
        return '#152942';
      },
      getStroke: (id) => (id === 'nouaceur' || id === 'mediouna' ? TERRACOTTA_SOFT : '#354861'),
      getStrokeW: (id) => (id === 'nouaceur' || id === 'mediouna' ? 2.0 : 1.1),
      bubble: (id) => {
        const terr = TERRITORIES.find((x) => x.id === id)!;
        const popNow = lerp(terr.p14, terr.p24, yearT);
        const r = Math.sqrt(popNow / 3359818) * 58 * bubbleAppear;
        const col =
          id === 'nouaceur' || id === 'mediouna'
            ? TERRACOTTA
            : terr.delta < 0
              ? TEAL
              : '#2E5678';
        return {
          r,
          color: col,
          label:
            id === 'casablanca' || yearT > 0.55
              ? popNow >= 1000000
                ? `${formatFrDec(popNow / 1000000, 2)} M`
                : `${Math.round(popNow / 1000)} k`
              : undefined,
        };
      },
      label: (id) => {
        if (local < 2.0 || !['casablanca', 'nouaceur', 'mediouna', 'eljadida', 'settat', 'sidibennour'].includes(id)) {
          return null;
        }
        const terr = TERRITORIES.find((x) => x.id === id)!;
        const pctNow = terr.growthPct * yearT;
        return {
          title: terr.shortName,
          metric: `${pctNow > 0 ? '+' : ''}${formatFrDec(pctNow, 1).replace('-', '−')} %`,
        };
      },
    });

    ctx.fillStyle = ALABASTER;
    ctx.font = '500 18px "Source Code Pro", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('2014', 656, BASE_H - 56);
    ctx.fillStyle = 'rgba(246,244,239,0.22)';
    ctx.fillRect(722, BASE_H - 63, 1020, 2);
    ctx.fillStyle = TERRACOTTA;
    ctx.fillRect(722, BASE_H - 64, 1020 * yearT, 4);
    ctx.fillStyle = TERRACOTTA_SOFT;
    ctx.textAlign = 'right';
    ctx.fillText('2024', 1824, BASE_H - 56);
  } else if (t < 70) {
    const local = t - 45;
    ctx.fillStyle = NAVY;
    ctx.fillRect(0, 0, BASE_W, BASE_H);
    ctx.drawImage(assets.gridCanvas, 0, 0);

    if (local < 3.0) {
      const a = easeOutCubic(rangeProgress(local, 0, 0.9)) * (1 - easeInOutCubic(rangeProgress(local, 2.3, 3.0)));
      ctx.save();
      ctx.globalAlpha = a;
      ctx.textAlign = 'center';
      ctx.fillStyle = TERRACOTTA_SOFT;
      ctx.font = '500 20px "Source Code Pro", monospace';
      ctx.fillText('L’ENQUÊTE TERRITORIALE', BASE_W / 2, BASE_H / 2 - 64);
      ctx.fillStyle = ALABASTER;
      ctx.font = '600 94px "Crimson Pro", Georgia, serif';
      ctx.fillText('Sept dimensions. Une même région.', BASE_W / 2, BASE_H / 2 + 34);
      ctx.restore();
    } else {
      const seqLen = 3.1;
      const idx = Math.max(0, Math.min(6, Math.floor((local - 2.8) / seqLen)));
      const subT = Math.max(0, local - 2.8 - idx * seqLen);
      const dim = DIMENSIONS[idx];
      const barGrow = easeOutCubic(rangeProgress(subT, 0.2, 1.35));

      if (dim.id === 'urbanisation') {
        drawImageCover(ctx, assets.images.nouaceurPeriphery, BASE_W * 0.44, 0, BASE_W * 0.56, BASE_H, lerp(1.08, 1.01, subT / seqLen), 0, 0, 0.9);
        const grad = ctx.createLinearGradient(BASE_W * 0.44, 0, BASE_W * 0.78, 0);
        grad.addColorStop(0, NAVY);
        grad.addColorStop(1, 'rgba(14,34,57,0.18)');
        ctx.fillStyle = grad;
        ctx.fillRect(BASE_W * 0.44, 0, BASE_W * 0.56, BASE_H);
      } else if (dim.id === 'education') {
        drawImageCover(ctx, assets.images.classroomEdu, BASE_W * 0.44, 0, BASE_W * 0.56, BASE_H, lerp(1.06, 1.0, subT / seqLen), 0, 0, 0.9);
        const grad = ctx.createLinearGradient(BASE_W * 0.44, 0, BASE_W * 0.78, 0);
        grad.addColorStop(0, NAVY);
        grad.addColorStop(1, 'rgba(14,34,57,0.18)');
        ctx.fillStyle = grad;
        ctx.fillRect(BASE_W * 0.44, 0, BASE_W * 0.56, BASE_H);
      }

      ctx.save();
      ctx.fillStyle = 'rgba(246,244,239,0.16)';
      ctx.fillRect(84, 96, BASE_W - 168, 1.5);
      let rx = 84;
      DIMENSIONS.forEach((d, i) => {
        ctx.globalAlpha = i === idx ? 1 : i < idx ? 0.52 : 0.28;
        ctx.textAlign = 'left';
        ctx.fillStyle = i === idx ? TERRACOTTA_SOFT : ALABASTER;
        ctx.font = '600 16px "Source Code Pro", monospace';
        ctx.fillText(d.index, rx, 74);
        ctx.fillStyle = ALABASTER;
        ctx.font = '500 17px Lato, sans-serif';
        ctx.fillText(d.name, rx + 32, 74);
        rx += Math.max(150, ctx.measureText(d.name).width + 78);
      });
      ctx.globalAlpha = 0.85;
      ctx.textAlign = 'right';
      ctx.fillStyle = MUTED;
      ctx.font = '500 16px "Source Code Pro", monospace';
      ctx.fillText(`0${idx + 1} / 07`, BASE_W - 84, 74);
      ctx.restore();

      ctx.textAlign = 'left';
      ctx.fillStyle = MUTED;
      ctx.font = '500 19px "Source Code Pro", monospace';
      ctx.fillText(`${dim.index} · DIMENSION`, 84, 290);
      ctx.fillStyle = ALABASTER;
      ctx.font = '600 92px "Crimson Pro", Georgia, serif';
      ctx.fillText(dim.name, 84, 386);
      ctx.fillStyle = 'rgba(246,244,239,0.18)';
      ctx.fillRect(84, 434, 740, 1.5);
      ctx.fillStyle = dim.accent;
      ctx.font = '600 112px "Source Code Pro", monospace';
      ctx.fillText(dim.stat, 84, 566);
      ctx.fillStyle = ALABASTER;
      ctx.font = '600 32px Lato, sans-serif';
      ctx.fillText(dim.unit, 84, 624);
      ctx.fillStyle = BODY_LIGHT;
      ctx.font = '400 26px Lato, sans-serif';
      drawWrappedText(ctx, dim.subline, 84, 692, 740, 38, 'left');
      ctx.fillStyle = MUTED;
      ctx.font = '400 17px "Source Code Pro", monospace';
      ctx.fillText(`SOURCE · ${dim.source}`, 84, 836);

      if (dim.id === 'demographie') {
        drawMap(ctx, assets, 1020, 180, 800, 720, {
          getFill: (id) =>
            id === 'nouaceur' || id === 'mediouna'
              ? TERRACOTTA
              : id === 'casablanca'
                ? TEAL
                : '#1F3149',
          bubble: (id) => {
            const terr = TERRITORIES.find((x) => x.id === id)!;
            return {
              r: Math.sqrt(terr.p24 / 3218036) * 48 * barGrow,
              color: terr.delta > 150000 ? TERRACOTTA : terr.delta < 0 ? TEAL : '#3E6B8E',
            };
          },
        });
      } else if (dim.id === 'menages') {
        const startX = 1120;
        const startY = 300;
        for (let i = 0; i < 40; i++) {
          const col = i % 10;
          const row = Math.floor(i / 10);
          const isNew = i >= 31;
          ctx.fillStyle = isNew ? TERRACOTTA : TEAL;
          ctx.globalAlpha = rangeProgress(subT, i * 0.02, i * 0.02 + 0.4) * (isNew ? 0.95 : 0.72);
          ctx.fillRect(startX + col * 62, startY + row * 62, 48, 48);
        }
        ctx.globalAlpha = 1;
        ctx.fillStyle = TEAL_LIGHT;
        ctx.font = '500 20px "Source Code Pro", monospace';
        ctx.fillText('2014 : 1 559 404 ménages', 1120, 610);
        ctx.fillStyle = TERRACOTTA_SOFT;
        ctx.fillText('2024 : 2 021 032 (+29,6 %)', 1120, 648);
      } else {
        const boxX = 1100;
        const boxY = dim.id === 'urbanisation' || dim.id === 'education' ? 660 : 340;
        const boxW = 700;
        const bars =
          dim.id === 'urbanisation'
            ? [
                { l: 'Casablanca-Settat', v: 73.3, m: 100, c: TERRACOTTA, s: '73,3 %' },
                { l: 'Moyenne Maroc', v: 62.8, m: 100, c: TEAL_LIGHT, s: '62,8 %' },
              ]
            : dim.id === 'education'
              ? [
                  { l: 'Milieu urbain', v: 86.2, m: 100, c: TEAL_LIGHT, s: '86,2 %' },
                  { l: 'Ensemble région', v: 80.4, m: 100, c: ALABASTER, s: '80,4 %' },
                  { l: 'Milieu rural', v: 63.7, m: 100, c: TERRACOTTA, s: '63,7 %' },
                ]
              : dim.id === 'sante'
                ? [
                    { l: 'Nouaceur (périphérie)', v: 32015, m: 35000, c: TERRACOTTA, s: '32 015' },
                    { l: 'Casablanca (préf.)', v: 30648, m: 35000, c: TERRACOTTA_SOFT, s: '30 648' },
                    { l: 'Moyenne régionale', v: 20614, m: 35000, c: MUTED, s: '20 614' },
                    { l: 'Moyenne Maroc', v: 12016, m: 35000, c: TEAL_LIGHT, s: '12 016' },
                  ]
                : dim.id === 'emploi'
                  ? [
                      { l: 'Chômage des 15–24 ans', v: 42.9, m: 50, c: TERRACOTTA, s: '42,9 %' },
                      { l: 'Chômage urbain', v: 17.5, m: 50, c: TERRACOTTA_SOFT, s: '17,5 %' },
                      { l: 'Chômage régional (enquête)', v: 15.0, m: 50, c: ALABASTER, s: '15,0 %' },
                      { l: 'Chômage rural', v: 6.7, m: 50, c: TEAL_LIGHT, s: '6,7 %' },
                    ]
                  : [
                      { l: 'Habitat insalubre urbain (région)', v: 7.6, m: 12, c: TERRACOTTA, s: '7,6 %' },
                      { l: 'Habitat insalubre urbain (Maroc)', v: 3.3, m: 12, c: TEAL_LIGHT, s: '3,3 %' },
                      { l: 'Pauvreté multidim. rurale (2024)', v: 9.9, m: 12, c: TERRACOTTA_SOFT, s: '9,9 %' },
                      { l: 'Pauvreté multidim. urbaine (2024)', v: 2.3, m: 12, c: ALABASTER, s: '2,3 %' },
                    ];

        if (dim.id === 'urbanisation' || dim.id === 'education') {
          ctx.fillStyle = 'rgba(7,28,51,0.86)';
          ctx.fillRect(boxX - 36, boxY - 40, boxW + 72, bars.length * 74 + 68);
          ctx.strokeStyle = 'rgba(246,244,239,0.18)';
          ctx.strokeRect(boxX - 36, boxY - 40, boxW + 72, bars.length * 74 + 68);
        }

        bars.forEach((b, i) => {
          const by = boxY + i * 74;
          ctx.textAlign = 'left';
          ctx.fillStyle = ALABASTER;
          ctx.font = '500 22px Lato, sans-serif';
          ctx.fillText(b.l, boxX, by);
          ctx.textAlign = 'right';
          ctx.font = '600 22px "Source Code Pro", monospace';
          ctx.fillText(b.s, boxX + boxW, by);
          ctx.fillStyle = 'rgba(246,244,239,0.14)';
          ctx.fillRect(boxX, by + 16, boxW, 12);
          ctx.fillStyle = b.c;
          ctx.fillRect(boxX, by + 16, boxW * (b.v / b.m) * barGrow, 12);
        });
      }
    }
  } else if (t < 95) {
    const local = t - 70;
    const phase = local < 9.8 ? 0 : local < 17.2 ? 1 : 2;
    const pStart = phase === 0 ? 2.8 : phase === 1 ? 9.8 : 17.2;
    const barGrow = easeOutCubic(rangeProgress(local - pStart, 0.2, 1.5));
    const lift = easeInOutCubic(rangeProgress(local, 2.2, 3.2));

    ctx.drawImage(assets.gridCanvas, 0, 0);
    ctx.save();
    ctx.textAlign = 'center';
    const ty = lerp(BASE_H / 2, 118, lift);
    ctx.fillStyle = TERRACOTTA_SOFT;
    ctx.font = `500 ${Math.round(lerp(22, 16, lift))}px "Source Code Pro", monospace`;
    ctx.fillText('LA RÉVÉLATION', BASE_W / 2, ty - lerp(56, 40, lift));
    ctx.fillStyle = ALABASTER;
    ctx.font = `600 ${Math.round(lerp(88, 60, lift))}px "Crimson Pro", Georgia, serif`;
    ctx.fillText('La moyenne ne raconte pas toute l’histoire.', BASE_W / 2, ty + lerp(28, 12, lift));
    ctx.restore();

    if (local >= 2.6) {
      drawMap(ctx, assets, 64, 210, 920, 760, {
        graticule: true,
        getFill: (id) => {
          const terr = TERRITORIES.find((x) => x.id === id)!;
          if (phase === 0) return terr.growthPct > 80 ? TERRACOTTA : terr.growthPct < 0 ? TEAL : '#27445C';
          if (phase === 1) return terr.med10k24 >= 15 ? TEAL_LIGHT : terr.med10k24 < 3.5 ? TERRACOTTA : '#2B4C66';
          if (id === 'casablanca') return TEAL;
          if (id === 'sidibennour') return TERRACOTTA;
          return id === 'nouaceur' ? '#3E6B8E' : '#213B56';
        },
        getAlpha: (id) => (['casablanca', 'nouaceur', 'sidibennour'].includes(id) ? 0.96 : 0.44),
        getStroke: (id) => (['casablanca', 'nouaceur', 'sidibennour'].includes(id) ? ALABASTER : '#354861'),
        getStrokeW: (id) => (['casablanca', 'nouaceur', 'sidibennour'].includes(id) ? 2.4 : 1.0),
        label: (id) => {
          if (!['casablanca', 'nouaceur', 'sidibennour'].includes(id)) return null;
          const terr = TERRITORIES.find((x) => x.id === id)!;
          if (phase === 0) {
            return {
              title: terr.shortName,
              metric: `${terr.growthPct > 0 ? '+' : ''}${formatFrDec(terr.growthPct, 1).replace('-', '−')} %`,
            };
          }
          if (phase === 1) {
            return { title: terr.shortName, metric: `${formatFrDec(terr.med10k24, 2)} / 10k` };
          }
          return { title: terr.shortName, metric: `${formatFrDec(terr.illitCommuneRef24, 1)} % analph.*` };
        },
      });

      const meta =
        phase === 0
          ? {
              kicker: 'INDICATEUR 01 · CROISSANCE DÉMOGRAPHIQUE (2014–2024)',
              avgL: 'Moyenne régionale',
              avgV: '+12,1 %',
              src: 'HCP · RGPH 2014 & 2024 (provinces & préfectures)',
              rows: [
                { n: 'Casablanca', d: 'Cœur métropolitain · −141 782 hab.', v: '−4,2 %', p: 4.2, m: 110, c: TEAL_LIGHT },
                { n: 'Nouaceur', d: 'Couronne périurbaine · +338 720 hab.', v: '+101,5 %', p: 101.5, m: 110, c: TERRACOTTA },
                { n: 'Sidi Bennour', d: 'Plaine rurale · −518 hab.', v: '−0,1 %', p: 1.5, m: 110, c: MUTED },
              ],
            }
          : phase === 1
            ? {
                kicker: 'INDICATEUR 02 · MÉDECINS POUR 10 000 HABITANTS (2024)',
                avgL: 'Moyenne nationale (Maroc)',
                avgV: '8,64 / 10k',
                src: 'MSPS · Carte sanitaire 2024 (Anfa 116,8 vs Ben M’sick 6,2)',
                rows: [
                  { n: 'Casablanca', d: '111 cliniques privées · 64 % secteur privé', v: '22,50', p: 22.5, m: 25, c: TEAL_LIGHT },
                  { n: 'Nouaceur', d: '0,89 lit public / 10k · 32 015 hab. / ESSP', v: '4,33', p: 4.33, m: 25, c: TERRACOTTA_SOFT },
                  { n: 'Sidi Bennour', d: '2 cliniques privées · 8,3× moins qu’à Casablanca', v: '2,72', p: 2.72, m: 25, c: TERRACOTTA },
                ],
              }
            : {
                kicker: 'INDICATEUR 03 · ANALPHABÉTISME (COMMUNES DE RÉF., 2024)',
                avgL: 'Analphabétisme régional (10 ans +)',
                avgV: '19,6 %',
                src: 'HCP · RGPH 2024 (communes de réf., 10 ans +) & ODD 2025',
                rows: [
                  { n: 'Casablanca', d: 'Pauvr. multidim. prov. 2024 : 2,0 %', v: '12,3 %', p: 12.3, m: 25, c: TEAL_LIGHT },
                  { n: 'Nouaceur', d: 'Scolarisation 6–11 ans : 96,8 %', v: '13,2 %', p: 13.2, m: 25, c: TERRACOTTA_SOFT },
                  { n: 'Sidi Bennour', d: 'Pauvr. multidim. prov. 2024 : 11,7 %', v: '21,6 %', p: 21.6, m: 25, c: TERRACOTTA },
                ],
              };

      const rx = 1040;
      const rw = 780;
      ctx.textAlign = 'left';
      ctx.fillStyle = TERRACOTTA_SOFT;
      ctx.font = '500 18px "Source Code Pro", monospace';
      ctx.fillText(meta.kicker, rx, 310);

      ctx.fillStyle = 'rgba(246,244,239,0.18)';
      ctx.fillRect(rx, 336, rw, 1.5);
      ctx.fillStyle = BODY_LIGHT;
      ctx.font = '400 24px Lato, sans-serif';
      ctx.fillText(meta.avgL, rx, 384);
      ctx.textAlign = 'right';
      ctx.fillStyle = ALABASTER;
      ctx.font = '600 32px "Source Code Pro", monospace';
      ctx.fillText(meta.avgV, rx + rw, 386);
      ctx.fillStyle = 'rgba(246,244,239,0.18)';
      ctx.fillRect(rx, 412, rw, 1.5);

      meta.rows.forEach((r, i) => {
        const ry = 492 + i * 138;
        ctx.textAlign = 'left';
        ctx.fillStyle = ALABASTER;
        ctx.font = '600 38px "Crimson Pro", Georgia, serif';
        ctx.fillText(r.n, rx, ry);
        ctx.textAlign = 'right';
        ctx.fillStyle = r.c;
        ctx.font = '600 38px "Source Code Pro", monospace';
        ctx.fillText(r.v, rx + rw, ry);
        ctx.fillStyle = 'rgba(246,244,239,0.12)';
        ctx.fillRect(rx, ry + 18, rw, 14);
        ctx.fillStyle = r.c;
        ctx.fillRect(rx, ry + 18, rw * (r.p / r.m) * barGrow, 14);
        ctx.textAlign = 'left';
        ctx.fillStyle = MUTED;
        ctx.font = '400 19px "Source Code Pro", monospace';
        ctx.fillText(r.d, rx, ry + 62);
      });

      ctx.textAlign = 'left';
      ctx.fillStyle = MUTED;
      ctx.font = '400 16px "Source Code Pro", monospace';
      ctx.fillText(`SOURCE · ${meta.src}`, rx, 946);
    }
  } else if (t < 112) {
    const local = t - 95;
    const splitOut = 1 - easeInOutCubic(rangeProgress(local, 3.8, 7.6));
    const roadIn = easeInOutCubic(rangeProgress(local, 3.2, 7.0));
    const darken = easeInOutCubic(rangeProgress(local, 14.8, 17.0));

    drawImageCover(ctx, assets.images.coastRoad, 0, 0, BASE_W, BASE_H, lerp(1.1, 1.01, local / 17), 0, 0, roadIn);
    if (splitOut > 0.01) {
      drawImageCover(ctx, assets.images.casaUrban, 0, 0, BASE_W / 2, BASE_H, 1.03, 0, 0, splitOut);
      drawImageCover(ctx, assets.images.sidiBennourRural, BASE_W / 2, 0, BASE_W / 2, BASE_H, 1.04, 0, 0, splitOut);
    }
    ctx.fillStyle = 'rgba(7,28,51,0.52)';
    ctx.fillRect(0, 0, BASE_W, BASE_H);

    const l1 = easeOutCubic(rangeProgress(local, 1.4, 3.0)) * (1 - easeInOutCubic(rangeProgress(local, 7.4, 8.8)));
    const l2 = easeOutCubic(rangeProgress(local, 8.2, 9.8)) * (1 - easeInOutCubic(rangeProgress(local, 14.8, 16.4)));

    if (l1 > 0.01) {
      ctx.save();
      ctx.globalAlpha = l1;
      ctx.fillStyle = ALABASTER;
      ctx.font = '500 72px "Crimson Pro", Georgia, serif';
      drawWrappedText(
        ctx,
        'Comprendre un territoire, ce n’est pas seulement mesurer sa croissance.',
        BASE_W / 2,
        BASE_H / 2 - 20,
        1360,
        92,
        'center',
      );
      ctx.restore();
    }
    if (l2 > 0.01) {
      ctx.save();
      ctx.globalAlpha = l2;
      ctx.fillStyle = TERRACOTTA;
      ctx.fillRect(BASE_W / 2 - 54 * l2, BASE_H / 2 - 110, 108 * l2, 3);
      ctx.fillStyle = ALABASTER;
      ctx.font = 'italic 500 76px "Crimson Pro", Georgia, serif';
      drawWrappedText(
        ctx,
        'C’est comprendre comment cette croissance se répartit.',
        BASE_W / 2,
        BASE_H / 2 - 10,
        1360,
        96,
        'center',
      );
      ctx.restore();
    }

    if (darken > 0.01) {
      ctx.fillStyle = `rgba(7,28,51,${darken})`;
      ctx.fillRect(0, 0, BASE_W, BASE_H);
    }
  } else {
    const local = t - 112;
    ctx.drawImage(assets.gridCanvas, 0, 0);
    const logoIn = easeOutCubic(rangeProgress(local, 0.55, 2.2));
    const wordIn = easeOutCubic(rangeProgress(local, 1.8, 3.0));
    const tagIn = easeOutCubic(rangeProgress(local, 2.9, 4.1));
    const metaIn = easeOutCubic(rangeProgress(local, 3.7, 4.7));

    if (assets.logo) {
      ctx.save();
      ctx.globalAlpha = logoIn;
      ctx.drawImage(assets.logo, BASE_W / 2 - 84, BASE_H / 2 - 230, 168, 168);
      ctx.restore();
    }

    ctx.save();
    ctx.textAlign = 'center';
    ctx.globalAlpha = wordIn;
    ctx.fillStyle = ALABASTER;
    ctx.font = '600 108px "Crimson Pro", Georgia, serif';
    ctx.fillText('ENTRE-DEUX', BASE_W / 2, BASE_H / 2 + 44);
    ctx.fillStyle = TERRACOTTA_SOFT;
    ctx.font = '500 22px "Source Code Pro", monospace';
    ctx.fillText('ATLAS TERRITORIAL · CASABLANCA-SETTAT', BASE_W / 2, BASE_H / 2 + 96);

    ctx.globalAlpha = tagIn;
    ctx.fillStyle = 'rgba(246,244,239,0.28)';
    ctx.fillRect(BASE_W / 2 - 72 * tagIn, BASE_H / 2 + 138, 144 * tagIn, 1.5);
    ctx.fillStyle = ALABASTER;
    ctx.font = 'italic 500 44px "Crimson Pro", Georgia, serif';
    ctx.fillText('« Une région. Des réalités qui ne se ressemblent pas. »', BASE_W / 2, BASE_H / 2 + 206);

    ctx.globalAlpha = metaIn * 0.8;
    ctx.fillStyle = MUTED;
    ctx.font = '400 18px "Source Code Pro", monospace';
    ctx.fillText('DONNÉES HCP & MSPS · 2014–2024 · moohaaamed.github.io/Entre_Deux', BASE_W / 2, BASE_H / 2 + 276);
    ctx.restore();
  }
}

export interface ExportOptions {
  durationSec: number; // 120 full film, 30 quick preview
  resolution: '1080p' | '720p';
  fps?: number;
  onProgress: (info: {
    phase: 'audio' | 'video' | 'mux';
    currentFrame: number;
    totalFrames: number;
    etaSec: number;
  }) => void;
  signal: AbortSignal;
}

export interface ExportResult {
  blob: Blob;
  url: string;
  filename: string;
  hasAudio: boolean;
  audioCodecLabel: string;
}

export function isWebCodecsMp4Supported(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof VideoEncoder !== 'undefined' &&
    typeof VideoFrame !== 'undefined'
  );
}

async function pickSupportedVideoConfig(width: number, height: number, fps: number): Promise<VideoEncoderConfig> {
  const bitrate = width >= 1920 ? 8_000_000 : 4_200_000;
  const codecs = [
    'avc1.640028', // H.264 High Profile L4.0
    'avc1.4d0028', // H.264 Main Profile L4.0
    'avc1.420028', // H.264 Baseline L4.0
    'avc1.42001f', // H.264 Baseline L3.1
  ];
  for (const codec of codecs) {
    const cfg: VideoEncoderConfig = {
      codec,
      width,
      height,
      bitrate,
      framerate: fps,
      latencyMode: 'quality',
    };
    try {
      const res = await VideoEncoder.isConfigSupported(cfg);
      if (res.supported) return res.config ?? cfg;
    } catch {
      // try next profile
    }
  }
  throw new Error('Encodeur H.264 indisponible dans ce navigateur (essayez Chrome ou Edge récent).');
}

async function pickSupportedAudioConfig(): Promise<{
  muxCodec: 'aac' | 'opus';
  config: AudioEncoderConfig;
  label: string;
} | null> {
  if (typeof AudioEncoder === 'undefined' || typeof AudioData === 'undefined') return null;

  const candidates: Array<{ muxCodec: 'aac' | 'opus'; codec: string; label: string }> = [
    { muxCodec: 'aac', codec: 'mp4a.40.2', label: 'AAC 192 kbps' },
    { muxCodec: 'opus', codec: 'opus', label: 'Opus 160 kbps' },
  ];

  for (const c of candidates) {
    const cfg: AudioEncoderConfig = {
      codec: c.codec,
      sampleRate: 48000,
      numberOfChannels: 2,
      bitrate: c.muxCodec === 'aac' ? 192_000 : 160_000,
    };
    try {
      const res = await AudioEncoder.isConfigSupported(cfg);
      if (res.supported) return { muxCodec: c.muxCodec, config: res.config ?? cfg, label: c.label };
    } catch {
      // continue
    }
  }
  return null;
}

export async function exportFilmToMp4({
  durationSec,
  resolution,
  fps = 30,
  onProgress,
  signal,
}: ExportOptions): Promise<ExportResult> {
  if (!isWebCodecsMp4Supported()) {
    throw new Error(
      'L’export MP4 image par image nécessite WebCodecs (utilisez Chrome, Edge ou Safari récent).',
    );
  }

  const totalSec = Math.min(FILM_DURATION, Math.max(5, durationSec));
  const width = resolution === '1080p' ? 1920 : 1280;
  const height = resolution === '1080p' ? 1080 : 720;
  const totalFrames = Math.round(totalSec * fps);

  const [assets, videoConfig, audioSpec] = await Promise.all([
    preloadAssets(),
    pickSupportedVideoConfig(width, height, fps),
    pickSupportedAudioConfig(),
  ]);

  if (signal.aborted) throw new Error('Export annulé.');

  const target = new ArrayBufferTarget();
  const muxer = new Muxer({
    target,
    video: {
      codec: 'avc',
      width,
      height,
    },
    ...(audioSpec
      ? {
          audio: {
            codec: audioSpec.muxCodec,
            numberOfChannels: 2,
            sampleRate: 48000,
          },
        }
      : {}),
    fastStart: 'in-memory',
  });

  // 1. Offline soundtrack render + encode (fast, zero real-time drift)
  if (audioSpec) {
    onProgress({ phase: 'audio', currentFrame: 0, totalFrames, etaSec: 0 });
    const audioBuffer = await renderSoundtrackOffline(totalSec, 48000);
    if (signal.aborted) throw new Error('Export annulé.');

    let audioErr: Error | null = null;
    const audioEncoder = new AudioEncoder({
      output: (chunk, meta) => muxer.addAudioChunk(chunk, meta),
      error: (err) => {
        audioErr = err instanceof Error ? err : new Error(String(err));
      },
    });
    audioEncoder.configure(audioSpec.config);

    const chunkSamples = 1024;
    const ch0 = audioBuffer.getChannelData(0);
    const ch1 = audioBuffer.numberOfChannels > 1 ? audioBuffer.getChannelData(1) : ch0;

    for (let offset = 0; offset < audioBuffer.length; offset += chunkSamples) {
      if (signal.aborted) {
        audioEncoder.close();
        throw new Error('Export annulé.');
      }
      if (audioErr) {
        audioEncoder.close();
        throw audioErr;
      }
      const frames = Math.min(chunkSamples, audioBuffer.length - offset);
      const planar = new Float32Array(frames * 2);
      planar.set(ch0.subarray(offset, offset + frames), 0);
      planar.set(ch1.subarray(offset, offset + frames), frames);

      const ad = new AudioData({
        format: 'f32-planar',
        sampleRate: 48000,
        numberOfFrames: frames,
        numberOfChannels: 2,
        timestamp: Math.round((offset / 48000) * 1_000_000),
        data: planar,
      });
      audioEncoder.encode(ad);
      ad.close();

      while (audioEncoder.encodeQueueSize > 16) {
        await new Promise((r) => setTimeout(r, 2));
      }
    }

    await audioEncoder.flush();
    audioEncoder.close();
  }

  // 2. Frame-by-frame constant-frame-rate H.264 video encode
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) throw new Error('Contexte Canvas 2D indisponible.');

  const scaleFactor = width / BASE_W;
  let videoErr: Error | null = null;
  const videoEncoder = new VideoEncoder({
    output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
    error: (err) => {
      videoErr = err instanceof Error ? err : new Error(String(err));
    },
  });
  videoEncoder.configure(videoConfig);

  const startMs = performance.now();
  const frameDurationUs = Math.round(1_000_000 / fps);

  for (let i = 0; i < totalFrames; i++) {
    if (signal.aborted) {
      try {
        videoEncoder.close();
      } catch {
        // ignore
      }
      throw new Error('Export annulé.');
    }
    if (videoErr) {
      try {
        videoEncoder.close();
      } catch {
        // ignore
      }
      throw videoErr;
    }

    const t = i / fps;
    ctx.save();
    ctx.setTransform(scaleFactor, 0, 0, scaleFactor, 0, 0);
    renderLogicalFrame(ctx, t, assets);
    ctx.restore();

    const timestampUs = Math.round((i / fps) * 1_000_000);
    const frame = new VideoFrame(canvas, {
      timestamp: timestampUs,
      duration: frameDurationUs,
    });
    videoEncoder.encode(frame, { keyFrame: i % (fps * 2) === 0 });
    frame.close();

    // Backpressure + UI yield so browser stays responsive and never drops a frame
    if (videoEncoder.encodeQueueSize > 6) {
      while (videoEncoder.encodeQueueSize > 4) {
        await new Promise((r) => setTimeout(r, 4));
      }
    } else if (i % 2 === 0) {
      await new Promise((r) => setTimeout(r, 0));
    }

    if (i % 3 === 0 || i === totalFrames - 1) {
      const elapsedSec = (performance.now() - startMs) / 1000;
      const done = i + 1;
      const rate = done / Math.max(0.05, elapsedSec);
      const etaSec = Math.max(0, (totalFrames - done) / rate);
      onProgress({ phase: 'video', currentFrame: done, totalFrames, etaSec });
    }
  }

  onProgress({ phase: 'mux', currentFrame: totalFrames, totalFrames, etaSec: 0 });
  await videoEncoder.flush();
  videoEncoder.close();
  muxer.finalize();

  const blob = new Blob([target.buffer], { type: 'video/mp4' });
  const url = URL.createObjectURL(blob);
  const label = totalSec >= FILM_DURATION ? 'complet' : `${Math.round(totalSec)}s`;
  const filename = `ENTRE-DEUX-Casablanca-Settat-${resolution}-${label}.mp4`;

  return {
    blob,
    url,
    filename,
    hasAudio: Boolean(audioSpec),
    audioCodecLabel: audioSpec ? audioSpec.label : 'Vidéo seule',
  };
}
