import React, { useState, useEffect, useCallback } from 'react';
import {
  Heart, HeartOff, X, Star, Search, FolderHeart,
  Users, UserPlus, UserMinus, Bookmark, Trash2, ChevronDown, ArrowRight, Sparkles, Check,
  Loader2, AlertCircle, CheckCircle2
} from 'lucide-react';
import { suppenstudiosAuth, FavoriteMovie, FollowedUser } from '../services/suppenstudiosAuth.js';
import { soundFx } from '../services/soundEffects.js';
import { MoviePoster } from './MoviePoster.js';

interface FavoritesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPickMovie?: (movie: FavoriteMovie) => void;
  alreadyAddedIds?: string[];
  onOpenAuth?: () => void;
}

type Tab = 'favorites' | 'social';
type SortKey = 'date' | 'rating' | 'title';

const LIST_NAMES = ['Alle', 'Horror-Abend', 'Familien-Filme', 'Action', 'Romantik', 'Sci-Fi', 'Sonstiges'];

export const FavoritesModal: React.FC<FavoritesModalProps> = ({
  isOpen,
  onClose,
  onPickMovie,
  alreadyAddedIds = [],
  onOpenAuth
}) => {
  const currentUser = suppenstudiosAuth.getUser();
  const [tab, setTab] = useState<Tab>('favorites');
  const [favorites, setFavorites] = useState<FavoriteMovie[]>([]);
  const [following, setFollowing] = useState<FollowedUser[]>([]);
  const [sortBy, setSortBy] = useState<SortKey>('date');
  const [filterList, setFilterList] = useState('Alle');
  const [search, setSearch] = useState('');

  const [followInput, setFollowInput] = useState('');
  const [followLoading, setFollowLoading] = useState(false);
  const [followError, setFollowError] = useState<string | null>(null);
  const [followSuccess, setFollowSuccess] = useState<string | null>(null);
  const [selectedFollowed, setSelectedFollowed] = useState<string | null>(null);
  const [followedFavs, setFollowedFavs] = useState<FavoriteMovie[]>([]);

  const reload = useCallback(() => {
    setFavorites(suppenstudiosAuth.getFavorites());
    setFollowing(suppenstudiosAuth.getFollowing());
  }, []);

  useEffect(() => {
    if (isOpen) {
      reload();
      setSearch('');
      setFilterList('Alle');
      setFollowError(null);
      setFollowSuccess(null);
    }
  }, [isOpen, reload]);

  useEffect(() => {
    const unsub = suppenstudiosAuth.subscribeFavorites(reload);
    return unsub;
  }, [reload]);

  useEffect(() => {
    if (selectedFollowed) {
      setFollowedFavs(suppenstudiosAuth.getFollowedUserFavorites(selectedFollowed));
    }
  }, [selectedFollowed]);

  if (!isOpen) return null;

  const isPick = !!onPickMovie;

  const visibleFavs = favorites
    .filter(f => filterList === 'Alle' || f.listName === filterList)
    .filter(f =>
      search ? f.title.toLowerCase().includes(search.toLowerCase()) : true
    )
    .sort((a, b) => {
      if (sortBy === 'date')   return b.addedAt - a.addedAt;
      if (sortBy === 'rating') return b.rating - a.rating;
      return a.title.localeCompare(b.title);
    });

  const handleFollow = async () => {
    const name = followInput.trim();
    if (!name || !currentUser) return;
    setFollowLoading(true);
    setFollowError(null);
    setFollowSuccess(null);

    try {
      const res = await suppenstudiosAuth.followUserVerified(name);
      if (res.success && res.user) {
        soundFx.playPop();
        setFollowSuccess(`Du folgst jetzt „${res.user.username}“`);
        setFollowInput('');
        reload();
        setTimeout(() => setFollowSuccess(null), 3500);
      } else {
        setFollowError(res.error || 'Nutzer nicht gefunden');
        setTimeout(() => setFollowError(null), 4000);
      }
    } catch (err: any) {
      setFollowError(err.message || 'Fehler beim Folgen');
      setTimeout(() => setFollowError(null), 4000);
    } finally {
      setFollowLoading(false);
    }
  };

  const handleUnfollow = (username: string) => {
    suppenstudiosAuth.unfollowUser(username);
    if (selectedFollowed === username) setSelectedFollowed(null);
    reload();
  };

  const handleSetList = (movieId: string, listName: string) => {
    suppenstudiosAuth.updateFavoriteList(movieId, listName);
    reload();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80 animate-fadeIn">
      <div className="relative w-full sm:max-w-2xl bg-theater-900 border border-ink-primary/15 sm:rounded-xl overflow-hidden flex flex-col max-h-[92vh] sm:max-h-[85vh] animate-slideUp">

        {/* Header */}
        <div className="px-5 py-4 border-b border-ink-primary/10 bg-theater-950 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-cinema-red border border-cinema-red">
              <Heart className="w-4 h-4 text-ink-primary fill-ink-primary" />
            </div>
            <div>
              <h2 className="font-display font-bold text-base text-ink-primary">
                {isPick ? 'Film aus Favoriten wählen' : 'Meine Favoriten'}
              </h2>
              <p className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                {isPick ? 'Auswahl für den Vorschlags-Pool' : `${favorites.length} gespeicherte Filme`}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-ink-muted hover:text-ink-primary hover:bg-theater-850 transition-colors" aria-label="Schließen">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        {!isPick && (
          <div className="flex border-b border-ink-primary/10 shrink-0 bg-theater-950">
            {[
              { id: 'favorites' as Tab, label: 'Meine Filme', icon: Heart },
              { id: 'social' as Tab,    label: 'Gefolgte',    icon: Users },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={`flex-1 flex items-center justify-center gap-2 py-3 font-mono text-[11px] uppercase tracking-wider font-bold transition-colors border-b-2 ${
                  tab === id
                    ? 'border-cinema-red text-ink-primary'
                    : 'border-transparent text-ink-muted hover:text-ink-primary'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </button>
            ))}
          </div>
        )}

        {/* FAVORITES TAB */}
        {(tab === 'favorites' || isPick) && (
          <div className="flex flex-col flex-1 overflow-hidden">
            <div className="px-4 py-3 flex flex-wrap items-center gap-2 border-b border-ink-primary/10 shrink-0">
              <div className="relative flex-1 min-w-[140px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-ink-muted" />
                <input
                  type="text"
                  placeholder="Suche in Favoriten..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs bg-theater-950 border border-ink-primary/15 rounded-lg text-ink-primary placeholder:text-ink-faint focus:outline-none focus:border-cinema-red transition-colors"
                />
              </div>

              <select
                value={sortBy}
                onChange={e => setSortBy(e.target.value as SortKey)}
                className="px-3 py-2 text-xs bg-theater-950 border border-ink-primary/15 rounded-lg text-ink-secondary focus:outline-none focus:border-cinema-red transition-colors cursor-pointer"
              >
                <option value="date">Zuletzt hinzugefügt</option>
                <option value="rating">Beste Bewertung</option>
                <option value="title">A – Z</option>
              </select>

              <select
                value={filterList}
                onChange={e => setFilterList(e.target.value)}
                className="px-3 py-2 text-xs bg-theater-950 border border-ink-primary/15 rounded-lg text-ink-secondary focus:outline-none focus:border-cinema-red transition-colors cursor-pointer"
              >
                {LIST_NAMES.map(n => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {!currentUser ? (
                <div className="text-center py-12 space-y-3">
                  <Heart className="w-10 h-10 mx-auto text-ink-faint" />
                  <p className="text-sm text-ink-muted font-medium">Melde dich an, um Favoriten zu speichern</p>
                  <button
                    onClick={onOpenAuth}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-cinema-red hover:bg-cinema-red-hover text-ink-primary font-semibold text-xs border border-cinema-red transition-colors"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Anmelden / Registrieren
                  </button>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-ink-faint mt-2">Gäste: lokale Speicherung</p>
                </div>
              ) : visibleFavs.length === 0 ? (
                <div className="text-center py-12 space-y-2">
                  <FolderHeart className="w-10 h-10 mx-auto text-ink-faint" />
                  <p className="text-sm text-ink-muted">
                    {search ? 'Keine Ergebnisse' : 'Noch keine Favoriten'}
                  </p>
                  <p className="text-xs text-ink-faint">
                    Füge Filme über das Herz-Icon in der Filmsuche hinzu!
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {visibleFavs.map(movie => {
                    const alreadyAdded = alreadyAddedIds.includes(movie.id);
                    return (
                      <div
                        key={movie.id}
                        className={`flex gap-3 p-3 rounded-xl border transition-colors group ${
                          alreadyAdded
                            ? 'bg-theater-950 border-ink-primary/5 opacity-60'
                            : 'bg-theater-950 border-ink-primary/10 hover:border-cinema-gold/45 cursor-pointer'
                        }`}
                        onClick={() => !alreadyAdded && isPick && onPickMovie?.(movie)}
                      >
                        <div className="w-14 h-20 rounded-md overflow-hidden shrink-0 bg-theater-900 poster-scanlines cinema-poster-frame">
                          <MoviePoster
                            src={movie.poster}
                            title={movie.title}
                            year={movie.year}
                            tmdbSize="w92"
                            compact
                          />
                        </div>

                        <div className="flex-1 min-w-0 flex flex-col justify-between">
                          <div>
                            <h4 className="font-display font-bold text-sm text-ink-primary line-clamp-1">
                              {movie.title}
                            </h4>
                            <div className="flex items-center gap-2 mt-0.5 font-mono tabular-nums">
                              <span className="text-[10px] text-ink-muted">{movie.year}</span>
                              <span className="text-[10px] text-cinema-gold flex items-center gap-0.5">
                                <Star className="w-2.5 h-2.5 fill-cinema-gold" />
                                {movie.rating}
                              </span>
                            </div>
                            <p className="text-[11px] text-ink-muted line-clamp-2 mt-1 leading-relaxed">
                              {movie.plot}
                            </p>
                          </div>

                          <div className="flex items-center justify-between mt-2">
                            {!isPick ? (
                              <>
                                <div className="relative">
                                  <select
                                    value={movie.listName || ''}
                                    onChange={e => {
                                      e.stopPropagation();
                                      handleSetList(movie.id, e.target.value);
                                    }}
                                    onClick={e => e.stopPropagation()}
                                    className="font-mono text-[9px] uppercase tracking-wider bg-theater-900 border border-ink-primary/10 rounded-md px-2 py-0.5 text-ink-secondary focus:outline-none appearance-none pr-4 cursor-pointer"
                                  >
                                    <option value="">Keine Liste</option>
                                    {LIST_NAMES.slice(1).map(n => <option key={n} value={n}>{n}</option>)}
                                  </select>
                                  <ChevronDown className="absolute right-1 top-1/2 -translate-y-1/2 w-2.5 h-2.5 text-ink-muted pointer-events-none" />
                                </div>
                                <button
                                  onClick={e => { e.stopPropagation(); suppenstudiosAuth.removeFavorite(movie.id); }}
                                  className="p-1 rounded-md text-ink-faint hover:text-cinema-red hover:bg-cinema-red/10 transition-colors"
                                  title="Aus Favoriten entfernen"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </>
                            ) : (
                              <div className="flex items-center justify-between w-full">
                                {alreadyAdded ? (
                                  <span className="font-mono text-[10px] uppercase tracking-wider text-cinema-green font-bold flex items-center gap-1">
                                    <Check className="w-3 h-3" /> Im Pool
                                  </span>
                                ) : (
                                  <span className="font-mono text-[10px] uppercase tracking-wider text-cinema-red font-bold flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <ArrowRight className="w-3 h-3" /> Vorschlagen
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* SOCIAL TAB */}
        {tab === 'social' && !isPick && (
          <div className="flex flex-col flex-1 overflow-hidden">
            {!currentUser ? (
              <div className="text-center py-12 space-y-3 p-6">
                <Users className="w-10 h-10 mx-auto text-ink-faint" />
                <p className="text-sm text-ink-muted">Anmelden erforderlich</p>
                <button onClick={onOpenAuth} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-cinema-red text-ink-primary text-xs font-semibold border border-cinema-red">
                  <Sparkles className="w-3.5 h-3.5" /> Anmelden
                </button>
              </div>
            ) : (
              <div className="flex flex-1 overflow-hidden">
                <div className="w-56 sm:w-64 border-r border-ink-primary/10 flex flex-col shrink-0 bg-theater-950">
                  <div className="p-3 border-b border-ink-primary/10 space-y-2">
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        placeholder="Nutzername suchen..."
                        value={followInput}
                        onChange={e => {
                          setFollowInput(e.target.value);
                          if (followError) setFollowError(null);
                        }}
                        onKeyDown={e => e.key === 'Enter' && !followLoading && handleFollow()}
                        disabled={followLoading}
                        className="flex-1 min-w-0 px-3 py-1.5 text-xs bg-theater-900 border border-ink-primary/15 rounded-lg text-ink-primary placeholder:text-ink-faint focus:outline-none focus:border-cinema-gold transition-colors disabled:opacity-50"
                      />
                      <button
                        onClick={handleFollow}
                        disabled={followLoading || !followInput.trim()}
                        className="shrink-0 p-2 rounded-lg bg-cinema-gold/15 hover:bg-cinema-gold/25 text-cinema-gold border border-cinema-gold/40 transition-colors flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed"
                        title="Nutzer prüfen & folgen"
                      >
                        {followLoading ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-cinema-gold" />
                        ) : (
                          <UserPlus className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>

                    {followError && (
                      <div className="flex items-start gap-1.5 p-2 rounded-md bg-cinema-red/10 border border-cinema-red/35 text-ink-primary text-[11px] leading-tight animate-fadeIn">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-cinema-red" />
                        <span>{followError}</span>
                      </div>
                    )}

                    {followSuccess && (
                      <div className="flex items-center gap-1.5 p-2 rounded-md bg-cinema-green/10 border border-cinema-green/35 text-cinema-green text-[11px] leading-tight animate-fadeIn">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>{followSuccess}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex-1 overflow-y-auto p-2 space-y-1">
                    <p className="font-mono text-[10px] text-ink-muted uppercase tracking-wider px-2 py-1 font-bold">
                      Gefolgte ({following.length})
                    </p>
                    {following.length === 0 ? (
                      <p className="text-[11px] text-ink-faint text-center py-4">Noch niemandem gefolgt</p>
                    ) : following.map(f => (
                      <div
                        key={f.username}
                        onClick={() => setSelectedFollowed(f.username)}
                        className={`flex items-center gap-2 p-2 rounded-lg cursor-pointer transition-colors group border ${
                          selectedFollowed === f.username
                            ? 'bg-cinema-gold/10 border-cinema-gold/40'
                            : 'hover:bg-theater-900 border-transparent'
                        }`}
                      >
                        <div className="w-7 h-7 rounded-md bg-cinema-red flex items-center justify-center font-mono text-ink-primary text-xs font-bold shrink-0">
                          {f.username.substring(0, 1).toUpperCase()}
                        </div>
                        <span className="text-xs text-ink-primary font-medium truncate flex-1">
                          {f.username}
                        </span>
                        <button
                          onClick={e => { e.stopPropagation(); handleUnfollow(f.username); }}
                          className="opacity-0 group-hover:opacity-100 p-0.5 text-ink-faint hover:text-cinema-red transition-colors"
                        >
                          <UserMinus className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-4">
                  {!selectedFollowed ? (
                    <div className="text-center py-10 text-ink-muted text-xs space-y-2">
                      <Bookmark className="w-9 h-9 mx-auto text-ink-faint" />
                      <p>Wähle einen Account, um dessen Favoriten zu sehen</p>
                    </div>
                  ) : followedFavs.length === 0 ? (
                    <div className="text-center py-10 text-ink-muted text-xs space-y-2">
                      <HeartOff className="w-8 h-8 mx-auto text-ink-faint" />
                      <p><strong className="text-ink-primary">{selectedFollowed}</strong> hat noch keine öffentlichen Favoriten</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <p className="font-mono text-[10px] uppercase tracking-wider text-ink-muted font-bold mb-3 flex items-center gap-1.5">
                        <Heart className="w-3 h-3 text-cinema-red" />
                        Favoriten von <span className="text-ink-primary">{selectedFollowed}</span>
                      </p>
                      {followedFavs.map(movie => (
                        <div key={movie.id} className="flex gap-2.5 p-2.5 rounded-lg bg-theater-950 border border-ink-primary/10 hover:border-cinema-gold/40 transition-colors cursor-pointer group">
                          <div className="w-10 h-14 rounded-md overflow-hidden shrink-0 bg-theater-900 cinema-poster-frame">
                            <MoviePoster
                              src={movie.poster}
                              title={movie.title}
                              year={movie.year}
                              tmdbSize="w92"
                              compact
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-display text-xs font-bold text-ink-primary line-clamp-1">{movie.title}</p>
                            <p className="font-mono text-[10px] text-ink-muted flex items-center gap-1 mt-0.5 tabular-nums">
                              <span>{movie.year}</span>
                              <span>·</span>
                              <span className="flex items-center gap-0.5 text-cinema-gold font-bold">
                                <Star className="w-2.5 h-2.5 fill-cinema-gold" />
                                {movie.rating}
                              </span>
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
