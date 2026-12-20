import { useState } from 'react';

interface DocumentaryMediaProps {
  src: string;
  alt: string;
  className?: string;
  objectPosition?: string;
  style?: React.CSSProperties;
}

export function DocumentaryMedia({
  src,
  alt,
  className = '',
  objectPosition = 'center center',
  style,
}: DocumentaryMediaProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`w-full h-full bg-gradient-to-br from-[#0E2239] via-[#152942] to-[#1D6B68]/40 ${className}`}
        style={style}
        role="img"
        aria-label={alt}
      />
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`w-full h-full object-cover ${className}`}
      style={{ objectPosition, ...style }}
    />
  );
}
