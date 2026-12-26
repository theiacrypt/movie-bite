import React, { useState, useEffect } from 'react';
import {
  Film, Sparkles, ArrowRight, PlusCircle, Users, Heart, Star, Crown, MessageSquare
} from 'lucide-react';
import { AvatarPicker } from './AvatarPicker.js';
import { DiscoverPanel } from './DiscoverPanel.js';
import { TrendingReviews } from './TrendingReviews.js';
import { MoviePoster } from './MoviePoster.js';
import { soundFx } from '../services/soundEffects.js';
import { suppenstudiosAuth, Review, User } from '../services/suppenstudiosAuth.js';
import { tasteProfileService, WatchedMovieItem } from '../services/tasteProfile.js';
import { parseReviewContent, formatReviewDate } from '../utils/reviewParser.js';

interface WelcomeScreenProps {
  onCreateRoom: (name: string, avatar: string, settings?: { maxSuggestionsPerPlayer: number }) => void;
  onJoinRoom: (code: string, name: string, avatar: string) => void;
  initialRoomCode?: string;
  error?: string | null;
  loading?: boolean;
  onOpenAuth?: () => void;
  onOpenReview?: (movieId: string, movieTitle: string, moviePoster?: string) => void;
}

const FILM_FRAMES = Array.from({ length: 24 });

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  onCreateRoom,
  onJoinRoom,
  initialRoomCode = '',
  error,
  loading = false,
  onOpenAuth,
  onOpenReview
}) => {
  const [tab, setTab] = useState<'create' | 'join'>(initialRoomCode ? 'join' : 'create');
  const [name, setName] = useState(() => {
    if (typeof localStorage !== 'undefined') {
      return localStorage.getItem('movie_bite_player_name') || '';
    }
    return '';
  });
  const [avatar, setAvatar] = useState(() => {
    if (typeof localStorage !== 'undefined') {
      return localStorage.getItem('movie_bite_player_avatar') || 'film';
    }
    return 'film';
  });
  const [maxSuggestions, setMaxSuggestions] = useState<number>(3);
  const [roomCode, setRoomCode] = useState(initialRoomCode);
  const [currentUser, setCurrentUser] = useState<User | null>(suppenstudiosAuth.getUser());
  const [chefReviews, setChefReviews] = useState<Review[]>([]);
  const [myFavCount, setMyFavCount] = useState(0);
  const [unreviewedWatched, setUnreviewedWatched] = useState<WatchedMovieItem[]>([]);

  useEffect(() => {
    if (initialRoomCode) { setRoomCode(initialRoomCode); setTab('join'); }
  }, [initialRoomCode]);

  useEffect(() => {
    const unsubAuth = suppenstudiosAuth.subscribe(user => {
      setCurrentUser(user);
      setMyFavCount(suppenstudiosAuth.getFavorites().length);
      if (user && !name) {
        setName(user.username);
      }
    });

    const updateTaste = () => {
      setUnreviewedWatched(tasteProfileService.getUnreviewedWatchedMovies());
    };

    updateTaste();
    const unsubTaste = tasteProfileService.subscribe(updateTaste);

    return () => {
      unsubAuth();
      unsubTaste();
    };
  }, []);

  useEffect(() => {
    suppenstudiosAuth.getUserReviews('chef').then(res => {
      if (res.reviews && res.reviews.length > 0) {
        setChefReviews(res.reviews.slice(0, 3));
      } else {
        suppenstudiosAuth.getUserReviews('SuppenChris').then(r2 => {
          setChefReviews((r2.reviews || []).slice(0, 3));
        });
      }
    });
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    soundFx.playPop();
    if (tab === 'create') {
      onCreateRoom(name || 'Kino-Fan', avatar, { maxSuggestionsPerPlayer: maxSuggestions });
    } else {
      if (!roomCode.trim()) return;
      onJoinRoom(roomCode.trim().toUpperCase(), name || 'Gast', avatar);
    }
  };

  return (
    <div className="min-h-[calc(100vh-65px)] flex flex-col items-center justify-center px-4 py-8 sm:py-10 relative overflow-hidden">

      {/* ─── Subtle 35mm Film Strip Background ─────── */}
      <div className="film-strip-bg" aria-hidden="true">
        <div className="film-strip-column" style={{ left: '5%' }}>
          {FILM_FRAMES.map((_, i) => <div key={i} className="film-strip-frame" />)}
        </div>
        <div className="film-strip-column" style={{ left: '25%', animationDuration: '32s', animationDirection: 'reverse' }}>
          {FILM_FRAMES.map((_, i) => <div key={i} className="film-strip-frame" />)}
        </div>
        <div className="film-strip-column" style={{ left: '70%', animationDuration: '28s' }}>
          {FILM_FRAMES.map((_, i) => <div key={i} className="film-strip-frame" />)}
        </div>
        <div className="film-strip-column" style={{ left: '88%', animationDuration: '36s', animationDirection: 'reverse' }}>
          {FILM_FRAMES.map((_, i) => <div key={i} className="film-strip-frame" />)}
        </div>
      </div>

      <div className="w-full max-w-4xl relative z-10 flex flex-col lg:flex-row gap-5 items-start justify-center">

        {/* ─── Main Card (Editorial Print Panel) ─── */}
        <div className="w-full lg:max-w-md glass-panel rounded-xl p-6 sm:p-8 relative overflow-hidden">
          <div className="hero-grid-bg" aria-hidden="true" />

          <div className="relative z-10">
            {/* Hero */}
            <div className="text-center mb-6">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded border border-cinema-gold/40 bg-theater-950 font-mono text-[10px] uppercase tracking-[0.14em] text-cinema-gold mb-4">
                <Film className="w-3 h-3 text-cinema-red" />
                <span>35mm Programm // Filmabend</span>
              </div>
              <h2 className="font-display font-bold text-3xl sm:text-[2rem] tracking-tight text-ink-primary leading-[1.12]">
                Gemeinsam Filme{' '}
                <em className="italic text-cinema-red font-bold">entscheiden</em>
              </h2>
              <p className="font-serif text-sm text-ink-muted mt-2.5 leading-relaxed">
                Zwei Runden ohne Endlos-Diskussion: Erst Vorschläge sammeln, dann mit Likes &amp; Dislikes den Sieger küren.
              </p>
            </div>

            {/* Tab Switcher */}
            <div className="grid grid-cols-2 bg-theater-950 rounded-lg mb-6 border border-ink-primary/15 overflow-hidden divide-x divide-ink-primary/15">
              {[
                { id: 'create' as const, label: 'Raum erstellen', icon: PlusCircle },
                { id: 'join'   as const, label: 'Raum beitreten', icon: Users },
              ].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => { setTab(id); soundFx.playPop(); }}
                  className={`py-2.5 font-semibold text-xs transition-colors duration-150 flex items-center justify-center gap-1.5 ${
                    tab === id
                      ? 'bg-cinema-red text-ink-primary'
                      : 'text-ink-muted hover:text-ink-primary hover:bg-theater-850'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {label}
                </button>
              ))}
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-lg bg-cinema-red/10 border border-cinema-red/40 text-ink-primary text-xs text-center font-medium">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Avatar */}
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-wider text-ink-muted mb-1.5">
                  Avatar wählen
                </label>
                <AvatarPicker selectedAvatar={avatar} onSelect={a => setAvatar(a)} />
              </div>

              {/* Name */}
              <div>
                <label htmlFor="player-name-input" className="block font-mono text-[10px] uppercase tracking-wider text-ink-muted mb-1.5">
                  Dein Name / Spitzname
                </label>
                <input
                  id="player-name-input"
                  type="text"
                  required
                  autoComplete="nickname"
                  maxLength={20}
                  placeholder="Dein Name..."
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full bg-theater-950 border border-ink-primary/15 rounded-lg px-4 py-3 text-sm text-ink-primary placeholder:text-ink-faint focus:outline-none focus:border-cinema-red transition-colors duration-150"
                />
              </div>

              {/* Movie Suggestions Limit (Editorial Ledger) */}
              {tab === 'create' && (
                <div className="pt-3 editorial-ledger space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                      Vorschlagslimit // Host
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-cinema-gold">
                      {maxSuggestions === 0 ? 'Unbegrenzt' : `Max. ${maxSuggestions}`}
                    </span>
                  </div>
                  <div className="grid grid-cols-4 rounded-lg border border-ink-primary/15 bg-theater-950 divide-x divide-ink-primary/15 overflow-hidden">
                    {[
                      { val: 1, label: '1 Film' },
                      { val: 3, label: '3 Std.' },
                      { val: 5, label: '5 Filme' },
                      { val: 0, label: '∞' }
                    ].map(opt => (
                      <button
                        key={opt.val}
                        type="button"
                        onClick={() => { soundFx.playPop(); setMaxSuggestions(opt.val); }}
                        className={`py-2 font-mono text-[11px] font-bold transition-colors duration-150 text-center ${
                          maxSuggestions === opt.val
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

              {/* Room Code */}
              {tab === 'join' && (
                <div>
                  <label htmlFor="room-code-input" className="block font-mono text-[10px] uppercase tracking-wider text-ink-muted mb-1.5">
                    6-stelliger Raumcode
                  </label>
                  <input
                    id="room-code-input"
                    type="text"
                    required
                    autoComplete="off"
                    maxLength={6}
                    placeholder="LS4ZWR"
                    value={roomCode}
                    onChange={e => setRoomCode(e.target.value.toUpperCase())}
                    className="w-full bg-theater-950 border border-ink-primary/15 rounded-lg px-4 py-3 text-sm text-center font-mono font-bold tracking-[0.22em] tabular-nums text-cinema-gold placeholder:text-ink-faint focus:outline-none focus:border-cinema-gold transition-colors duration-150 uppercase"
                  />
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 py-3.5 px-4 rounded-lg bg-cinema-red hover:bg-cinema-red-hover text-ink-primary font-semibold text-sm flex items-center justify-center gap-2 border border-cinema-red transition-colors duration-150 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-ink-primary/30 border-t-ink-primary rounded-full animate-spin" />
                    <span>{tab === 'create' ? 'Raum wird erstellt...' : 'Raum wird betreten...'}</span>
                  </>
                ) : (
                  <>
                    <span>{tab === 'create' ? 'Raum öffnen & Freunde einladen' : 'Raum beitreten'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            {/* Feature row (editorial print metadata) */}
            <div className="mt-6 pt-5 editorial-ledger grid grid-cols-3 divide-x divide-ink-primary/10 text-center">
              <div className="flex flex-col items-center gap-1.5 px-2 text-ink-secondary">
                <Film className="w-4 h-4 text-cinema-red" />
                <span className="font-mono text-[10px] uppercase tracking-wider leading-tight">Live API</span>
              </div>
              <div className="flex flex-col items-center gap-1.5 px-2 text-ink-secondary">
                <Star className="w-4 h-4 text-cinema-gold" />
                <span className="font-mono text-[10px] uppercase tracking-wider leading-tight">Favoriten</span>
              </div>
              <div className="flex flex-col items-center gap-1.5 px-2 text-ink-secondary">
                <MessageSquare className="w-4 h-4 text-ink-primary" />
                <span className="font-mono text-[10px] uppercase tracking-wider leading-tight">Reviews</span>
              </div>
            </div>
          </div>
        </div>

        {/* ─── Side Widgets ─────────────────────────── */}
        <div className="w-full lg:w-72 flex flex-col gap-4">

          {/* Quick Stats (when logged in) */}
          {currentUser && (
            <div className="glass-panel rounded-xl p-4 animate-slideUp space-y-3">
              <p className="font-mono text-[10px] text-ink-muted uppercase tracking-wider">Dein Profil</p>

              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-cinema-red flex items-center justify-center text-ink-primary font-display font-bold text-base">
                  {currentUser.username.substring(0, 1).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-ink-primary truncate">{currentUser.username}</p>
                  <p className="font-mono text-[10px] text-ink-muted uppercase tracking-wider">Suppenstudios</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-center pt-1 editorial-ledger">
                <div className="pt-2.5">
                  <div className="flex items-center justify-center gap-1 text-cinema-red font-mono font-bold text-base tabular-nums">
                    <Heart className="w-3.5 h-3.5 fill-cinema-red" />
                    {myFavCount}
                  </div>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-ink-muted mt-0.5">Favoriten</p>
                </div>
                <div className="pt-2.5 border-l border-ink-primary/10">
                  <div className="flex items-center justify-center gap-1 text-cinema-gold font-mono font-bold text-base tabular-nums">
                    <Users className="w-3.5 h-3.5" />
                    {suppenstudiosAuth.getFollowing().length}
                  </div>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-ink-muted mt-0.5">Gefolgt</p>
                </div>
              </div>
            </div>
          )}

          {/* ─── Chef empfiehlt Widget ─────────────── */}
          {chefReviews.length > 0 && (
            <div className="glass-panel rounded-xl p-4 border-cinema-gold/30 animate-slideUp">
              <div className="flex items-center gap-2.5 mb-3.5">
                <div className="w-7 h-7 rounded-md bg-cinema-gold flex items-center justify-center shrink-0">
                  <Crown className="w-3.5 h-3.5 text-theater-950" />
                </div>
                <div>
                  <p className="font-mono text-[10px] font-bold text-cinema-gold uppercase tracking-wider">
                    Chef empfiehlt
                  </p>
                  <p className="text-[11px] text-ink-muted">Aktuelle Reviews aus dem Archiv</p>
                </div>
              </div>

              <div className="space-y-2.5">
                {chefReviews.map(review => {
                  const { cleanText: text, hasSpoiler, tags } = parseReviewContent(review.review_text);
                  const visibleTags = tags.slice(0, 3);
                  const extraTags = tags.length - visibleTags.length;
                  return (
                    <div
                      key={review.id}
                      className="p-3 rounded-lg bg-theater-950 border border-ink-primary/10 space-y-1.5 hover:border-cinema-gold/40 transition-colors cursor-pointer"
                      onClick={() => onOpenReview?.(review.movie_id, review.movie_title, review.movie_poster)}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-display text-xs font-bold text-ink-primary line-clamp-1 leading-tight">
                          {review.movie_title}
                        </p>
                        <span className="font-mono text-[11px] font-bold text-cinema-gold shrink-0 flex items-center gap-0.5 tabular-nums">
                          <Star className="w-3 h-3 fill-cinema-gold" />
                          {review.rating}
                        </span>
                      </div>
                      {hasSpoiler ? (
                        <p className="font-mono text-[10px] text-cinema-gold uppercase tracking-wider">
                          Spoiler-Warnung · Öffnen
                        </p>
                      ) : (
                        <>
                          {text && (
                            <p className="font-serif italic text-[11px] text-ink-muted leading-relaxed line-clamp-2">
                              „{text}“
                            </p>
                          )}
                          {visibleTags.length > 0 && (
                            <div className="flex flex-wrap gap-1 pt-0.5">
                              {visibleTags.map(tag => (
                                <span
                                  key={tag.id}
                                  className="font-mono text-[9px] px-1.5 py-0.5 rounded bg-cinema-gold/10 text-cinema-champagne border border-cinema-gold/25"
                                >
                                  {tag.label}
                                </span>
                              ))}
                              {extraTags > 0 && (
                                <span className="font-mono text-[9px] px-1.5 py-0.5 rounded bg-theater-850 text-ink-muted border border-ink-primary/10">
                                  +{extraTags}
                                </span>
                              )}
                            </div>
                          )}
                        </>
                      )}
                      <div className="flex items-center justify-between font-mono text-[9px] text-ink-faint pt-1">
                        <span className="flex items-center gap-1">
                          <MessageSquare className="w-2.5 h-2.5" />
                          {formatReviewDate(review.created_at, { day: '2-digit', month: 'short' })}
                        </span>
                        <span className="text-cinema-gold hover:underline">
                          Öffnen →
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* How it works — Editorial 01. / 02. / 03. */}
          {!currentUser && (
            <div className="glass-panel rounded-xl p-5 animate-slideUp">
              <p className="font-mono text-[10px] text-ink-muted uppercase tracking-[0.14em] mb-4">
                Programm-Ablauf
              </p>
              <div className="space-y-4">
                {[
                  { num: '01.', label: 'Raum erstellen', desc: 'Öffne einen Raum & teile das Ticket mit Freunden.' },
                  { num: '02.', label: 'Filme vorschlagen', desc: 'Sammelt Wunschfilme live oder aus euren Favoriten.' },
                  { num: '03.', label: 'Abstimmen & küren', desc: 'Likes, Dislikes & 1× Super-Vote bestimmen den Abend.' },
                ].map(({ num, label, desc }) => (
                  <div key={num} className="editorial-ledger pt-3 flex items-start gap-3">
                    <span className="font-mono text-sm font-bold text-cinema-red shrink-0 pt-0.5 tabular-nums">
                      {num}
                    </span>
                    <div>
                      <p className="font-display text-sm font-bold text-ink-primary leading-snug">{label}</p>
                      <p className="text-xs text-ink-muted mt-0.5 leading-relaxed">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ─── Ausstehende Film-Bewertungen ─── */}
      {unreviewedWatched.length > 0 && (
        <div className="w-full max-w-4xl mx-auto mt-6 p-4 sm:p-5 glass-panel rounded-xl border-cinema-gold/35 space-y-3 animate-slideUp">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-cinema-gold/15 text-cinema-gold border border-cinema-gold/35 shrink-0">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-ink-primary">
                  Wie fandest du diesen Film?
                </h3>
                <p className="text-xs text-ink-muted">
                  Zuletzt gemeinsam geschaut — bewerte ihn für dein Geschmacksprofil.
                </p>
              </div>
            </div>
            <span className="cinema-ticket-badge text-[10px] font-bold px-2.5 py-0.5 text-cinema-gold hidden sm:inline-flex shrink-0">
              {unreviewedWatched.length} Offen
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            {unreviewedWatched.slice(0, 2).map(item => (
              <div
                key={item.id}
                className="flex items-center gap-3 p-3 rounded-lg bg-theater-950 border border-ink-primary/10 hover:border-cinema-gold/40 transition-colors group"
              >
                <div className="w-12 h-16 rounded-md overflow-hidden bg-theater-900 shrink-0 cinema-poster-frame">
                  <MoviePoster src={item.poster} title={item.title} compact />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-display text-sm font-bold text-ink-primary truncate group-hover:text-cinema-gold transition-colors">
                    {item.title}
                  </h4>
                  <p className="font-mono text-[10px] text-ink-muted uppercase tracking-wider">
                    {item.roomCode ? `Raum ${item.roomCode}` : 'Filmabend-Gewinner'}
                  </p>
                  <button
                    onClick={() => onOpenReview?.(item.id, item.title, item.poster)}
                    className="mt-1.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-cinema-red hover:bg-cinema-red-hover text-ink-primary text-[11px] font-semibold transition-colors"
                  >
                    <MessageSquare className="w-3 h-3" />
                    Jetzt bewerten
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ─── Discover Panel (Film & Nutzer-Suche) ─── */}
      <DiscoverPanel
        onOpenAuth={onOpenAuth}
        onOpenReview={movie => onOpenReview?.(movie.id, movie.title, movie.poster)}
      />

      {/* ─── Trending Reviews ──────────────────────── */}
      <TrendingReviews
        onOpenReview={onOpenReview}
      />
    </div>
  );
};
