import React, { useEffect, useState } from 'react';
import { Trophy, Star, Heart, ThumbsDown, RotateCcw, ExternalLink, Play, Film, MessageSquare, Medal, MinusCircle } from 'lucide-react';
import confetti from 'canvas-confetti';
import { MovieScore, Movie } from '../types/game.js';
import { soundFx } from '../services/soundEffects.js';
import { suppenstudiosAuth } from '../services/suppenstudiosAuth.js';
import { MovieDetailModal } from './MovieDetailModal.js';
import { MoviePoster } from './MoviePoster.js';

interface WinnerShowdownProps {
  results: MovieScore[];
  isHost: boolean;
  onRestartGame: () => void;
  onOpenReview?: (movie: Movie) => void;
}

export const WinnerShowdown: React.FC<WinnerShowdownProps> = ({
  results,
  isHost,
  onRestartGame,
  onOpenReview
}) => {
  const winner = results[0];
  const [winnerFaved, setWinnerFaved] = useState(false);
  const [selectedDetailMovie, setSelectedDetailMovie] = useState<any>(null);

  useEffect(() => {
    soundFx.playWinner();
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#E84A27', '#D4A359', '#F6F1EA']
      });
      setTimeout(() => {
        confetti({
          particleCount: 45,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors: ['#E84A27', '#D4A359', '#F6F1EA']
        });
        confetti({
          particleCount: 45,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors: ['#E84A27', '#D4A359', '#F6F1EA']
        });
      }, 350);
    } catch {
      // Ignore if canvas-confetti is not loaded
    }
  }, []);

  if (!winner) {
    return (
      <div className="max-w-md mx-auto p-8 text-center text-ink-muted">
        Keine Ergebnisse verfügbar.
      </div>
    );
  }

  const trailerSearchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(`${winner.movie.title} ${winner.movie.year} trailer deutsch`)}`;
  const justWatchUrl = `https://www.justwatch.com/de/Suche?q=${encodeURIComponent(winner.movie.title)}`;

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 space-y-6 animate-fadeIn">
      {/* ─── Winner Showcase Card ─────────────────── */}
      <div className="glass-panel glass-winner rounded-xl p-6 sm:p-8 border-cinema-gold/40 relative overflow-hidden">
        <div className="hero-grid-bg" aria-hidden="true" />

        <div className="relative z-10 flex flex-col md:flex-row items-center md:items-start gap-6 sm:gap-8">
          {/* Winner Poster */}
          <div className="relative shrink-0 w-48 sm:w-56 h-72 sm:h-80 rounded-xl overflow-hidden border border-cinema-gold/50 cinema-poster-frame">
            <MoviePoster
              src={winner.movie.poster}
              title={winner.movie.title}
              year={winner.movie.year}
            />
            <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-cinema-gold text-theater-950 px-2.5 py-1 rounded-md font-mono text-[10px] uppercase tracking-wider font-bold">
              <Trophy className="w-3 h-3 fill-theater-950" />
              <span>Gewinner</span>
            </div>
          </div>

          {/* Winner Details */}
          <div className="flex-1 text-center md:text-left space-y-4">
            <div>
              <div className="cinema-ticket-badge px-3 py-1 text-cinema-gold text-[10px] font-bold mb-3">
                <span>Programm-Gewinner // Entschieden</span>
              </div>
              <h2 className="font-display font-bold text-3xl sm:text-4xl text-ink-primary tracking-tight leading-tight">
                {winner.movie.title}
              </h2>
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-1.5 mt-2.5">
                <span className="font-mono text-[11px] text-ink-secondary bg-theater-950 border border-ink-primary/10 px-2.5 py-0.5 rounded-md tabular-nums">
                  {winner.movie.year}
                </span>
                <span className="flex items-center gap-1 font-mono text-[11px] font-bold text-cinema-gold bg-theater-950 border border-cinema-gold/30 px-2.5 py-0.5 rounded-md tabular-nums">
                  <Star className="w-3 h-3 fill-cinema-gold" />
                  <span>{winner.movie.rating}</span>
                </span>
                {winner.movie.runtime && (
                  <span className="font-mono text-[11px] text-ink-muted bg-theater-950 border border-ink-primary/10 px-2.5 py-0.5 rounded-md">
                    {winner.movie.runtime}
                  </span>
                )}
                {winner.movie.genre.map((g) => (
                  <span key={g} className="font-mono text-[10px] uppercase tracking-wider bg-theater-950 border border-ink-primary/10 text-ink-muted px-2.5 py-0.5 rounded-md">
                    {g}
                  </span>
                ))}
              </div>
            </div>

            <p className="font-serif text-sm text-ink-secondary leading-relaxed line-clamp-3 bg-theater-950 p-4 rounded-lg border border-ink-primary/10">
              {winner.movie.plot}
            </p>

            {/* Score Breakdown Ledger */}
            <div className="p-4 rounded-lg bg-theater-950 border border-ink-primary/10 space-y-3">
              <div className="flex items-baseline justify-between font-mono text-xs">
                <span className="text-ink-muted uppercase tracking-wider text-[10px]">Ergebnis-Punkte</span>
                <span className="text-base font-bold tabular-nums text-cinema-gold">
                  {winner.netScore > 0 ? `+${winner.netScore}` : winner.netScore} PKT
                </span>
              </div>
              <div className="grid grid-cols-4 gap-2 text-center tabular-nums">
                <div className="p-2 rounded-lg bg-cinema-green/10 border border-cinema-green/30">
                  <div className="flex items-center justify-center gap-1 text-cinema-green font-mono text-xs font-bold">
                    <Heart className="w-3 h-3 fill-cinema-green" />
                    <span>{winner.likes}</span>
                  </div>
                  <span className="font-mono text-[9px] uppercase text-ink-muted">Like</span>
                </div>

                <div className="p-2 rounded-lg bg-cinema-gold/10 border border-cinema-gold/30">
                  <div className="flex items-center justify-center gap-1 text-cinema-gold font-mono text-xs font-bold">
                    <Star className="w-3 h-3 fill-cinema-gold" />
                    <span>{winner.superlikes}</span>
                  </div>
                  <span className="font-mono text-[9px] uppercase text-ink-muted">Super</span>
                </div>

                <div className="p-2 rounded-lg bg-theater-900 border border-ink-primary/10">
                  <div className="flex items-center justify-center gap-1 text-ink-secondary font-mono text-xs font-bold">
                    <MinusCircle className="w-3 h-3" />
                    <span>{winner.neutrals || 0}</span>
                  </div>
                  <span className="font-mono text-[9px] uppercase text-ink-muted">Neutral</span>
                </div>

                <div className="p-2 rounded-lg bg-cinema-red/10 border border-cinema-red/30">
                  <div className="flex items-center justify-center gap-1 text-cinema-red font-mono text-xs font-bold">
                    <ThumbsDown className="w-3 h-3" />
                    <span>{winner.dislikes}</span>
                  </div>
                  <span className="font-mono text-[9px] uppercase text-ink-muted">Dislike</span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-2 pt-1">
              <div className="flex flex-col sm:flex-row gap-2">
                {onOpenReview && (
                  <button
                    onClick={() => onOpenReview(winner.movie as unknown as Movie)}
                    className="flex-1 py-3 px-4 rounded-lg bg-cinema-red hover:bg-cinema-red-hover text-ink-primary font-semibold text-xs flex items-center justify-center gap-2 border border-cinema-red transition-colors"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>Rezension schreiben</span>
                  </button>
                )}
                <button
                  onClick={() => {
                    const m = winner.movie as any;
                    if (suppenstudiosAuth.isFavorite(m.id)) {
                      suppenstudiosAuth.removeFavorite(m.id);
                      setWinnerFaved(false);
                    } else {
                      suppenstudiosAuth.addFavorite({ id: m.id, title: m.title, year: m.year, poster: m.poster, plot: m.plot, genre: m.genre, rating: m.rating });
                      setWinnerFaved(true);
                    }
                    soundFx.playPop();
                  }}
                  className={`py-3 px-4 rounded-lg font-semibold text-xs flex items-center justify-center gap-2 border transition-colors ${
                    winnerFaved || suppenstudiosAuth.isFavorite((winner.movie as any).id)
                      ? 'bg-cinema-red/15 border-cinema-red/50 text-cinema-red'
                      : 'bg-theater-850 border-ink-primary/15 text-ink-secondary hover:border-cinema-red/50 hover:text-ink-primary'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${(winnerFaved || suppenstudiosAuth.isFavorite((winner.movie as any).id)) ? 'fill-cinema-red' : ''}`} />
                  <span>{(winnerFaved || suppenstudiosAuth.isFavorite((winner.movie as any).id)) ? 'In Favoriten' : 'Zu Favoriten'}</span>
                </button>
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <a
                  href={trailerSearchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-2.5 px-4 rounded-lg bg-theater-850 hover:bg-theater-800 text-ink-primary font-semibold text-xs flex items-center justify-center gap-2 border border-ink-primary/15 transition-colors"
                >
                  <Play className="w-3.5 h-3.5 fill-ink-primary" />
                  <span>Trailer</span>
                  <ExternalLink className="w-3 h-3 ml-auto text-ink-muted" />
                </a>
                <a
                  href={justWatchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-2.5 px-4 rounded-lg bg-cinema-gold/10 hover:bg-cinema-gold/20 text-cinema-gold font-semibold text-xs flex items-center justify-center gap-2 border border-cinema-gold/35 transition-colors"
                >
                  <Film className="w-3.5 h-3.5" />
                  <span>Wo streamen?</span>
                  <ExternalLink className="w-3 h-3 ml-auto" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Complete Leaderboard */}
      {results.length > 1 && (
        <div className="glass-panel rounded-xl p-6 space-y-4">
          <h3 className="font-display font-bold text-lg text-ink-primary flex items-center gap-2">
            <Medal className="w-4 h-4 text-cinema-gold" />
            <span>Rangliste aller Vorschläge</span>
          </h3>

          <div className="divide-y divide-ink-primary/10 rounded-lg border border-ink-primary/10 bg-theater-950 overflow-hidden">
            {results.slice(1).map((item, idx) => (
              <div
                key={item.movie.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-theater-900 transition-colors"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className="font-mono text-sm font-bold text-ink-muted w-8 shrink-0 tabular-nums">
                    {String(idx + 2).padStart(2, '0')}.
                  </span>
                  <div
                    className="w-12 h-16 rounded-md overflow-hidden shrink-0 bg-theater-900 cursor-pointer cinema-poster-frame"
                    onClick={() => setSelectedDetailMovie(item.movie)}
                  >
                    <MoviePoster
                      src={item.movie.poster}
                      title={item.movie.title}
                      year={item.movie.year}
                      compact
                    />
                  </div>
                  <div className="min-w-0">
                    <h4
                      onClick={() => setSelectedDetailMovie(item.movie)}
                      className="font-display font-bold text-sm sm:text-base text-ink-primary hover:text-cinema-red cursor-pointer truncate transition-colors"
                    >
                      {item.movie.title}
                    </h4>
                    <p className="font-mono text-[11px] text-ink-muted mt-0.5 flex items-center gap-2 tabular-nums">
                      <span>{item.movie.year}</span>
                      <span>·</span>
                      <span className="flex items-center gap-1 text-cinema-gold">
                        <Star className="w-3 h-3 fill-cinema-gold" />
                        <span>{item.movie.rating}</span>
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 shrink-0 sm:justify-end border-t sm:border-t-0 pt-2 sm:pt-0 border-ink-primary/10">
                  <div className="flex items-center gap-3 font-mono text-xs tabular-nums">
                    <span className="text-cinema-green flex items-center gap-1" title="Likes">
                      <Heart className="w-3 h-3 fill-cinema-green" /> {item.likes}
                    </span>
                    <span className="text-cinema-gold flex items-center gap-1" title="Super-Votes">
                      <Star className="w-3 h-3 fill-cinema-gold" /> {item.superlikes}
                    </span>
                    <span className="text-ink-muted flex items-center gap-1" title="Neutrale Stimmen">
                      <MinusCircle className="w-3 h-3" /> {item.neutrals || 0}
                    </span>
                    <span className="text-cinema-red flex items-center gap-1" title="Dislikes">
                      <ThumbsDown className="w-3 h-3" /> {item.dislikes}
                    </span>
                  </div>

                  <span className="font-mono font-bold text-xs text-ink-primary bg-theater-850 px-2.5 py-1 rounded-md border border-ink-primary/10 tabular-nums">
                    {item.netScore > 0 ? `+${item.netScore}` : item.netScore} PKT
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Restart Button (Host only; Leave button lives uniquely in Header) */}
      {isHost && (
        <div className="flex justify-center pt-2">
          <button
            onClick={() => {
              soundFx.playPop();
              onRestartGame();
            }}
            className="w-full sm:w-auto px-7 py-3 rounded-lg bg-cinema-gold hover:bg-cinema-gold-dark text-theater-950 font-bold text-sm inline-flex items-center justify-center gap-2 border border-cinema-gold transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Neuen Durchgang starten</span>
          </button>
        </div>
      )}

      <MovieDetailModal
        movie={selectedDetailMovie}
        onClose={() => setSelectedDetailMovie(null)}
        onOpenReviews={onOpenReview ? (m) => {
          setSelectedDetailMovie(null);
          onOpenReview(m);
        } : undefined}
      />
    </div>
  );
};
