import React, { useEffect, useState } from 'react';
import { Film } from 'lucide-react';

export interface MoviePosterProps {
  src?: string | null;
  title: string;
  year?: string | number;
  tmdbSize?: 'w92' | 'w185' | 'w342' | 'w500' | 'original';
  compact?: boolean;
  className?: string;
  imgClassName?: string;
}

export function normalizePosterUrl(
  src?: string | null,
  tmdbSize: 'w92' | 'w185' | 'w342' | 'w500' | 'original' = 'w500'
): string | null {
  if (!src) return null;
  const trimmed = src.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('data:')) {
    return trimmed;
  }
  if (trimmed.startsWith('/')) {
    return `https://image.tmdb.org/t/p/${tmdbSize}${trimmed}`;
  }
  return trimmed;
}

/**
 * Resilient cinema movie poster with automatic TMDB path normalization
 * and stylized filmstrip/ticket onError fallback (never shows a broken image icon).
 */
export const MoviePoster: React.FC<MoviePosterProps> = ({
  src,
  title,
  year,
  tmdbSize = 'w500',
  compact = false,
  className = '',
  imgClassName = 'w-full h-full object-cover',
}) => {
  const resolvedUrl = normalizePosterUrl(src, tmdbSize);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [resolvedUrl]);

  if (!resolvedUrl || failed) {
    return (
      <div
        role="img"
        aria-label={`Filmplakat Platzhalter: ${title}`}
        className={`cinema-poster-fallback w-full h-full flex flex-col items-center justify-center text-center select-none ${
          compact ? 'p-1.5 gap-1' : 'p-3 gap-2'
        } ${className}`}
      >
        <div
          className={`rounded-full bg-cinema-red/25 border border-cinema-gold/40 text-cinema-gold flex items-center justify-center shrink-0 ${
            compact ? 'w-6 h-6' : 'w-10 h-10'
          }`}
        >
          <Film className={compact ? 'w-3 h-3' : 'w-5 h-5'} />
        </div>
        {!compact && (
          <div className="space-y-0.5 max-w-full px-1">
            <div className="font-display font-bold text-xs text-amber-100 leading-tight line-clamp-2">
              {title}
            </div>
            {year && (
              <div className="font-mono text-[10px] tracking-widest text-cinema-gold/80 uppercase">
                {year}
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <img
      src={resolvedUrl}
      alt={title}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${imgClassName} ${className}`}
    />
  );
};
