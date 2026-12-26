import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Search, Film, Users, Heart, UserPlus, UserMinus, Star,
  X, Loader2, Clapperboard, Sparkles, Crown, TrendingUp,
  BookOpen, MessageSquare
} from 'lucide-react';
import { suppenstudiosAuth, UserSearchResult, User, isChefUser } from '../services/suppenstudiosAuth.js';
import { searchMoviesUniversal } from '../services/movieSearch.js';
import { soundFx } from '../services/soundEffects.js';
import { MoviePoster } from './MoviePoster.js';

interface MovieResult {
  id: string;
  title: string;
  year: string;
  poster: string;
  rating: number;
  genre: string[];
  plot?: string;
}

interface DiscoverPanelProps {
  onOpenAuth?: () => void;
  onOpenReview?: (movie: MovieResult) => void;
}

type SearchTab = 'movies' | 'users';

const QUICK_SEARCHES = ['Action', 'Horror', 'Romantik', 'Sci-Fi', 'Anime', 'Thriller'];

export const DiscoverPanel: React.FC<DiscoverPanelProps> = ({ onOpenAuth, onOpenReview }) => {
  const [tab, setTab] = useState<SearchTab>('movies');
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');

  const [movieResults, setMovieResults] = useState<MovieResult[]>([]);
  const [movieLoading, setMovieLoading] = useState(false);
  const [movieError, setMovieError] = useState<string | null>(null);
  const [favChanged, setFavChanged] = useState(0);

  const [userResults, setUserResults] = useState<UserSearchResult[]>([]);
  const [userLoading, setUserLoading] = useState(false);
  const [followChanged, setFollowChanged] = useState(0);

  const [currentUser, setCurrentUser] = useState<User | null>(suppenstudiosAuth.getUser());
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const unsub = suppenstudiosAuth.subscribe(setCurrentUser);
    return unsub;
  }, []);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(query), 300);
    return () => clearTimeout(t);
  }, [query]);

  useEffect(() => {
    if (tab !== 'movies') return;
    if (!debouncedQuery.trim()) { setMovieResults([]); return; }

    let cancelled = false;
    setMovieLoading(true);
    setMovieError(null);

    searchMoviesUniversal({ query: debouncedQuery.trim() })
      .then(results => {
        if (!cancelled) {
          setMovieResults((results || []).slice(0, 16));
          setMovieLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setMovieError('Suche fehlgeschlagen');
          setMovieLoading(false);
        }
      });

    return () => { cancelled = true; };
  }, [debouncedQuery, tab]);

  useEffect(() => {
    if (tab !== 'users') return;
    if (!debouncedQuery.trim()) { setUserResults([]); return; }

    let cancelled = false;
    setUserLoading(true);

    suppenstudiosAuth.searchUsers(debouncedQuery).then(results => {
      if (!cancelled) {
        setUserResults(results);
        setUserLoading(false);
      }
    });

    return () => { cancelled = true; };
  }, [debouncedQuery, tab]);

  const handleToggleFav = useCallback((movie: MovieResult) => {
    if (suppenstudiosAuth.isFavorite(movie.id)) {
      suppenstudiosAuth.removeFavorite(movie.id);
    } else {
      suppenstudiosAuth.addFavorite({
        id: movie.id,
        title: movie.title,
        year: movie.year,
        poster: movie.poster,
        plot: movie.plot ?? '',
        genre: movie.genre,
        rating: movie.rating,
      });
    }
    setFavChanged(n => n + 1);
    soundFx.playPop();
  }, []);

  const handleToggleFollow = useCallback((user: UserSearchResult) => {
    if (!currentUser) { onOpenAuth?.(); return; }
    if (suppenstudiosAuth.isFollowing(user.username)) {
      suppenstudiosAuth.unfollowUser(user.username);
    } else {
      suppenstudiosAuth.followUser(user.username, user.username);
    }
    setFollowChanged(n => n + 1);
    soundFx.playPop();
  }, [currentUser, onOpenAuth]);

  const hasResults = tab === 'movies' ? movieResults.length > 0 : userResults.length > 0;
  const isLoading  = tab === 'movies' ? movieLoading : userLoading;
  const showEmpty  = debouncedQuery.trim() && !isLoading && !hasResults;

  // keep counters referenced to preserve reactive re-renders
  void favChanged;
  void followChanged;
  void movieError;

  return (
    <div className="w-full max-w-4xl mx-auto mt-8 space-y-4">
      {/* ─── Search Bar ─────────────────────────────── */}
      <div className="glass-panel p-2 rounded-xl space-y-2 sm:space-y-0 sm:flex sm:items-center sm:gap-2.5 focus-within:border-cinema-red/60 transition-colors">
        {/* Tab segmented control */}
        <div className="flex bg-theater-950 rounded-lg border border-ink-primary/15 overflow-hidden divide-x divide-ink-primary/15 shrink-0">
          <button
            type="button"
            onClick={() => { setTab('movies'); soundFx.playPop(); inputRef.current?.focus(); }}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3.5 py-2 font-mono text-[11px] uppercase tracking-wider font-bold transition-colors ${
              tab === 'movies'
                ? 'bg-cinema-red text-ink-primary'
                : 'text-ink-muted hover:text-ink-primary hover:bg-theater-850'
            }`}
          >
            <Film className="w-3.5 h-3.5" />
            <span>Filme</span>
          </button>
          <button
            type="button"
            onClick={() => { setTab('users'); soundFx.playPop(); inputRef.current?.focus(); }}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3.5 py-2 font-mono text-[11px] uppercase tracking-wider font-bold transition-colors ${
              tab === 'users'
                ? 'bg-cinema-green text-ink-primary'
                : 'text-ink-muted hover:text-ink-primary hover:bg-theater-850'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Nutzer</span>
          </button>
        </div>

        <div className="hidden sm:block w-px h-6 bg-ink-primary/10 shrink-0" />

        <div className="relative flex-1 flex items-center">
          <Search className="w-4 h-4 absolute left-3 text-ink-muted pointer-events-none" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder={tab === 'movies' ? 'Film suchen — Titel, Genre, Regie...' : 'Nutzer suchen — Username eingeben...'}
            className="w-full bg-theater-950 sm:bg-transparent border sm:border-0 border-ink-primary/10 rounded-lg sm:rounded-none pl-9 pr-9 py-2 text-sm text-ink-primary placeholder:text-ink-faint focus:outline-none"
          />

          <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center">
            {isLoading ? (
              <Loader2 className="w-4 h-4 text-cinema-red animate-spin" />
            ) : query ? (
              <button
                type="button"
                onClick={() => { setQuery(''); soundFx.playPop(); inputRef.current?.focus(); }}
                className="p-1 text-ink-muted hover:text-ink-primary hover:bg-theater-850 rounded-md transition-colors"
                title="Löschen"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            ) : null}
          </div>
        </div>
      </div>

      {/* ─── Quick Searches ─────────────────────────── */}
      {tab === 'movies' && !query && (
        <div className="flex items-center gap-2 flex-wrap px-1">
          <span className="font-mono text-[10px] font-bold text-ink-muted uppercase tracking-wider">Quick:</span>
          {QUICK_SEARCHES.map(term => (
            <button
              key={term}
              onClick={() => { setQuery(term); soundFx.playPop(); }}
              className="font-mono text-[10px] uppercase tracking-wider font-semibold px-2.5 py-1 rounded-md bg-theater-900 border border-ink-primary/15 text-ink-secondary hover:border-cinema-red/60 hover:text-ink-primary hover:bg-theater-850 transition-colors"
            >
              {term}
            </button>
          ))}
        </div>
      )}

      {/* ─── Results ────────────────────────────────── */}
      {hasResults && (
        <div className="animate-slideUp">
          {tab === 'movies' && (
            <div>
              <p className="font-mono text-[10px] text-ink-muted uppercase tracking-wider mb-3 px-1">
                {movieResults.length} Ergebnisse für „{debouncedQuery}“
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {movieResults.map(movie => {
                  const isFav = suppenstudiosAuth.isFavorite(movie.id);
                  return (
                    <div
                      key={movie.id}
                      onClick={() => onOpenReview?.(movie)}
                      className="group relative rounded-xl overflow-hidden bg-theater-900 border border-ink-primary/10 hover:border-cinema-gold/45 transition-colors cursor-pointer flex flex-col p-3"
                    >
                      <div className="flex gap-3">
                        <div className="relative w-20 sm:w-24 aspect-[2/3] shrink-0 rounded-lg overflow-hidden poster-scanlines bg-theater-950 cinema-poster-frame">
                          <MoviePoster
                            src={movie.poster}
                            title={movie.title}
                            year={movie.year}
                            tmdbSize="w342"
                            imgClassName="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />

                          <div className="absolute top-1.5 left-1.5 bg-theater-950/90 px-1.5 py-0.5 rounded font-mono text-[10px] font-bold text-cinema-gold flex items-center gap-0.5 border border-cinema-gold/40 tabular-nums">
                            <Star className="w-2.5 h-2.5 fill-cinema-gold" />
                            {movie.rating}
                          </div>
                        </div>

                        <div className="flex-1 min-w-0 flex flex-col justify-between">
                          <div>
                            <div className="flex items-start justify-between gap-1">
                              <h4 className="font-display text-sm font-bold text-ink-primary line-clamp-1 group-hover:text-cinema-red transition-colors">
                                {movie.title}
                              </h4>
                              <button
                                onClick={(e) => { e.stopPropagation(); handleToggleFav(movie); }}
                                className={`p-1.5 rounded-md border transition-colors shrink-0 ${
                                  isFav
                                    ? 'bg-cinema-red text-ink-primary border-cinema-red'
                                    : 'bg-theater-950 border-ink-primary/15 text-ink-muted hover:text-cinema-red hover:border-cinema-red/50'
                                }`}
                                title={isFav ? 'Aus Favoriten entfernen' : 'Zu Favoriten hinzufügen'}
                              >
                                <Heart className={`w-3 h-3 ${isFav ? 'fill-ink-primary' : ''}`} />
                              </button>
                            </div>

                            <div className="flex items-center gap-2 font-mono text-[10px] text-ink-muted mt-0.5 flex-wrap">
                              <span>{movie.year}</span>
                              {movie.genre?.[0] && <span>· {movie.genre.slice(0, 2).join(', ')}</span>}
                            </div>

                            <p className="text-[11px] text-ink-muted line-clamp-2 mt-1.5 leading-relaxed">
                              {movie.plot || 'Keine Beschreibung verfügbar.'}
                            </p>
                          </div>

                          <div className="pt-2 flex items-center justify-between border-t border-ink-primary/10 mt-1">
                            <span className="font-mono text-[10px] uppercase tracking-wider text-ink-muted flex items-center gap-1">
                              <BookOpen className="w-3 h-3" />
                              Details
                            </span>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onOpenReview?.(movie);
                              }}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-cinema-red/15 hover:bg-cinema-red/25 border border-cinema-red/40 text-cinema-red font-mono text-[10px] font-bold transition-colors"
                            >
                              <MessageSquare className="w-3 h-3" />
                              Review
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'users' && (
            <div>
              <p className="font-mono text-[10px] text-ink-muted uppercase tracking-wider mb-3 px-1">
                {userResults.length} Nutzer gefunden
              </p>
              <div className="space-y-2">
                {userResults.map(user => {
                  const isChef = isChefUser(user);
                  const following = suppenstudiosAuth.isFollowing(user.username);
                  return (
                    <div
                      key={user.username}
                      className={`flex items-center gap-4 p-3.5 rounded-xl border transition-colors ${
                        isChef
                          ? 'bg-theater-900 border-cinema-gold/40'
                          : 'bg-theater-900 border-ink-primary/10 hover:border-cinema-green/40'
                      }`}
                    >
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-base font-bold shrink-0 ${
                        isChef
                          ? 'bg-cinema-gold text-theater-950'
                          : 'bg-cinema-green/15 text-cinema-green border border-cinema-green/40'
                      }`}>
                        {isChef ? <Crown className="w-5 h-5" /> : user.username.substring(0, 1).toUpperCase()}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className={`font-display text-sm font-bold ${isChef ? 'text-cinema-gold' : 'text-ink-primary'}`}>
                            {user.username}
                          </span>
                          {isChef && (
                            <span className="chef-badge">
                              <Crown className="w-2.5 h-2.5" />Chef
                            </span>
                          )}
                        </div>
                        {user.favoriteCount !== undefined && (
                          <p className="font-mono text-[10px] text-ink-muted flex items-center gap-1 mt-0.5">
                            <Heart className="w-2.5 h-2.5 text-cinema-red" />
                            {user.favoriteCount} Favoriten
                          </p>
                        )}
                      </div>

                      <button
                        onClick={() => handleToggleFollow(user)}
                        className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                          following
                            ? 'bg-cinema-green/15 border-cinema-green/40 text-cinema-green hover:bg-cinema-red/10 hover:border-cinema-red/40 hover:text-cinema-red'
                            : 'bg-theater-850 border-ink-primary/15 text-ink-secondary hover:border-cinema-green/50 hover:text-cinema-green'
                        }`}
                      >
                        {following
                          ? <><UserMinus className="w-3.5 h-3.5" />Gefolgt</>
                          : <><UserPlus className="w-3.5 h-3.5" />Folgen</>
                        }
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ─── Empty state ────────────────────────────── */}
      {showEmpty && (
        <div className="text-center py-8 space-y-2 animate-slideUp">
          {tab === 'movies'
            ? <><Clapperboard className="w-9 h-9 mx-auto text-ink-faint mb-2" /><p className="text-sm text-ink-muted">Keine Filme für „{debouncedQuery}“ gefunden</p></>
            : <><Users className="w-9 h-9 mx-auto text-ink-faint mb-2" /><p className="text-sm text-ink-muted">Kein Suppenstudios-Nutzer namens „{debouncedQuery}“ gefunden</p><p className="text-xs text-ink-faint">Es kann nur registrierten Accounts gefolgt werden.</p></>
          }
        </div>
      )}

      {/* ─── Footer hint (no query) ─────────────────── */}
      {!query && !hasResults && (
        <div className="flex items-center justify-center gap-4 py-1 font-mono text-[10px] uppercase tracking-wider text-ink-muted">
          <span className="flex items-center gap-1.5">
            <TrendingUp className="w-3 h-3 text-cinema-red" />
            Millionen Filme
          </span>
          <span className="text-ink-faint">·</span>
          <span className="flex items-center gap-1.5">
            <Sparkles className="w-3 h-3 text-cinema-gold" />
            Community folgen
          </span>
        </div>
      )}
    </div>
  );
};
