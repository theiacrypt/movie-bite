import React, { useState, useEffect } from 'react';
import { X, Star, Calendar, Clock, Film, ExternalLink, Play, MessageSquare, Sparkles } from 'lucide-react';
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-in fade-in">
      <div 
        className="fixed -inset-10 bg-black/80 backdrop-blur-md cursor-pointer"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-xl glass-panel rounded-2xl overflow-hidden border border-white/10 shadow-2xl relative flex flex-col max-h-[90vh]">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 text-slate-300 hover:text-white rounded-full bg-black/60 hover:bg-black/80 backdrop-blur-sm transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="relative h-48 sm:h-64 bg-theater-950 overflow-hidden shrink-0">
          <MoviePoster
            src={movie.backdrop || movie.poster}
            title={movie.title}
            year={movie.year}
            compact
            imgClassName="w-full h-full object-cover opacity-40 blur-sm scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-theater-950 via-theater-950/60 to-transparent" />
          
          <div className="absolute bottom-4 left-4 right-4 flex gap-4 items-end">
            <div className="w-24 sm:w-28 h-36 sm:h-40 rounded-xl overflow-hidden shadow-2xl border-2 border-cinema-gold/40 shrink-0 bg-theater-900 cinema-poster-frame">
              <MoviePoster
                src={movie.poster}
                title={movie.title}
                year={movie.year}
              />
            </div>
            <div className="min-w-0">
              <h3 className="font-display font-semibold text-xl sm:text-2xl text-white leading-tight drop-shadow-md">
                {movie.title}
              </h3>
              <div className="flex flex-wrap items-center gap-2 mt-2">
                <span className="flex items-center gap-1 text-cinema-gold text-xs font-bold bg-theater-900/80 px-2 py-0.5 rounded border border-cinema-gold/30">
                  <Star className="w-3.5 h-3.5 fill-cinema-gold" />
                  {movie.rating}
                </span>
                <span className="flex items-center gap-1 text-slate-300 text-xs bg-theater-900/80 px-2 py-0.5 rounded border border-white/10">
                  <Calendar className="w-3.5 h-3.5" />
                  {movie.year}
                </span>
                {movie.runtime && (
                  <span className="flex items-center gap-1 text-slate-300 text-xs bg-theater-900/80 px-2 py-0.5 rounded border border-white/10">
                    <Clock className="w-3.5 h-3.5" />
                    {movie.runtime}
                  </span>
                )}
                {reviewsData && reviewsData.count > 0 && (
                  <span className="inline-flex items-center gap-1.5 text-amber-300 text-xs bg-amber-500/20 px-2.5 py-0.5 rounded-lg border border-amber-500/30">
                    <Star className="w-3 h-3 fill-amber-300 text-amber-300" />
                    <span>{reviewsData.averageRating}/10 ({reviewsData.count} {reviewsData.count === 1 ? 'Rezension' : 'Rezensionen'})</span>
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
                className="text-xs font-medium px-2.5 py-1 rounded-md bg-theater-800 text-slate-300 border border-white/5"
              >
                {g}
              </span>
            ))}
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Handlung & Synopsis</h4>
            <p className="text-sm text-slate-200 leading-relaxed bg-theater-900/50 p-3 rounded-xl border border-white/5">
              {movie.plot}
            </p>
          </div>

          {/* Rezensionen Button */}
          <div className="p-3 rounded-xl bg-gradient-to-r from-theater-900 to-theater-850 border border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <MessageSquare className="w-4 h-4 text-cinema-red" />
              <div>
                <div className="text-xs font-bold text-white">Suppenstudios Rezensionen</div>
                <div className="text-[11px] text-slate-400">
                  {reviewsData?.count ? `${reviewsData.count} Rezensionen vorhanden` : 'Schreibe die erste Rezension!'}
                </div>
              </div>
            </div>
            {onOpenReviews && (
              <button
                onClick={() => onOpenReviews(movie)}
                className="px-3 py-1.5 rounded-lg bg-cinema-red hover:bg-cinema-red-hover text-white text-xs font-bold shadow-sm transition-[color,background-color,border-color,box-shadow,transform,opacity] duration-150"
              >
                Rezensionen ({reviewsData?.count || 0})
              </button>
            )}
          </div>

          {movie.suggestedBy && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-theater-900/60 border border-white/5 text-xs text-slate-300">
              <AvatarBadge avatar={movie.suggestedBy.avatar} className="w-4 h-4 text-slate-300" />
              <span>Vorgeschlagen von <strong className="text-white">{movie.suggestedBy.name}</strong></span>
            </div>
          )}

          <div className="pt-2 flex flex-col sm:flex-row gap-2">
            <a
              href={trailerSearchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 py-2.5 px-4 rounded-xl bg-theater-800 hover:bg-theater-700 text-white text-xs font-semibold flex items-center justify-center gap-2 border border-white/10 transition-colors"
            >
              <Play className="w-3.5 h-3.5 text-cinema-red" />
              <span>Trailer auf YouTube suchen</span>
              <ExternalLink className="w-3 h-3 text-slate-400 ml-auto" />
            </a>

            <a
              href={justWatchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 py-2.5 px-4 rounded-xl bg-cinema-gold/15 hover:bg-cinema-gold/25 text-cinema-gold text-xs font-semibold flex items-center justify-center gap-2 border border-cinema-gold/30 transition-colors"
            >
              <Film className="w-3.5 h-3.5" />
              <span>Wo streamen? (JustWatch)</span>
              <ExternalLink className="w-3 h-3 text-cinema-gold/60 ml-auto" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
