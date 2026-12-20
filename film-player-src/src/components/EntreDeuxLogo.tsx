// Exact original ENTRE-DEUX SVG logo mark preserved verbatim from:
// https://moohaaamed.github.io/Entre_Deux/assets/images/entre-deux-mark.svg
// Supports an optional stroke-draw reveal progress (0..1) while preserving exact proportions & palette.

interface EntreDeuxLogoProps {
  size?: number;
  reveal?: number;
  className?: string;
}

export function EntreDeuxLogo({ size = 56, reveal = 1, className = '' }: EntreDeuxLogoProps) {
  const r = Math.max(0, Math.min(1, reveal));
  const frameProgress = Math.min(1, r / 0.55);
  const letterEProgress = Math.max(0, Math.min(1, (r - 0.18) / 0.52));
  const letterDProgress = Math.max(0, Math.min(1, (r - 0.32) / 0.56));
  const dotProgress = Math.max(0, Math.min(1, (r - 0.72) / 0.28));

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 48 48"
      width={size}
      height={size}
      role="img"
      aria-label="Marque ENTRE-DEUX"
      className={className}
    >
      <rect
        x="2"
        y="2"
        width="44"
        height="44"
        rx="10"
        fill="#0E2239"
        fillOpacity={frameProgress}
        stroke="#D45B2C"
        strokeWidth="2"
        pathLength={1}
        strokeDasharray="1"
        strokeDashoffset={1 - frameProgress}
      />
      <path
        d="M12 14h15M12 14v20h15M12 24h11"
        fill="none"
        stroke="#F6F4EF"
        strokeWidth="3.2"
        strokeLinecap="square"
        strokeLinejoin="miter"
        pathLength={1}
        strokeDasharray="1"
        strokeDashoffset={1 - letterEProgress}
      />
      <path
        d="M29 14h3a10 10 0 1 1 0 20h-3V14Z"
        fill="none"
        stroke="#F2AC8C"
        strokeWidth="3.2"
        strokeLinejoin="round"
        pathLength={1}
        strokeDasharray="1"
        strokeDashoffset={1 - letterDProgress}
      />
      <circle
        cx="24"
        cy="24"
        r={1.6 * dotProgress}
        fill="#D45B2C"
        opacity={dotProgress}
      />
    </svg>
  );
}
