import React, { useState, useEffect } from 'react';
import { X, Star, Calendar, Clock, Film, ExternalLink, Play, MessageSquare } from 'lucide-react';
import { Movie } from '../types/game.js';
import { MoviePoster } from './MoviePoster.js';
import { suppenstudiosAuth, ReviewsResponse } from '../services/suppenstudiosAuth.js';
import { AvatarBadge } from './AvatarPicker.js';

interface MovieDetailModalProps {
  movie: Movie | null;
  onClose: () => void;
  onOpenReviews?: (movie: Movie) => void;
}

export const MovieDetailModal: React.FC<MovieDetailModalProps> = ({ movie, onClose, onOpenReviews }) => {
  const [reviewsData, setReviewsData] = useState<ReviewsResponse | null>(null);

  useEffect(() => {
    if (movie) {
      suppenstudiosAuth.getMovieReviews(movie.id)
        .then(setReviewsData)
        .catch(() => setReviewsData(null));
    }
  }, [movie]);

  if (!movie) return null;

  const trailerSearchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(movie.title + ' ' + movie.year + ' trailer deutsch')}`;
  const justWatchUrl = `https://www.justwatch.com/de/suche?q=${encodeURIComponent(movie.title)}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fadeIn">
      <div
        className="fixed -inset-10 bg-black/80 cursor-pointer"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-xl glass-panel rounded-xl overflow-hidden border-ink-primary/15 flex flex-col max-h-[90vh]">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 text-ink-secondary hover:text-ink-primary rounded-lg bg-theater-950/90 hover:bg-theater-850 border border-ink-primary/15 transition-colors"
          aria-label="Schließen"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="relative h-48 sm:h-60 bg-theater-950 overflow-hidden shrink-0">
          <MoviePoster
            src={movie.backdrop || movie.poster}
            title={movie.title}
            year={movie.year}
            compact
            imgClassName="w-full h-full object-cover opacity-35 scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-theater-950 via-theater-950/65 to-transparent" />

          <div className="absolute bottom-4 left-4 right-4 flex gap-4 items-end">
            <div className="w-24 sm:w-28 h-36 sm:h-40 rounded-lg overflow-hidden border border-cinema-gold/50 shrink-0 bg-theater-900 cinema-poster-frame">
              <MoviePoster
                src={movie.poster}
                title={movie.title}
                year={movie.year}
              />
            </div>
            <div className="min-w-0">
              <h3 className="font-display font-bold text-xl sm:text-2xl text-ink-primary leading-tight">
                {movie.title}
              </h3>
              <div className="flex flex-wrap items-center gap-1.5 mt-2 font-mono tabular-nums">
                <span className="flex items-center gap-1 text-cinema-gold text-[11px] font-bold bg-theater-950/90 px-2 py-0.5 rounded-md border border-cinema-gold/35">
                  <Star className="w-3 h-3 fill-cinema-gold" />
                  {movie.rating}
                </span>
                <span className="flex items-center gap-1 text-ink-secondary text-[11px] bg-theater-950/90 px-2 py-0.5 rounded-md border border-ink-primary/15">
                  <Calendar className="w-3 h-3" />
                  {movie.year}
                </span>
                {movie.runtime && (
                  <span className="flex items-center gap-1 text-ink-secondary text-[11px] bg-theater-950/90 px-2 py-0.5 rounded-md border border-ink-primary/15">
                    <Clock className="w-3 h-3" />
                    {movie.runtime}
                  </span>
                )}
                {reviewsData && reviewsData.count > 0 && (
                  <span className="inline-flex items-center gap-1 text-cinema-gold text-[11px] bg-cinema-gold/15 px-2 py-0.5 rounded-md border border-cinema-gold/35">
                    <Star className="w-3 h-3 fill-cinema-gold" />
                    <span>{reviewsData.averageRating}/10 ({reviewsData.count})</span>
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {movie.genre.map((g) => (
              <span
                key={g}
                className="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-md bg-theater-950 text-ink-secondary border border-ink-primary/10"
              >
                {g}
              </span>
            ))}
          </div>

          <div>
            <h4 className="font-mono text-[10px] font-bold uppercase tracking-wider text-ink-muted mb-1.5">Handlung &amp; Synopsis</h4>
            <p className="font-serif text-sm text-ink-secondary leading-relaxed bg-theater-950 p-3.5 rounded-lg border border-ink-primary/10">
              {movie.plot}
            </p>
          </div>

          {/* Rezensionen Box */}
          <div className="p-3.5 rounded-lg bg-theater-950 border border-ink-primary/10 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <MessageSquare className="w-4 h-4 text-cinema-red shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-bold text-ink-primary">Suppenstudios Rezensionen</div>
                <div className="text-[11px] text-ink-muted">
                  {reviewsData?.count ? `${reviewsData.count} Rezensionen vorhanden` : 'Schreibe die erste Rezension!'}
                </div>
              </div>
            </div>
            {onOpenReviews && (
              <button
                onClick={() => onOpenReviews(movie)}
                className="px-3 py-1.5 rounded-lg bg-cinema-red hover:bg-cinema-red-hover text-ink-primary text-xs font-semibold border border-cinema-red transition-colors shrink-0"
              >
                Rezensionen ({reviewsData?.count || 0})
              </button>
            )}
          </div>

          {movie.suggestedBy && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-theater-950 border border-ink-primary/10 text-xs text-ink-secondary">
              <AvatarBadge avatar={movie.suggestedBy.avatar} className="w-4 h-4 text-cinema-gold" />
              <span>Vorgeschlagen von <strong className="text-ink-primary">{movie.suggestedBy.name}</strong></span>
            </div>
          )}

          <div className="pt-1 flex flex-col sm:flex-row gap-2">
            <a
              href={trailerSearchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 py-2.5 px-4 rounded-lg bg-theater-850 hover:bg-theater-800 text-ink-primary text-xs font-semibold flex items-center justify-center gap-2 border border-ink-primary/15 transition-colors"
            >
              <Play className="w-3.5 h-3.5 text-cinema-red" />
              <span>Trailer auf YouTube</span>
              <ExternalLink className="w-3 h-3 text-ink-muted ml-auto" />
            </a>

            <a
              href={justWatchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 py-2.5 px-4 rounded-lg bg-cinema-gold/10 hover:bg-cinema-gold/20 text-cinema-gold text-xs font-semibold flex items-center justify-center gap-2 border border-cinema-gold/35 transition-colors"
            >
              <Film className="w-3.5 h-3.5" />
              <span>Wo streamen?</span>
              <ExternalLink className="w-3 h-3 text-cinema-gold/70 ml-auto" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
