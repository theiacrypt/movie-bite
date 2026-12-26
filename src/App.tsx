import React, { useState, useEffect, useRef } from 'react';
import { AlertCircle, X } from 'lucide-react';
import { Header } from './components/Header.js';
import { WelcomeScreen } from './components/WelcomeScreen.js';
import { Round1Suggestions } from './components/Round1Suggestions.js';
import { Round2Voting } from './components/Round2Voting.js';
import { WinnerShowdown } from './components/WinnerShowdown.js';
import { ShareModal } from './components/ShareModal.js';
import { SuppenstudiosAuthModal } from './components/SuppenstudiosAuthModal.js';
import { MovieReviewsModal } from './components/MovieReviewsModal.js';
import { FavoritesModal } from './components/FavoritesModal.js';
import { Movie } from './types/game.js';
import { useRoom } from './hooks/useRoom.js';
import { suppenstudiosAuth } from './services/suppenstudiosAuth.js';
import { notificationService } from './services/notificationService.js';

import { LegalModal } from './components/LegalModal.js';

export function App() {
  const [legalModalOpen, setLegalModalOpen] = useState(false);
  const [legalTab, setLegalTab] = useState<'impressum' | 'datenschutz' | 'tmdb'>('impressum');
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isFavoritesOpen, setIsFavoritesOpen] = useState(false);
  const [reviewMovie, setReviewMovie] = useState<Movie | null>(null);
  const [initialRoomCode, setInitialRoomCode] = useState('');

  const {
    room,
    playerId,
    error,
    clearError,
    loading,
    createRoom,
    joinRoom,
    updateSettings,
    startPhase,
    addMovie,
    removeMovie,
    submitVotes,
    restartGame,
    leaveRoom
  } = useRoom();

  const prevPhaseRef = useRef<string | null>(null);

  useEffect(() => {
    if (!room || !error) return;
    const t = setTimeout(() => {
      clearError();
    }, 5000);
    return () => clearTimeout(t);
  }, [room, error, clearError]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const codeParam = urlParams.get('room');
      if (codeParam) {
        setInitialRoomCode(codeParam.toUpperCase().trim());
      }
    }
  }, []);

  // Synchronize URL with active room code
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const currentUrl = new URL(window.location.href);
      if (room?.code) {
        if (currentUrl.searchParams.get('room') !== room.code) {
          currentUrl.searchParams.set('room', room.code);
          window.history.replaceState({}, '', currentUrl.toString());
        }
      }
    }
  }, [room?.code]);

  // Trigger push notification on phase transition
  useEffect(() => {
    if (room?.phase && room.phase !== prevPhaseRef.current) {
      if (prevPhaseRef.current !== null) {
        notificationService.notifyPhaseChange(room.phase, room.code);
      }
      prevPhaseRef.current = room.phase;
    }
  }, [room?.phase, room?.code]);

  const openReview = (movie: Movie) => {
    setReviewMovie(movie);
  };

  const handleLeaveRoom = () => {
    setInitialRoomCode('');
    leaveRoom();
  };

  return (
    <div className="min-h-screen bg-theater-950 text-ink-primary flex flex-col font-sans">
      <Header
        roomCode={room?.code}
        phase={room?.phase}
        onOpenShare={() => setIsShareOpen(true)}
        onOpenAuth={() => suppenstudiosAuth.redirectToSSO()}
        onOpenFavorites={() => setIsFavoritesOpen(true)}
        onLeaveRoom={handleLeaveRoom}
      />

      <main className="flex-1 pb-12">
        {!room ? (
          <WelcomeScreen
            onCreateRoom={createRoom}
            onJoinRoom={joinRoom}
            initialRoomCode={initialRoomCode}
            error={error}
            loading={loading}
            onOpenAuth={() => suppenstudiosAuth.redirectToSSO()}
            onOpenReview={(movieId, movieTitle, moviePoster) =>
              setReviewMovie({ id: movieId, title: movieTitle, poster: moviePoster } as Movie)
            }
          />
        ) : room.phase === 'ROUND_1_SUGGEST' ? (
          <Round1Suggestions
            room={room}
            currentPlayerId={playerId}
            onAddMovie={addMovie}
            onRemoveMovie={removeMovie}
            onStartVoting={() => startPhase('ROUND_2_VOTE')}
            onOpenReview={openReview}
            onOpenShare={() => setIsShareOpen(true)}
            onUpdateSettings={updateSettings}
          />
        ) : room.phase === 'ROUND_2_VOTE' ? (
          <Round2Voting
            room={room}
            currentPlayerId={playerId}
            onSubmitVotes={submitVotes}
            onForceShowdown={() => startPhase('WINNER_SHOWDOWN')}
          />
        ) : (
          <WinnerShowdown
            results={room.results || []}
            isHost={room.hostId === playerId}
            onRestartGame={restartGame}
            onOpenReview={openReview}
          />
        )}
      </main>

      {/* Share Modal */}
      {room && (
        <ShareModal
          roomCode={room.code}
          isOpen={isShareOpen}
          onClose={() => setIsShareOpen(false)}
        />
      )}

      {/* Suppenstudios Account Modal */}
      <SuppenstudiosAuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
      />

      {/* Favoriten Modal (global) */}
      <FavoritesModal
        isOpen={isFavoritesOpen}
        onClose={() => setIsFavoritesOpen(false)}
        onOpenAuth={() => { setIsFavoritesOpen(false); suppenstudiosAuth.redirectToSSO(); }}
      />

      {/* Film-Rezensionen Modal */}
      {reviewMovie && (
        <MovieReviewsModal
          isOpen={!!reviewMovie}
          movieId={reviewMovie.id}
          movieTitle={reviewMovie.title}
          moviePoster={reviewMovie.poster}
          onClose={() => setReviewMovie(null)}
          onOpenAuth={() => {
            setReviewMovie(null);
            setIsAuthOpen(true);
          }}
        />
      )}

      {/* Footer */}
      <footer className="border-t border-ink-primary/10 py-5 px-6 text-center text-xs text-ink-muted bg-theater-950">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="flex items-center gap-2 flex-wrap font-mono uppercase tracking-wider text-[11px]">
            <span>© {new Date().getFullYear()} Movie-Bite</span>
            <span className="text-ink-faint">·</span>
            <span className="text-ink-secondary">Suppenstudios Cinema</span>
          </p>
          <div className="flex items-center gap-4 flex-wrap justify-center">
            <a
              href="https://account.suppenstudios.work"
              target="_blank"
              rel="noopener noreferrer"
              className="text-cinema-gold hover:text-ink-primary transition-colors font-medium"
            >
              Suppenstudios Account
            </a>
            <button
              onClick={() => { setLegalTab('impressum'); setLegalModalOpen(true); }}
              className="text-ink-muted hover:text-ink-primary transition-colors underline underline-offset-4"
            >
              Impressum
            </button>
            <button
              onClick={() => { setLegalTab('datenschutz'); setLegalModalOpen(true); }}
              className="text-ink-muted hover:text-ink-primary transition-colors underline underline-offset-4"
            >
              Datenschutz
            </button>
            <button
              onClick={() => { setLegalTab('tmdb'); setLegalModalOpen(true); }}
              className="text-ink-muted hover:text-ink-primary transition-colors underline underline-offset-4"
            >
              TMDB Lizenz
            </button>
          </div>
        </div>
      </footer>

      {/* Legal Modal */}
      <LegalModal
        isOpen={legalModalOpen}
        onClose={() => setLegalModalOpen(false)}
        initialTab={legalTab}
      />

      {/* Editorial Print Error Toast (replaces browser alert()) */}
      {room && error && (
        <div
          role="alert"
          className="fixed bottom-4 right-4 z-50 max-w-sm w-[calc(100%-2rem)] bg-theater-900 border border-cinema-red/60 rounded-xl p-3.5 flex items-start justify-between gap-3 animate-slideUp"
        >
          <div className="flex items-start gap-2.5 min-w-0">
            <AlertCircle className="w-4 h-4 text-cinema-red shrink-0 mt-0.5" />
            <div className="min-w-0">
              <p className="font-mono text-[10px] uppercase tracking-wider text-cinema-red font-bold leading-none mb-1">
                Hinweis
              </p>
              <p className="text-xs text-ink-primary leading-snug">{error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={clearError}
            className="p-1 rounded-md text-ink-muted hover:text-ink-primary hover:bg-theater-850 transition-colors shrink-0"
            aria-label="Hinweis schließen"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}

export default App;
