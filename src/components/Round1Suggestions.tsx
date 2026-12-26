import React, { useState, useCallback } from 'react';
import { Plus, Film, Trash2, ArrowRight, Star, Info, Users, Heart, MessageSquare, Share2, Crown, X } from 'lucide-react';
import { RoomState, Movie, RoomSettings } from '../types/game.js';
import { MovieSearchModal } from './MovieSearchModal.js';
import { MovieDetailModal } from './MovieDetailModal.js';
import { MoviePoster } from './MoviePoster.js';
import { FavoritesModal } from './FavoritesModal.js';
import { soundFx } from '../services/soundEffects.js';
import { suppenstudiosAuth, FavoriteMovie } from '../services/suppenstudiosAuth.js';
import { AvatarBadge } from './AvatarPicker.js';

interface Round1SuggestionsProps {
  room: RoomState;
  currentPlayerId: string;
  onAddMovie: (movie: any) => void;
  onRemoveMovie: (movieId: string) => void;
  onStartVoting: () => void;
  onOpenReview?: (movie: Movie) => void;
  onOpenShare?: () => void;
  onUpdateSettings?: (settings: Partial<RoomSettings>) => void;
}

export const Round1Suggestions: React.FC<Round1SuggestionsProps> = ({
  room,
  currentPlayerId,
  onAddMovie,
  onRemoveMovie,
  onStartVoting,
  onOpenReview,
  onOpenShare,
  onUpdateSettings
}) => {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isFavoritesOpen, setIsFavoritesOpen] = useState(false);
  const [showPlayersModal, setShowPlayersModal] = useState(false);
  const [selectedDetailMovie, setSelectedDetailMovie] = useState<Movie | null>(null);
  const [justFavorited, setJustFavorited] = useState<Set<string>>(new Set());

  const isHost = room.hostId === currentPlayerId;
  const myMovies = room.movies.filter(m => m.suggestedBy?.id === currentPlayerId);
  const maxLimit = room.settings?.maxSuggestionsPerPlayer ?? 3;
  const isUnlimited = maxLimit === 0;
  const canAddMore = isUnlimited || myMovies.length < maxLimit;
  const isOverLimit = !isUnlimited && myMovies.length > maxLimit;
  const canStartVoting = isHost && room.movies.length >= 2;
  const alreadyAddedIds = room.movies.map(m => m.id);

  const handleToggleFavorite = useCallback((movie: Movie) => {
    if (suppenstudiosAuth.isFavorite(movie.id)) {
      suppenstudiosAuth.removeFavorite(movie.id);
    } else {
      suppenstudiosAuth.addFavorite({
        id: movie.id,
        title: movie.title,
        year: movie.year,
        poster: movie.poster,
        plot: movie.plot,
        genre: movie.genre,
        rating: movie.rating,
        runtime: movie.runtime,
        runtimeMinutes: movie.runtimeMinutes,
      });
      setJustFavorited(prev => {
        const next = new Set(prev);
        next.add(movie.id);
        return next;
      });
      setTimeout(() => {
        setJustFavorited(prev => {
          const next = new Set(prev);
          next.delete(movie.id);
          return next;
        });
      }, 400);
    }
    soundFx.playPop();
  }, []);

  const handlePickFromFavorites = (favMovie: FavoriteMovie) => {
    if (!canAddMore) return;
    onAddMovie({
      id: favMovie.id,
      title: favMovie.title,
      year: favMovie.year,
      poster: favMovie.poster,
      plot: favMovie.plot,
      genre: favMovie.genre,
      rating: favMovie.rating,
      runtime: favMovie.runtime,
      runtimeMinutes: favMovie.runtimeMinutes,
    });
    setIsFavoritesOpen(false);
    soundFx.playPop();
  };

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6 space-y-6">
      {/* ─── Header Banner (Editorial Print Panel with Grid) ─── */}
      <div className="glass-panel glass-suggest rounded-xl p-6 sm:p-8 relative overflow-hidden">
        <div className="hero-grid-bg" aria-hidden="true" />

        <div className="relative z-10 flex flex-col gap-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="cinema-ticket-badge px-3 py-1 text-cinema-gold text-[10px] font-bold mb-3">
                <span>Runde 01 // Vorschläge</span>
              </div>
              <h2 className="font-display font-bold text-3xl sm:text-4xl text-ink-primary tracking-tight leading-tight">
                Filme <em className="italic text-cinema-red">vorschlagen</em>
              </h2>
              <p className="font-serif text-sm sm:text-base text-ink-muted mt-1.5 max-w-lg">
                Lade Freunde ein und schlagt Wunschfilme vor — oder wählt direkt aus euren{' '}
                <span className="text-ink-primary underline decoration-cinema-red/60 underline-offset-4">Favoriten</span>.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
              {/* Search button */}
              <button
                onClick={() => { soundFx.playPop(); setIsSearchOpen(true); }}
                disabled={!canAddMore}
                className={`px-5 py-3 rounded-lg font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors duration-150 border ${
                  canAddMore
                    ? 'bg-cinema-red hover:bg-cinema-red-hover text-ink-primary border-cinema-red'
                    : 'bg-theater-850 text-ink-faint border-ink-primary/10 cursor-not-allowed'
                }`}
              >
                <Plus className="w-4 h-4" />
                <span>
                  {canAddMore
                    ? isUnlimited
                      ? `Film suchen (${myMovies.length})`
                      : `Film suchen (${myMovies.length}/${maxLimit})`
                    : `Limit (${myMovies.length}/${maxLimit})`}
                </span>
              </button>

              {/* Favorites button */}
              <button
                onClick={() => { soundFx.playPop(); setIsFavoritesOpen(true); }}
                disabled={!canAddMore}
                className={`px-4 py-3 rounded-lg font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors duration-150 border ${
                  canAddMore
                    ? 'bg-theater-850 hover:bg-theater-800 text-ink-primary border-ink-primary/15 hover:border-cinema-red/50'
                    : 'bg-theater-950 text-ink-faint border-ink-primary/10 cursor-not-allowed'
                }`}
              >
                <Heart className={`w-4 h-4 ${canAddMore ? 'text-cinema-red fill-cinema-red' : ''}`} />
                <span>Aus Favoriten</span>
              </button>

              {/* Start voting (host only) */}
              {isHost && (
                <button
                  onClick={() => { soundFx.playPop(); onStartVoting(); }}
                  disabled={!canStartVoting}
                  className={`px-5 py-3 rounded-lg font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors duration-150 border ${
                    canStartVoting
                      ? 'bg-cinema-gold hover:bg-cinema-gold-dark text-theater-950 border-cinema-gold'
                      : 'bg-theater-950 text-ink-faint border-ink-primary/10 cursor-not-allowed'
                  }`}
                >
                  <span>Voting starten</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Room Ledger Row: Invite, Participants & Inline Host Limit */}
          <div className="pt-4 editorial-ledger flex flex-wrap items-center gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {onOpenShare && (
                <button
                  onClick={() => { soundFx.playPop(); onOpenShare(); }}
                  className="px-3 py-1.5 rounded-lg bg-theater-950 hover:bg-theater-850 border border-ink-primary/15 hover:border-cinema-red/50 font-mono text-[11px] uppercase tracking-wider text-ink-secondary hover:text-ink-primary flex items-center gap-2 transition-colors duration-150"
                >
                  <Share2 className="w-3.5 h-3.5 text-cinema-red" />
                  <span>Einladen</span>
                </button>
              )}

              <button
                onClick={() => { soundFx.playPop(); setShowPlayersModal(true); }}
                className="px-3 py-1.5 rounded-lg bg-theater-950 hover:bg-theater-850 border border-ink-primary/15 hover:border-cinema-gold/50 font-mono text-[11px] uppercase tracking-wider text-ink-secondary hover:text-ink-primary flex items-center gap-2 transition-colors duration-150"
              >
                <Users className="w-3.5 h-3.5 text-cinema-red" />
                <span>Teilnehmer ({room.players.length})</span>
              </button>
            </div>

            {isHost && onUpdateSettings && (
              <div className="flex flex-wrap items-center gap-2.5 sm:ml-auto">
                <span className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                  Vorschlagslimit // Host
                </span>
                <div className="inline-grid grid-cols-5 rounded-lg border border-ink-primary/15 bg-theater-950 divide-x divide-ink-primary/15 overflow-hidden">
                  {[
                    { val: 1, label: '1' },
                    { val: 2, label: '2' },
                    { val: 3, label: '3' },
                    { val: 5, label: '5' },
                    { val: 0, label: '∞' }
                  ].map(opt => (
                    <button
                      key={opt.val}
                      type="button"
                      onClick={() => {
                        soundFx.playPop();
                        onUpdateSettings({ maxSuggestionsPerPlayer: opt.val });
                      }}
                      className={`px-2.5 py-1 font-mono text-[11px] font-bold transition-colors duration-150 ${
                        maxLimit === opt.val
                          ? 'bg-cinema-red text-ink-primary'
                          : 'text-ink-muted hover:text-ink-primary hover:bg-theater-850'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {isOverLimit && (
              <span className="text-[11px] text-cinema-champagne bg-cinema-gold/10 border border-cinema-gold/30 px-3 py-1 rounded-lg font-medium w-full sm:w-auto">
                Bestehendes Kontingent bleibt erhalten — keine weiteren Vorschläge möglich.
              </span>
            )}
          </div>
        </div>
      </div>

      {/* ─── Movie Pool ──────────────────────────── */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Film className="w-4 h-4 text-cinema-red" />
            <h3 className="font-display font-bold text-xl text-ink-primary">
              Vorschlags-Pool
            </h3>
            <span className="font-mono text-xs text-ink-muted tabular-nums">({room.movies.length})</span>
          </div>
          {room.movies.length < 2 && (
            <span className="font-mono text-[10px] uppercase tracking-wider text-cinema-gold bg-cinema-gold/10 px-2.5 py-1 rounded-md border border-cinema-gold/30">
              Mind. 2 Filme für Voting benötigt
            </span>
          )}
        </div>

        {room.movies.length === 0 ? (
          <div className="glass-panel rounded-xl p-6 sm:p-8 space-y-6">
            {/* Editorial 01. / 02. Round Explanation Grid */}
            <div className="editorial-step-grid">
              <div className="editorial-ledger pt-4">
                <span className="font-mono text-2xl font-bold text-cinema-red leading-none block mb-2 tabular-nums">
                  01.
                </span>
                <h4 className="font-display font-bold text-lg text-ink-primary">
                  Vorschläge sammeln
                </h4>
                <p className="text-xs sm:text-sm text-ink-muted mt-1 leading-relaxed">
                  Jeder sucht Wunschfilme über die Live-Suche oder fügt Titel direkt aus den eigenen Favoriten hinzu.
                </p>
              </div>
              <div className="editorial-ledger pt-4">
                <span className="font-mono text-2xl font-bold text-cinema-gold leading-none block mb-2 tabular-nums">
                  02.
                </span>
                <h4 className="font-display font-bold text-lg text-ink-primary">
                  Gemeinsam abstimmen
                </h4>
                <p className="text-xs sm:text-sm text-ink-muted mt-1 leading-relaxed">
                  Sobald mindestens 2 Filme im Pool liegen, startet der Host das Voting mit Like, Neutral, Dislike &amp; 1× Super-Vote.
                </p>
              </div>
            </div>

            <div className="editorial-ledger pt-5 text-center">
              <p className="font-serif italic text-sm text-ink-muted">
                Noch kein Film auf dem Programm — klicke oben auf{' '}
                <strong className="not-italic text-ink-primary font-sans font-semibold">Film suchen</strong> oder{' '}
                <strong className="not-italic text-cinema-red font-sans font-semibold">Aus Favoriten</strong>.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {room.movies.map(movie => {
              const isMine = movie.suggestedBy?.id === currentPlayerId;
              const canDelete = isMine || isHost;
              const isFav = suppenstudiosAuth.isFavorite(movie.id);
              const popping = justFavorited.has(movie.id);

              return (
                <div
                  key={movie.id}
                  className="glass-card rounded-xl overflow-hidden flex flex-col group relative"
                >
                  {/* Poster */}
                  <div
                    className="relative h-48 bg-theater-950 overflow-hidden cursor-pointer poster-scanlines cinema-poster-frame"
                    onClick={() => setSelectedDetailMovie(movie)}
                  >
                    <MoviePoster
                      src={movie.poster}
                      title={movie.title}
                      year={movie.year}
                      imgClassName="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-theater-950 via-theater-950/30 to-transparent" />

                    {/* Rating */}
                    <div className="absolute top-2.5 left-2.5 flex items-center gap-1 bg-theater-950/90 px-2 py-0.5 rounded-md border border-cinema-gold/40 text-cinema-gold font-mono text-[11px] font-bold tabular-nums">
                      <Star className="w-3 h-3 fill-cinema-gold" />
                      <span>{movie.rating}</span>
                    </div>

                    {/* Year */}
                    <div className="absolute top-2.5 right-2.5 bg-theater-950/90 px-2 py-0.5 rounded-md border border-ink-primary/15 text-ink-secondary font-mono text-[11px] tabular-nums">
                      {movie.year}
                    </div>

                    {/* Favorite button */}
                    <button
                      onClick={e => { e.stopPropagation(); handleToggleFavorite(movie); }}
                      className={`absolute bottom-2.5 right-2.5 p-1.5 rounded-lg border transition-colors duration-150 z-10 ${
                        isFav
                          ? 'bg-cinema-red border-cinema-red text-ink-primary'
                          : 'bg-theater-950/90 border-ink-primary/20 text-ink-muted hover:text-cinema-red hover:border-cinema-red/60 opacity-100 sm:opacity-0 sm:group-hover:opacity-100'
                      } ${popping ? 'heart-pop' : ''}`}
                      title={isFav ? 'Aus Favoriten entfernen' : 'Zu Favoriten hinzufügen'}
                    >
                      <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-ink-primary' : ''}`} />
                    </button>

                    {/* Proposer */}
                    {movie.suggestedBy && (
                      <div className="absolute bottom-2.5 left-2.5 flex items-center gap-1.5 bg-theater-950/90 px-2 py-0.5 rounded-md border border-ink-primary/15 text-[11px] text-ink-secondary">
                        <AvatarBadge avatar={movie.suggestedBy.avatar} className="w-3 h-3 text-cinema-gold" />
                        <span className="font-medium truncate max-w-[110px]">{movie.suggestedBy.name}</span>
                      </div>
                    )}
                  </div>

                  {/* Card body */}
                  <div className="p-4 flex-1 flex flex-col justify-between space-y-3 bg-theater-900">
                    <div>
                      <h4
                        onClick={() => setSelectedDetailMovie(movie)}
                        className="font-display font-bold text-base text-ink-primary hover:text-cinema-red transition-colors cursor-pointer line-clamp-1"
                      >
                        {movie.title}
                      </h4>
                      <div className="flex flex-wrap gap-1 mt-1.5">
                        {movie.genre.slice(0, 3).map(g => (
                          <span key={g} className="font-mono text-[9px] uppercase tracking-wider bg-theater-850 text-ink-secondary px-2 py-0.5 rounded-md border border-ink-primary/10">
                            {g}
                          </span>
                        ))}
                      </div>
                      <p className="text-xs text-ink-muted line-clamp-2 mt-2 leading-relaxed">{movie.plot}</p>
                    </div>

                    <div className="pt-2.5 editorial-ledger flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => setSelectedDetailMovie(movie)}
                          className="text-xs text-ink-muted hover:text-ink-primary flex items-center gap-1 transition-colors"
                        >
                          <Info className="w-3.5 h-3.5" />
                          <span>Details</span>
                        </button>
                        {onOpenReview && (
                          <button
                            onClick={() => onOpenReview(movie)}
                            className="text-xs text-ink-muted hover:text-cinema-gold flex items-center gap-1 transition-colors"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                            <span>Reviews</span>
                          </button>
                        )}
                      </div>

                      {canDelete && (
                        <button
                          onClick={() => { soundFx.playPop(); onRemoveMovie(movie.id); }}
                          className="p-1.5 rounded-lg text-ink-muted hover:text-cinema-red hover:bg-cinema-red/10 transition-colors"
                          title="Vorschlag entfernen"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ─── Modals ──────────────────────────────── */}
      <MovieSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectMovie={m => { onAddMovie(m); setIsSearchOpen(false); }}
        alreadyAddedIds={alreadyAddedIds}
      />

      <FavoritesModal
        isOpen={isFavoritesOpen}
        onClose={() => setIsFavoritesOpen(false)}
        onPickMovie={handlePickFromFavorites}
        alreadyAddedIds={alreadyAddedIds}
      />

      <MovieDetailModal
        movie={selectedDetailMovie}
        onClose={() => setSelectedDetailMovie(null)}
        onOpenReviews={onOpenReview ? (m) => {
          setSelectedDetailMovie(null);
          onOpenReview(m);
        } : undefined}
      />

      {/* Participants Modal */}
      {showPlayersModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80"
          onClick={() => setShowPlayersModal(false)}
        >
          <div
            className="w-full max-w-md glass-panel rounded-xl p-6 border-ink-primary/15 space-y-4 animate-zoomIn"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-cinema-red" />
                <h3 className="font-display font-bold text-lg text-ink-primary">
                  Teilnehmer ({room.players.length})
                </h3>
              </div>
              <button
                onClick={() => setShowPlayersModal(false)}
                className="p-1.5 rounded-lg text-ink-muted hover:text-ink-primary hover:bg-theater-850 transition-colors"
                aria-label="Schließen"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {room.players.map(player => {
                const isMe = player.id === currentPlayerId;
                const playerCount = room.movies.filter(m => m.suggestedBy?.id === player.id).length;
                return (
                  <div
                    key={player.id}
                    className={`p-3 rounded-lg border flex items-center justify-between gap-3 ${
                      isMe
                        ? 'bg-theater-850 border-cinema-red/50'
                        : 'bg-theater-950 border-ink-primary/10'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-lg bg-theater-900 border border-ink-primary/10 flex items-center justify-center text-ink-primary shrink-0">
                        <AvatarBadge avatar={player.avatar} className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-semibold text-sm text-ink-primary truncate">{player.name}</span>
                          {isMe && (
                            <span className="font-mono text-[9px] uppercase tracking-wider bg-cinema-red/15 text-cinema-red font-bold px-1.5 py-0.5 rounded border border-cinema-red/35">
                              Du
                            </span>
                          )}
                        </div>
                        {player.isHost && (
                          <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-cinema-gold font-bold">
                            <Crown className="w-3 h-3 fill-cinema-gold" />
                            <span>Host</span>
                          </span>
                        )}
                      </div>
                    </div>
                    <span className="font-mono text-xs text-ink-muted shrink-0 tabular-nums">
                      {playerCount} {playerCount === 1 ? 'Film' : 'Filme'}
                    </span>
                  </div>
                );
              })}
            </div>

            {onOpenShare && (
              <button
                onClick={() => {
                  setShowPlayersModal(false);
                  onOpenShare();
                }}
                className="w-full py-2.5 rounded-lg bg-cinema-red hover:bg-cinema-red-hover text-ink-primary border border-cinema-red text-xs font-bold flex items-center justify-center gap-2 transition-colors"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Weitere Freunde einladen</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
