import React, { useState, useEffect, useRef } from 'react';
import {
  Heart, ThumbsDown, Star, CheckCircle2, ChevronRight, ChevronLeft,
  Info, Users, MinusCircle, ListFilter, RotateCcw, Send, X
} from 'lucide-react';
import { RoomState, Movie, UserVote, VoteType } from '../types/game.js';
import { MovieDetailModal } from './MovieDetailModal.js';
import { soundFx } from '../services/soundEffects.js';
import { AvatarBadge } from './AvatarPicker.js';
import { MoviePoster } from './MoviePoster.js';

interface Round2VotingProps {
  room: RoomState;
  currentPlayerId: string;
  onSubmitVotes: (votes: UserVote[]) => void;
  onForceShowdown: () => void;
}

export const Round2Voting: React.FC<Round2VotingProps> = ({
  room,
  currentPlayerId,
  onSubmitVotes,
  onForceShowdown
}) => {
  const isHost = room.hostId === currentPlayerId;
  const me = room.players.find(p => p.id === currentPlayerId);
  const isSubmitted = me?.hasFinishedVoting || false;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [votes, setVotes] = useState<Record<string, VoteType>>({});
  const [selectedDetailMovie, setSelectedDetailMovie] = useState<Movie | null>(null);
  const [viewMode, setViewMode] = useState<'card' | 'summary'>('card');
  const [superVoteNotice, setSuperVoteNotice] = useState<string | null>(null);
  const noticeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    };
  }, []);

  const showSuperVoteNotice = (message: string) => {
    setSuperVoteNotice(message);
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = setTimeout(() => {
      setSuperVoteNotice(null);
    }, 4500);
  };

  const movies = room.movies;
  const currentMovie = movies[currentIndex];
  const totalMovies = movies.length;

  const finishedVotersCount = room.players.filter(p => p.hasFinishedVoting).length;

  const handleVote = (type: VoteType, targetMovieId?: string) => {
    const movieId = targetMovieId || currentMovie?.id;
    if (!movieId || isSubmitted) return;

    if (type === 'like') soundFx.playLike();
    else if (type === 'dislike') soundFx.playDislike();
    else if (type === 'superlike') soundFx.playSuperlike();
    else soundFx.playPop();

    const newVotes = { ...votes };
    if (type === 'superlike') {
      let replacedTitle: string | null = null;
      Object.keys(newVotes).forEach(id => {
        if (newVotes[id] === 'superlike' && id !== movieId) {
          newVotes[id] = 'like';
          replacedTitle = movies.find(m => m.id === id)?.title || 'Vorheriger Film';
        }
      });
      if (replacedTitle) {
        showSuperVoteNotice(`„${replacedTitle}“ wurde auf Like (+1) zurückgestuft (max. 1× Super-Vote).`);
      }
    }

    newVotes[movieId] = type;
    setVotes(newVotes);

    if (!targetMovieId) {
      if (currentIndex < totalMovies - 1) {
        setCurrentIndex(prev => prev + 1);
      } else {
        setViewMode('summary');
      }
    }
  };

  const handleFinalSubmit = () => {
    soundFx.playPop();
    const formattedVotes: UserVote[] = movies.map(m => ({
      movieId: m.id,
      type: votes[m.id] || 'neutral'
    }));
    onSubmitVotes(formattedVotes);
  };

  const allVotedLocally = movies.length > 0 && movies.every(m => votes[m.id] !== undefined);

  const stats = {
    likes: Object.values(votes).filter(v => v === 'like').length,
    neutrals: Object.values(votes).filter(v => v === 'neutral').length,
    dislikes: Object.values(votes).filter(v => v === 'dislike').length,
    superlikes: Object.values(votes).filter(v => v === 'superlike').length,
  };

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 space-y-6">
      {/* Header Banner */}
      <div className="glass-panel glass-vote rounded-xl p-6 sm:p-8 relative overflow-hidden">
        <div className="hero-grid-bg" aria-hidden="true" />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="cinema-ticket-badge cinema-ticket-badge--vermilion px-3 py-1 text-[10px] font-bold mb-3">
              <span>Runde 02 // Voting</span>
            </div>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-ink-primary tracking-tight">
              Favoriten wählen &amp; <em className="italic text-cinema-red">abstimmen</em>
            </h2>
            <p className="font-serif text-sm text-ink-muted mt-1.5">
              Bewerte jeden Film mit Like (+1), Neutral (0), Dislike (-1) oder 1× Super-Vote (+2).
            </p>
          </div>

          {/* Live Voting Progress */}
          <div className="bg-theater-950 px-4 py-3 rounded-lg border border-ink-primary/10 flex items-center gap-3 shrink-0">
            <Users className="w-4 h-4 text-cinema-gold shrink-0" />
            <div>
              <div className="font-mono text-[10px] text-ink-muted uppercase tracking-wider">Abgestimmt</div>
              <div className="font-mono font-bold text-ink-primary text-sm tabular-nums">
                {finishedVotersCount} / {room.players.length}
              </div>
            </div>
          </div>
        </div>
      </div>

      {superVoteNotice && (
        <div
          role="status"
          className="bg-theater-950 border border-cinema-gold/45 rounded-lg px-3.5 py-2.5 flex items-center justify-between gap-2.5 animate-fadeIn"
        >
          <div className="flex items-start gap-2.5 min-w-0">
            <Star className="w-4 h-4 text-cinema-gold fill-cinema-gold shrink-0 mt-0.5" />
            <div className="min-w-0">
              <p className="font-mono text-[10px] uppercase tracking-wider text-cinema-gold font-bold leading-none mb-1">
                Super-Vote verschoben
              </p>
              <p className="text-xs text-ink-secondary leading-snug">{superVoteNotice}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSuperVoteNotice(null)}
            className="p-1 rounded-md text-ink-muted hover:text-ink-primary hover:bg-theater-850 transition-colors shrink-0"
            aria-label="Hinweis schließen"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {isSubmitted ? (
        /* Waiting for other players */
        <div className="glass-panel rounded-xl p-8 sm:p-12 text-center space-y-4 animate-fadeIn">
          <div className="w-14 h-14 bg-cinema-green/15 text-cinema-green rounded-lg flex items-center justify-center mx-auto border border-cinema-green/40">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <h3 className="font-display font-bold text-2xl text-ink-primary">Deine Stimmen sind abgegeben</h3>
          <p className="font-serif text-sm text-ink-muted max-w-md mx-auto">
            Wir warten auf die restlichen Teilnehmer. Sobald alle fertig sind, wird der Gewinnerfilm enthüllt.
          </p>

          <div className="pt-4 flex flex-wrap gap-2 justify-center">
            {room.players.map(p => (
              <div
                key={p.id}
                className={`px-3 py-1.5 rounded-lg border font-mono text-[11px] flex items-center gap-1.5 ${
                  p.hasFinishedVoting
                    ? 'bg-cinema-green/15 border-cinema-green/40 text-ink-primary'
                    : 'bg-theater-950 border-ink-primary/10 text-ink-muted'
                }`}
              >
                <AvatarBadge avatar={p.avatar} className="w-3.5 h-3.5" />
                <span>{p.name}</span>
                {p.hasFinishedVoting && <CheckCircle2 className="w-3.5 h-3.5 text-cinema-green" />}
              </div>
            ))}
          </div>

          {isHost && (
            <div className="pt-6">
              <button
                onClick={() => {
                  soundFx.playPop();
                  onForceShowdown();
                }}
                className="px-6 py-3 rounded-lg bg-theater-850 hover:bg-theater-800 text-ink-primary border border-ink-primary/15 hover:border-cinema-gold/50 text-xs font-semibold transition-colors"
              >
                Voting jetzt beenden &amp; Gewinner enthüllen (Host)
              </button>
            </div>
          )}
        </div>
      ) : viewMode === 'summary' ? (
        /* Summary / Review Table before Final Submission */
        <div className="glass-panel rounded-xl p-5 sm:p-7 space-y-6 animate-fadeIn">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-ink-primary/10">
            <div>
              <h3 className="font-display font-bold text-xl text-ink-primary flex items-center gap-2">
                <ListFilter className="w-5 h-5 text-cinema-red" />
                <span>Überprüfe deine Bewertungen</span>
              </h3>
              <p className="text-xs text-ink-muted mt-0.5">
                Alle Entscheidungen auf einen Blick — jede Stimme lässt sich noch anpassen.
              </p>
            </div>

            <button
              onClick={() => setViewMode('card')}
              className="px-3.5 py-2 rounded-lg bg-theater-950 hover:bg-theater-850 border border-ink-primary/15 text-xs font-semibold text-ink-secondary hover:text-ink-primary flex items-center gap-1.5 self-start sm:self-auto transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Zur Kartenansicht</span>
            </button>
          </div>

          {/* Stats Ledger */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="p-3 rounded-lg bg-cinema-green/10 border border-cinema-green/35 text-center">
              <div className="flex items-center justify-center gap-1.5 text-cinema-green font-mono font-bold text-xs tabular-nums">
                <Heart className="w-3.5 h-3.5 fill-cinema-green" />
                <span>{stats.likes} Like (+1)</span>
              </div>
            </div>
            <div className="p-3 rounded-lg bg-theater-950 border border-ink-primary/15 text-center">
              <div className="flex items-center justify-center gap-1.5 text-ink-secondary font-mono font-bold text-xs tabular-nums">
                <MinusCircle className="w-3.5 h-3.5" />
                <span>{stats.neutrals} Neutral (0)</span>
              </div>
            </div>
            <div className="p-3 rounded-lg bg-cinema-red/10 border border-cinema-red/35 text-center">
              <div className="flex items-center justify-center gap-1.5 text-cinema-red font-mono font-bold text-xs tabular-nums">
                <ThumbsDown className="w-3.5 h-3.5" />
                <span>{stats.dislikes} Dislike (-1)</span>
              </div>
            </div>
            <div className="p-3 rounded-lg bg-cinema-gold/10 border border-cinema-gold/35 text-center">
              <div className="flex items-center justify-center gap-1.5 text-cinema-gold font-mono font-bold text-xs tabular-nums">
                <Star className="w-3.5 h-3.5 fill-cinema-gold" />
                <span>{stats.superlikes} Super (+2)</span>
              </div>
            </div>
          </div>

          {/* Interactive Review Table */}
          <div className="divide-y divide-ink-primary/10 overflow-hidden rounded-lg border border-ink-primary/10 bg-theater-950">
            {movies.map((movie, idx) => {
              const currentVote = votes[movie.id] || 'neutral';
              const numLabel = `${String(idx + 1).padStart(2, '0')}.`;
              return (
                <div
                  key={movie.id}
                  className="p-3.5 sm:p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 hover:bg-theater-900 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-mono text-xs font-bold text-ink-muted w-7 shrink-0 tabular-nums">{numLabel}</span>
                    <div
                      className="w-12 h-16 rounded-md overflow-hidden shrink-0 bg-theater-900 cursor-pointer cinema-poster-frame"
                      onClick={() => setSelectedDetailMovie(movie)}
                    >
                      <MoviePoster
                        src={movie.poster}
                        title={movie.title}
                        year={movie.year}
                        compact
                      />
                    </div>
                    <div className="min-w-0">
                      <h4
                        onClick={() => setSelectedDetailMovie(movie)}
                        className="font-display font-bold text-sm sm:text-base text-ink-primary hover:text-cinema-red cursor-pointer truncate transition-colors"
                      >
                        {movie.title}
                      </h4>
                      <p className="font-mono text-[11px] text-ink-muted mt-0.5 flex items-center gap-2 tabular-nums">
                        <span>{movie.year}</span>
                        <span>·</span>
                        <span className="flex items-center gap-1 text-cinema-gold">
                          <Star className="w-3 h-3 fill-cinema-gold" />
                          {movie.rating}
                        </span>
                        {movie.runtime && (
                          <>
                            <span>·</span>
                            <span>{movie.runtime}</span>
                          </>
                        )}
                      </p>
                    </div>
                  </div>

                  {/* 4-Option Vote Buttons */}
                  <div className="grid grid-cols-4 gap-1.5 shrink-0 self-end md:self-center w-full md:w-auto">
                    <button
                      type="button"
                      onClick={() => handleVote('dislike', movie.id)}
                      className={`px-2.5 py-1.5 rounded-lg font-mono text-[11px] font-bold flex items-center justify-center gap-1 border transition-colors ${
                        currentVote === 'dislike'
                          ? 'bg-cinema-red/20 border-cinema-red text-ink-primary'
                          : 'bg-theater-900 text-ink-muted hover:text-cinema-red border-ink-primary/10'
                      }`}
                    >
                      <ThumbsDown className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Dislike</span>
                      <span className="text-[10px]">-1</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleVote('neutral', movie.id)}
                      className={`px-2.5 py-1.5 rounded-lg font-mono text-[11px] font-bold flex items-center justify-center gap-1 border transition-colors ${
                        currentVote === 'neutral'
                          ? 'bg-theater-800 border-ink-primary/40 text-ink-primary'
                          : 'bg-theater-900 text-ink-muted hover:text-ink-primary border-ink-primary/10'
                      }`}
                    >
                      <MinusCircle className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Neutral</span>
                      <span className="text-[10px]">0</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleVote('like', movie.id)}
                      className={`px-2.5 py-1.5 rounded-lg font-mono text-[11px] font-bold flex items-center justify-center gap-1 border transition-colors ${
                        currentVote === 'like'
                          ? 'bg-cinema-green/20 border-cinema-green text-ink-primary'
                          : 'bg-theater-900 text-ink-muted hover:text-cinema-green border-ink-primary/10'
                      }`}
                    >
                      <Heart className="w-3.5 h-3.5 fill-current" />
                      <span className="hidden sm:inline">Like</span>
                      <span className="text-[10px]">+1</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleVote('superlike', movie.id)}
                      className={`px-2.5 py-1.5 rounded-lg font-mono text-[11px] font-bold flex items-center justify-center gap-1 border transition-colors ${
                        currentVote === 'superlike'
                          ? 'bg-cinema-gold/20 border-cinema-gold text-cinema-gold'
                          : 'bg-theater-900 text-ink-muted hover:text-cinema-gold border-ink-primary/10'
                      }`}
                    >
                      <Star className="w-3.5 h-3.5 fill-current" />
                      <span className="hidden sm:inline">Super</span>
                      <span className="text-[10px]">+2</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Confirm & Submit Button */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="font-mono text-[11px] text-ink-muted">
              {allVotedLocally
                ? 'Alle Filme bewertet'
                : `Noch ${movies.length - Object.keys(votes).length} unbewertet (zählen als Neutral).`}
            </p>

            <button
              onClick={handleFinalSubmit}
              className="w-full sm:w-auto px-7 py-3.5 rounded-lg bg-cinema-red hover:bg-cinema-red-hover text-ink-primary font-bold text-sm flex items-center justify-center gap-2 border border-cinema-red transition-colors"
            >
              <Send className="w-4 h-4" />
              <span>Stimmen endgültig abschicken</span>
            </button>
          </div>
        </div>
      ) : (
        /* Interactive Voting Card Deck */
        <div className="space-y-5 animate-fadeIn">
          {/* Progress bar */}
          <div className="w-full bg-theater-950 rounded-full h-1.5 overflow-hidden border border-ink-primary/10">
            <div
              className="bg-cinema-red h-full transition-[width] duration-300"
              style={{ width: `${((currentIndex + (votes[currentMovie?.id] ? 1 : 0)) / totalMovies) * 100}%` }}
            />
          </div>

          <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-ink-muted px-1">
            <span className="tabular-nums">Film {currentIndex + 1} von {totalMovies}</span>
            <button
              onClick={() => setViewMode('summary')}
              className="text-cinema-gold hover:text-ink-primary flex items-center gap-1.5 font-bold transition-colors"
            >
              <ListFilter className="w-3.5 h-3.5" />
              <span>Übersicht ({Object.keys(votes).length}/{totalMovies})</span>
            </button>
          </div>

          {/* Current Movie Vote Card */}
          {currentMovie && (
            <div className="glass-panel rounded-xl overflow-hidden relative">
              <div className="grid grid-cols-1 md:grid-cols-2">
                {/* Poster */}
                <div className="relative h-72 sm:h-96 md:h-full min-h-[320px] bg-theater-950 overflow-hidden">
                  <MoviePoster
                    src={currentMovie.poster}
                    title={currentMovie.title}
                    year={currentMovie.year}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-theater-950 via-transparent to-transparent md:hidden" />

                  {/* Rating badge */}
                  <div className="absolute top-3.5 left-3.5 flex items-center gap-1 bg-theater-950/90 px-2.5 py-1 rounded-md border border-cinema-gold/40 text-cinema-gold font-mono text-xs font-bold tabular-nums">
                    <Star className="w-3.5 h-3.5 fill-cinema-gold" />
                    <span>{currentMovie.rating}</span>
                  </div>

                  <button
                    onClick={() => setSelectedDetailMovie(currentMovie)}
                    className="absolute top-3.5 right-3.5 p-2 rounded-lg bg-theater-950/90 border border-ink-primary/15 text-ink-secondary hover:text-ink-primary hover:border-cinema-gold/50 transition-colors"
                    aria-label="Filmdetails anzeigen"
                  >
                    <Info className="w-4 h-4" />
                  </button>
                </div>

                {/* Details & Voting Controls */}
                <div className="p-6 sm:p-8 flex flex-col justify-between space-y-6">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5 mb-3">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-ink-secondary bg-theater-950 border border-ink-primary/10 px-2 py-0.5 rounded-md tabular-nums">
                        {currentMovie.year}
                      </span>
                      {currentMovie.genre.map((g) => (
                        <span key={g} className="font-mono text-[10px] uppercase tracking-wider bg-theater-950 border border-ink-primary/10 text-ink-muted px-2 py-0.5 rounded-md">
                          {g}
                        </span>
                      ))}
                    </div>

                    <h3 className="font-display font-bold text-2xl sm:text-3xl text-ink-primary tracking-tight leading-tight">
                      {currentMovie.title}
                    </h3>

                    <p className="font-serif text-sm text-ink-secondary mt-4 leading-relaxed line-clamp-4 bg-theater-950 p-4 rounded-lg border border-ink-primary/10">
                      {currentMovie.plot}
                    </p>

                    {currentMovie.suggestedBy && (
                      <p className="text-xs text-ink-muted mt-3 flex items-center gap-1.5">
                        <AvatarBadge avatar={currentMovie.suggestedBy.avatar} className="w-3.5 h-3.5 text-cinema-gold" />
                        <span>Vorgeschlagen von <strong className="text-ink-primary">{currentMovie.suggestedBy.name}</strong></span>
                      </p>
                    )}
                  </div>

                  {/* Current Choice Indicator */}
                  {votes[currentMovie.id] && (
                    <div className="p-2.5 rounded-lg bg-theater-950 border border-ink-primary/10 text-center font-mono text-[11px] uppercase tracking-wider">
                      <span className="text-ink-muted">Deine Wahl: </span>
                      <span className="font-bold text-ink-primary inline-flex items-center gap-1.5 ml-1">
                        {votes[currentMovie.id] === 'dislike' && (
                          <span className="text-cinema-red inline-flex items-center gap-1">
                            <ThumbsDown className="w-3.5 h-3.5" /> Dislike (-1)
                          </span>
                        )}
                        {votes[currentMovie.id] === 'neutral' && (
                          <span className="text-ink-secondary inline-flex items-center gap-1">
                            <MinusCircle className="w-3.5 h-3.5" /> Neutral (0)
                          </span>
                        )}
                        {votes[currentMovie.id] === 'like' && (
                          <span className="text-cinema-green inline-flex items-center gap-1">
                            <Heart className="w-3.5 h-3.5 fill-cinema-green" /> Like (+1)
                          </span>
                        )}
                        {votes[currentMovie.id] === 'superlike' && (
                          <span className="text-cinema-gold inline-flex items-center gap-1">
                            <Star className="w-3.5 h-3.5 fill-cinema-gold" /> Super (+2)
                          </span>
                        )}
                      </span>
                    </div>
                  )}

                  {/* 4 Voting Buttons */}
                  <div className="grid grid-cols-4 gap-2">
                    <button
                      type="button"
                      onClick={() => handleVote('dislike')}
                      className={`py-3 rounded-lg font-bold text-xs flex flex-col items-center justify-center gap-1 transition-colors border ${
                        votes[currentMovie.id] === 'dislike'
                          ? 'bg-cinema-red/20 border-cinema-red text-ink-primary'
                          : 'bg-theater-950 hover:bg-theater-850 text-ink-muted hover:text-cinema-red border-ink-primary/10'
                      }`}
                    >
                      <ThumbsDown className="w-4 h-4 text-cinema-red" />
                      <span>Dislike</span>
                      <span className="font-mono text-[10px] text-ink-muted">(-1)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleVote('neutral')}
                      className={`py-3 rounded-lg font-bold text-xs flex flex-col items-center justify-center gap-1 transition-colors border ${
                        votes[currentMovie.id] === 'neutral'
                          ? 'bg-theater-800 border-ink-primary/40 text-ink-primary'
                          : 'bg-theater-950 hover:bg-theater-850 text-ink-muted hover:text-ink-primary border-ink-primary/10'
                      }`}
                    >
                      <MinusCircle className="w-4 h-4 text-ink-secondary" />
                      <span>Neutral</span>
                      <span className="font-mono text-[10px] text-ink-muted">(0)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleVote('like')}
                      className={`py-3 rounded-lg font-bold text-xs flex flex-col items-center justify-center gap-1 transition-colors border ${
                        votes[currentMovie.id] === 'like'
                          ? 'bg-cinema-green/20 border-cinema-green text-ink-primary'
                          : 'bg-theater-950 hover:bg-theater-850 text-ink-muted hover:text-cinema-green border-ink-primary/10'
                      }`}
                    >
                      <Heart className="w-4 h-4 text-cinema-green fill-cinema-green" />
                      <span>Like</span>
                      <span className="font-mono text-[10px] text-ink-muted">(+1)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleVote('superlike')}
                      className={`py-3 rounded-lg font-bold text-xs flex flex-col items-center justify-center gap-1 transition-colors border ${
                        votes[currentMovie.id] === 'superlike'
                          ? 'bg-cinema-gold/20 border-cinema-gold text-cinema-gold'
                          : 'bg-theater-950 hover:bg-theater-850 text-ink-muted hover:text-cinema-gold border-ink-primary/10'
                      }`}
                    >
                      <Star className="w-4 h-4 text-cinema-gold fill-cinema-gold" />
                      <span>Super</span>
                      <span className="font-mono text-[10px] text-ink-muted">(+2)</span>
                    </button>
                  </div>

                  {/* Navigation & Table Review link */}
                  <div className="flex items-center justify-between pt-2 editorial-ledger">
                    <button
                      disabled={currentIndex === 0}
                      onClick={() => setCurrentIndex(prev => Math.max(0, prev - 1))}
                      className="p-2 rounded-lg bg-theater-950 border border-ink-primary/10 text-ink-muted hover:text-ink-primary disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => setViewMode('summary')}
                      className="px-4 py-2 rounded-lg bg-theater-850 hover:bg-theater-800 text-ink-primary border border-ink-primary/15 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                    >
                      <ListFilter className="w-3.5 h-3.5 text-cinema-red" />
                      <span>Tabelle / Übersicht</span>
                    </button>

                    <button
                      disabled={currentIndex === totalMovies - 1}
                      onClick={() => setCurrentIndex(prev => Math.min(totalMovies - 1, prev + 1))}
                      className="p-2 rounded-lg bg-theater-950 border border-ink-primary/10 text-ink-muted hover:text-ink-primary disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      <MovieDetailModal
        movie={selectedDetailMovie}
        onClose={() => setSelectedDetailMovie(null)}
      />
    </div>
  );
};
