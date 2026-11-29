import React, { useState, useEffect } from 'react';
import {
  Film, Sparkles, ArrowRight, PlusCircle, Users, Heart, Star, Crown, MessageSquare,
  Brain, Music, Zap, CheckCircle2, Play
} from 'lucide-react';
import { AvatarPicker } from './AvatarPicker.js';
import { DiscoverPanel } from './DiscoverPanel.js';
import { TrendingReviews } from './TrendingReviews.js';
import { soundFx } from '../services/soundEffects.js';
import { suppenstudiosAuth, Review, User } from '../services/suppenstudiosAuth.js';
import { tasteProfileService, WatchedMovieItem, UserTasteProfile } from '../services/tasteProfile.js';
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

// Static film poster placeholders for background animation
const FILM_FRAMES = Array.from({ length: 30 });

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
  const [tasteProfile, setTasteProfile] = useState<UserTasteProfile>(tasteProfileService.getTasteProfile());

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
      setTasteProfile(tasteProfileService.getTasteProfile());
    };

    updateTaste();
    const unsubTaste = tasteProfileService.subscribe(updateTaste);

    return () => {
      unsubAuth();
      unsubTaste();
    };
  }, []);

  useEffect(() => {
    // Load Chef's reviews (graceful fallback)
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
    <div className="min-h-[calc(100vh-65px)] flex flex-col items-center justify-center p-4 relative overflow-hidden">

      {/* ─── Animated Film Strip Background ───────── */}
      <div className="film-strip-bg" aria-hidden="true">
        {/* Column 1 */}
        <div className="film-strip-column" style={{ left: '5%' }}>
          {FILM_FRAMES.map((_, i) => <div key={i} className="film-strip-frame" />)}
        </div>
        {/* Column 2 (reverse) */}
        <div className="film-strip-column" style={{ left: '25%', animationDuration: '28s', animationDirection: 'reverse' }}>
          {FILM_FRAMES.map((_, i) => <div key={i} className="film-strip-frame" />)}
        </div>
        {/* Column 3 */}
        <div className="film-strip-column" style={{ left: '70%', animationDuration: '24s' }}>
          {FILM_FRAMES.map((_, i) => <div key={i} className="film-strip-frame" />)}
        </div>
        {/* Column 4 (reverse) */}
        <div className="film-strip-column" style={{ left: '88%', animationDuration: '32s', animationDirection: 'reverse' }}>
          {FILM_FRAMES.map((_, i) => <div key={i} className="film-strip-frame" />)}
        </div>
      </div>

      {/* ─── Glow blobs ───────────────────────────── */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-cinema-red/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-cinema-purple/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-4xl relative z-10 flex flex-col lg:flex-row gap-5 items-start justify-center">

        {/* ─── Main Card ───────────────────────────── */}
        <div className="w-full lg:max-w-md glass-panel rounded-3xl p-6 sm:p-8 border border-white/10 shadow-2xl">
          {/* Hero */}
          <div className="text-center mb-6">
            <div className="inline-flex p-3.5 rounded-2xl bg-gradient-to-br from-cinema-red to-cinema-red-deep text-white shadow-xl shadow-cinema-red/30 mb-3 animate-float">
              <Film className="w-8 h-8" />
            </div>
            <h2 className="font-display font-semibold text-2xl sm:text-3xl tracking-tight text-white">
              Gemeinsam Filme{' '}
              <span className="bg-gradient-to-r from-cinema-red to-cinema-green bg-clip-text text-transparent neon-text-red">
                entscheiden
              </span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-2">
              2 Runden: Erst Vorschläge sammeln, dann mit Likes & Dislikes den Sieger küren!
            </p>
          </div>

          {/* Tab Switcher */}
          <div className="grid grid-cols-2 p-1 bg-theater-900/90 rounded-2xl mb-6 border border-white/5">
            {[
              { id: 'create' as const, label: 'Raum erstellen', icon: PlusCircle },
              { id: 'join'   as const, label: 'Raum beitreten', icon: Users },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => { setTab(id); soundFx.playPop(); }}
                className={`py-2.5 rounded-xl font-semibold text-xs transition-[color,background-color,border-color,box-shadow,transform,opacity] duration-150 duration-200 flex items-center justify-center gap-1.5 ${
                  tab === id
                    ? 'bg-gradient-to-r from-cinema-red to-red-600 text-white shadow-lg shadow-cinema-red/30'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </button>
            ))}
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-red-300 text-xs text-center font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Avatar */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Wähle deinen Avatar</label>
              <AvatarPicker selectedAvatar={avatar} onSelect={a => setAvatar(a)} />
            </div>

            {/* Name */}
            <div>
              <label htmlFor="player-name-input" className="block text-xs font-semibold text-slate-300 mb-1.5">Dein Name / Spitzname</label>
              <input
                id="player-name-input"
                type="text"
                required
                autoComplete="nickname"
                maxLength={20}
                placeholder="Dein Name..."
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full bg-theater-900 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cinema-red transition-[color,background-color,border-color,box-shadow,transform,opacity] duration-150"
              />
            </div>

            {/* Movie Suggestions Limit (for Host) */}
            {tab === 'create' && (
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center justify-between">
                  <span>Filme pro Spieler</span>
                  <span className="text-[11px] text-cinema-red font-bold">
                    {maxSuggestions === 0 ? 'Keine Grenze (Unbegrenzt)' : `Max. ${maxSuggestions} Filme`}
                  </span>
                </label>
                <div className="grid grid-cols-4 gap-1.5 p-1 bg-theater-900/90 rounded-xl border border-white/10">
                  {[
                    { val: 1, label: '1 Film' },
                    { val: 3, label: '3 (Std.)' },
                    { val: 5, label: '5 Filme' },
                    { val: 0, label: '∞ Keine' }
                  ].map(opt => (
                    <button
                      key={opt.val}
                      type="button"
                      onClick={() => { soundFx.playPop(); setMaxSuggestions(opt.val); }}
                      className={`py-1.5 rounded-lg text-xs font-bold transition-[color,background-color,border-color,box-shadow,transform,opacity] duration-150 text-center ${
                        maxSuggestions === opt.val
                          ? 'bg-gradient-to-r from-cinema-red to-red-600 text-white shadow-md shadow-cinema-red/30'
                          : 'text-slate-400 hover:text-white bg-theater-950/40 hover:bg-theater-850'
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
                <label htmlFor="room-code-input" className="block text-xs font-semibold text-slate-300 mb-1.5">6-stelliger Raumcode</label>
                <input
                  id="room-code-input"
                  type="text"
                  required
                  autoComplete="off"
                  maxLength={6}
                  placeholder="Code eingeben..."
                  value={roomCode}
                  onChange={e => setRoomCode(e.target.value.toUpperCase())}
                  className="w-full bg-theater-900 border border-white/10 rounded-xl px-4 py-3 text-sm text-center font-mono font-bold tracking-widest tabular-nums text-cinema-gold placeholder-slate-600 focus:outline-none focus:border-cinema-gold transition-[color,background-color,border-color,box-shadow,transform,opacity] duration-150 uppercase"
                />
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-3.5 px-4 rounded-xl bg-gradient-to-r from-cinema-red to-cinema-red-deep hover:from-cinema-red-hover hover:to-cinema-red text-white font-bold text-sm flex items-center justify-center gap-2 shadow-xl shadow-cinema-red/30 active:scale-98 transition-[color,background-color,border-color,box-shadow,transform,opacity] duration-150 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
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

          {/* Feature row - MD3 Assist Chips */}
          <div className="mt-6 pt-5 border-t border-white/5 grid grid-cols-3 gap-2 text-center text-[11px]">
            <div className="flex flex-col items-center gap-1.5 p-2 rounded-xl bg-theater-900/60 border border-white/5 text-slate-300 hover:text-white hover:border-white/10 transition-[color,background-color,border-color,box-shadow,transform,opacity] duration-150">
              <div className="p-1.5 rounded-lg bg-cinema-red/15 text-cinema-red">
                <Film className="w-4 h-4" />
              </div>
              <span className="font-medium">Live Movie API</span>
            </div>
            <div className="flex flex-col items-center gap-1.5 p-2 rounded-xl bg-theater-900/60 border border-white/5 text-slate-300 hover:text-white hover:border-white/10 transition-[color,background-color,border-color,box-shadow,transform,opacity] duration-150">
              <div className="p-1.5 rounded-lg bg-cinema-gold/15 text-cinema-gold">
                <Star className="w-4 h-4" />
              </div>
              <span className="font-medium">Favoriten-Listen</span>
            </div>
            <div className="flex flex-col items-center gap-1.5 p-2 rounded-xl bg-theater-900/60 border border-white/5 text-slate-300 hover:text-white hover:border-white/10 transition-[color,background-color,border-color,box-shadow,transform,opacity] duration-150">
              <div className="p-1.5 rounded-lg bg-cinema-purple/15 text-cinema-purple">
                <MessageSquare className="w-4 h-4" />
              </div>
              <span className="font-medium">Rezensionen</span>
            </div>
          </div>
        </div>

        {/* ─── Side Widgets ─────────────────────────── */}
        <div className="w-full lg:w-72 flex flex-col gap-4">

          {/* Quick Stats (when logged in) */}
          {currentUser && (
            <div className="glass-panel rounded-2xl p-4 border border-white/10 animate-slideUp space-y-3">
              <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Dein Profil</p>

              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-cinema-red to-cinema-red-deep flex items-center justify-center text-white font-semibold text-base shadow-md shadow-cinema-red/20">
                  {currentUser.username.substring(0, 1).toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-bold text-white">{currentUser.username}</p>
                  <p className="text-[10px] text-slate-400">Suppenstudios Account</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-center">
                <div className="p-2 rounded-xl bg-theater-800/60 border border-white/5">
                  <div className="flex items-center justify-center gap-1 text-cinema-red font-semibold text-base">
                    <Heart className="w-3.5 h-3.5 fill-cinema-red" />
                    {myFavCount}
                  </div>
                  <p className="text-[10px] text-slate-300">Favoriten</p>
                </div>
                <div className="p-2 rounded-xl bg-theater-800/60 border border-white/5">
                  <div className="flex items-center justify-center gap-1 text-cinema-purple font-semibold text-base">
                    <Users className="w-3.5 h-3.5" />
                    {suppenstudiosAuth.getFollowing().length}
                  </div>
                  <p className="text-[10px] text-slate-300">Gefolgt</p>
                </div>
              </div>
            </div>
          )}

          {/* ─── Chef empfiehlt Widget ─────────────── */}
          {chefReviews.length > 0 && (
            <div className="glass-panel rounded-2xl p-4 border border-cinema-gold/25 shadow-lg shadow-cinema-gold/5 animate-slideUp">
              {/* Widget Header */}
              <div className="flex items-center gap-2 mb-4">
                <div className="p-1.5 rounded-lg bg-gradient-to-br from-cinema-gold to-amber-500 shadow-md">
                  <Crown className="w-3.5 h-3.5 text-theater-950" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-cinema-gold uppercase tracking-wider neon-text-gold">
                    Chef empfiehlt
                  </p>
                  <p className="text-[9px] text-slate-300">Die letzten Reviews von Chef</p>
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
                      className="p-3 rounded-xl bg-theater-800/60 border border-cinema-gold/15 space-y-1.5 hover:border-cinema-gold/30 transition-colors cursor-pointer"
                      onClick={() => onOpenReview?.(review.movie_id, review.movie_title, review.movie_poster)}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-bold text-white line-clamp-1 leading-tight">
                          {review.movie_title}
                        </p>
                        <span className="text-xs font-semibold text-cinema-gold shrink-0 flex items-center gap-0.5">
                          <Star className="w-3 h-3 fill-cinema-gold" />
                          {review.rating}
                        </span>
                      </div>
                      {hasSpoiler ? (
                        <p className="text-[10px] text-amber-400 font-medium">
                          Spoiler-Warnung · Zum Lesen öffnen
                        </p>
                      ) : (
                        <>
                          {text && (
                            <p className="text-[10px] text-slate-400 leading-relaxed line-clamp-2">
                              „{text}“
                            </p>
                          )}
                          {visibleTags.length > 0 && (
                            <div className="flex flex-wrap gap-1 pt-0.5">
                              {visibleTags.map(tag => (
                                <span
                                  key={tag.id}
                                  className="text-[9px] px-1.5 py-0.5 rounded bg-cinema-gold/10 text-amber-200 border border-cinema-gold/20"
                                >
                                  {tag.label}
                                </span>
                              ))}
                              {extraTags > 0 && (
                                <span className="text-[9px] px-1.5 py-0.5 rounded bg-white/5 text-slate-400 border border-white/10">
                                  +{extraTags}
                                </span>
                              )}
                            </div>
                          )}
                        </>
                      )}
                      <div className="flex items-center justify-between text-[9px] text-slate-600 pt-1">
                        <span className="flex items-center gap-1">
                          <MessageSquare className="w-2.5 h-2.5" />
                          {formatReviewDate(review.created_at, { day: '2-digit', month: 'short' })}
                        </span>
                        <span className="text-cinema-gold font-bold hover:underline">
                          Rezension öffnen →
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* How it works */}
          {!currentUser && (
            <div className="glass-panel rounded-2xl p-4 border border-white/8 animate-slideUp">
              <p className="text-[10px] text-slate-400 uppercase tracking-wider mb-3 font-semibold">Wie es funktioniert</p>
              <div className="space-y-3">
                {[
                  { icon: PlusCircle, label: 'Raum erstellen', desc: 'Öffne einen Raum & lade Freunde ein', color: 'text-cinema-red' },
                  { icon: Film,       label: 'Filme vorschlagen', desc: 'Jeder schlägt bis zu 3 Wunschfilme vor', color: 'text-cinema-purple' },
                  { icon: Sparkles,   label: 'Abstimmen & gewinnen', desc: 'Likes & Dislikes bestimmen den Sieger', color: 'text-cinema-gold' },
                ].map(({ icon: Icon, label, desc, color }, i) => (
                  <div key={i} className="flex gap-3 items-start">
                    <div className={`mt-0.5 shrink-0 ${color}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-white">{label}</p>
                      <p className="text-[10px] text-slate-300 mt-0.5">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ─── Ausstehende Film-Bewertungen ("Wie fandest du diesen Film?") ─── */}
      {unreviewedWatched.length > 0 && (
        <div className="w-full max-w-4xl mx-auto p-4 sm:p-5 rounded-3xl bg-gradient-to-r from-cinema-purple/20 via-theater-900 to-theater-950 border border-cinema-purple/30 shadow-2xl space-y-3 animate-slideUp">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-cinema-purple/20 text-cinema-purple border border-cinema-purple/30">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-bold text-white">
                  Wie fandest du diesen Film?
                </h3>
                <p className="text-[11px] text-slate-400">
                  Zuletzt gemeinsam geschaut. Bewerte ihn jetzt, um dein internes Geschmacksprofil zu schärfen!
                </p>
              </div>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cinema-purple/20 text-cinema-purple border border-cinema-purple/30 hidden sm:inline-block">
              {unreviewedWatched.length} {unreviewedWatched.length === 1 ? 'Ausstehend' : 'Ausstehend'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            {unreviewedWatched.slice(0, 2).map(item => (
              <div
                key={item.id}
                className="flex items-center gap-3 p-3 rounded-2xl bg-theater-950/80 border border-white/10 hover:border-cinema-purple/50 transition-[color,background-color,border-color,box-shadow,transform,opacity] duration-150 group"
              >
                <div className="w-12 h-16 rounded-xl overflow-hidden bg-theater-900 shrink-0 poster-scanlines shadow">
                  {item.poster ? (
                    <img src={item.poster} alt={item.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Film className="w-5 h-5 text-slate-600" />
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs sm:text-sm font-bold text-white truncate group-hover:text-cinema-purple transition-colors">
                    {item.title}
                  </h4>
                  <p className="text-[10px] text-slate-400">
                    {item.roomCode ? `Aus Raum ${item.roomCode}` : 'Filmabend-Gewinner'}
                  </p>
                  <button
                    onClick={() => onOpenReview?.(item.id, item.title, item.poster)}
                    className="mt-1.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-cinema-purple hover:bg-purple-600 text-white text-[11px] font-bold transition-[color,background-color,border-color,box-shadow,transform,opacity] duration-150 shadow-md shadow-cinema-purple/20 active:scale-[0.97]"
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
