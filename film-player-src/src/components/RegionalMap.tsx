import { MAP_VIEWBOX, TERRITORY_PATHS } from '../data/mapPaths';
import { TERRITORIES, type TerritoryData } from '../data/atlasData';

export type BubbleData = {
  value: number; // radius in SVG units
  color: string;
  opacity?: number;
  label?: string;
  sublabel?: string;
};

interface RegionalMapProps {
  className?: string;
  getFill?: (t: TerritoryData, index: number) => string;
  getStroke?: (t: TerritoryData, index: number) => string;
  getStrokeWidth?: (t: TerritoryData, index: number) => number;
  getOpacity?: (t: TerritoryData, index: number) => number;
  getBubble?: (t: TerritoryData, index: number) => BubbleData | null;
  showLabels?: (t: TerritoryData, index: number) => boolean;
  labelContent?: (t: TerritoryData) => { title: string; metric?: string };
  showGraticule?: boolean;
  outlineOnlyProgress?: number; // 0..1 stroke draw for opening scene
  focusIds?: string[];
  labelColor?: string;
  metricColor?: string;
  coastlineAccent?: boolean;
}

export function RegionalMap({
  className = '',
  getFill,
  getStroke,
  getStrokeWidth,
  getOpacity,
  getBubble,
  showLabels,
  labelContent,
  showGraticule = false,
  outlineOnlyProgress,
  focusIds,
  labelColor = '#F6F4EF',
  metricColor = '#F2AC8C',
  coastlineAccent = false,
}: RegionalMapProps) {
  return (
    <svg
      viewBox={`0 0 ${MAP_VIEWBOX.width} ${MAP_VIEWBOX.height}`}
      className={className}
      role="img"
      aria-label="Carte administrative des neuf préfectures et provinces de Casablanca-Settat"
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <filter id="ed-focus-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {showGraticule && (
        <g opacity="0.18" stroke="#9AACCA" strokeWidth="0.7" strokeDasharray="3 5">
          {[120, 260, 400, 540, 680, 820].map((x) => (
            <line key={`vx-${x}`} x1={x} y1={0} x2={x} y2={MAP_VIEWBOX.height} />
          ))}
          {[100, 220, 340, 460, 580].map((y) => (
            <line key={`hy-${y}`} x1={0} y1={y} x2={MAP_VIEWBOX.width} y2={y} />
          ))}
        </g>
      )}

      {/* Subtle Atlantic Ocean indication along NW coast */}
      {showGraticule && (
        <text
          x="196"
          y="196"
          fill="#9AACCA"
          opacity="0.48"
          fontSize="13"
          letterSpacing="3.2"
          fontFamily="Source Code Pro, monospace"
          transform="rotate(-26 196 196)"
        >
          OCÉAN ATLANTIQUE
        </text>
      )}

      {/* Territorial polygons */}
      <g>
        {TERRITORIES.map((t, idx) => {
          const geom = TERRITORY_PATHS[t.id];
          if (!geom) return null;
          const isFocused = focusIds ? focusIds.includes(t.id) : false;
          const fill = getFill ? getFill(t, idx) : '#1F3149';
          const stroke = getStroke
            ? getStroke(t, idx)
            : isFocused
              ? '#F6F4EF'
              : '#354861';
          const strokeWidth = getStrokeWidth
            ? getStrokeWidth(t, idx)
            : isFocused
              ? 2.6
              : 1.2;
          const opacity = getOpacity ? getOpacity(t, idx) : 1;

          return (
            <path
              key={t.id}
              d={geom.d}
              fill={fill}
              fillOpacity={outlineOnlyProgress !== undefined ? 0 : opacity}
              stroke={coastlineAccent ? '#F2AC8C' : stroke}
              strokeWidth={strokeWidth}
              strokeLinejoin="round"
              pathLength={outlineOnlyProgress !== undefined ? 1 : undefined}
              strokeDasharray={outlineOnlyProgress !== undefined ? '1' : undefined}
              strokeDashoffset={
                outlineOnlyProgress !== undefined
                  ? Math.max(0, 1 - outlineOnlyProgress)
                  : undefined
              }
              style={{
                transition: 'fill 320ms ease, stroke 240ms ease, fill-opacity 320ms ease',
              }}
              filter={isFocused ? 'url(#ed-focus-glow)' : undefined}
            />
          );
        })}
      </g>

      {/* Proportional animated bubbles */}
      {getBubble && (
        <g>
          {TERRITORIES.map((t, idx) => {
            const geom = TERRITORY_PATHS[t.id];
            const b = getBubble(t, idx);
            if (!geom || !b || b.value <= 0.5) return null;
            return (
              <g key={`bubble-${t.id}`}>
                <circle
                  cx={geom.cx}
                  cy={geom.cy}
                  r={b.value}
                  fill={b.color}
                  fillOpacity={b.opacity ?? 0.72}
                  stroke="#F6F4EF"
                  strokeOpacity={0.85}
                  strokeWidth={1.3}
                />
                {b.label && b.value > 18 && (
                  <text
                    x={geom.cx}
                    y={geom.cy + (b.sublabel ? -2 : 4)}
                    textAnchor="middle"
                    fill="#F6F4EF"
                    fontSize={b.value > 34 ? '14' : '11.5'}
                    fontWeight="600"
                    fontFamily="Source Code Pro, monospace"
                  >
                    {b.label}
                  </text>
                )}
                {b.sublabel && b.value > 24 && (
                  <text
                    x={geom.cx}
                    y={geom.cy + 13}
                    textAnchor="middle"
                    fill="#F6F4EF"
                    opacity={0.9}
                    fontSize="10"
                    fontFamily="Lato, sans-serif"
                  >
                    {b.sublabel}
                  </text>
                )}
              </g>
            );
          })}
        </g>
      )}

      {/* Clean non-overlapping territorial labels */}
      {showLabels && (
        <g className="pointer-events-none">
          {TERRITORIES.map((t, idx) => {
            if (!showLabels(t, idx)) return null;
            const geom = TERRITORY_PATHS[t.id];
            if (!geom) return null;
            const lx = geom.cx + t.labelOffset.dx;
            const ly = geom.cy + t.labelOffset.dy;
            const anchor = t.labelOffset.anchor ?? 'middle';
            const content = labelContent ? labelContent(t) : { title: t.shortName };
            const needsLeader = Math.hypot(t.labelOffset.dx, t.labelOffset.dy) > 32;

            return (
              <g key={`lbl-${t.id}`}>
                {needsLeader && (
                  <line
                    x1={geom.cx}
                    y1={geom.cy}
                    x2={anchor === 'end' ? lx + 6 : anchor === 'start' ? lx - 6 : lx}
                    y2={ly - 4}
                    stroke={labelColor}
                    strokeOpacity={0.55}
                    strokeWidth={0.9}
                  />
                )}
                {needsLeader && (
                  <circle cx={geom.cx} cy={geom.cy} r={2.3} fill={labelColor} opacity={0.9} />
                )}
                <text
                  x={lx}
                  y={ly}
                  textAnchor={anchor}
                  fill={labelColor}
                  fontSize="13.5"
                  fontWeight="600"
                  fontFamily="Lato, sans-serif"
                  style={{ paintOrder: 'stroke', stroke: '#071C33', strokeWidth: 3.5 }}
                >
                  {content.title}
                </text>
                {content.metric && (
                  <text
                    x={lx}
                    y={ly + 16}
                    textAnchor={anchor}
                    fill={metricColor}
                    fontSize="12"
                    fontWeight="600"
                    fontFamily="Source Code Pro, monospace"
                    style={{ paintOrder: 'stroke', stroke: '#071C33', strokeWidth: 3.5 }}
                  >
                    {content.metric}
                  </text>
                )}
              </g>
            );
          })}
        </g>
      )}
    </svg>
  );
}
