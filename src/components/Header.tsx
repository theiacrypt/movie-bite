import React, { useState, useEffect, useRef } from 'react';
import { Film, Share2, User, ShieldCheck, Heart, Trophy, ChevronDown, ExternalLink, LogOut, Settings } from 'lucide-react';
import { suppenstudiosAuth, User as AuthUser } from '../services/suppenstudiosAuth.js';

interface HeaderProps {
  roomCode?: string;
  phase?: string;
  onOpenShare?: () => void;
  onOpenAuth?: () => void;
  onOpenFavorites?: () => void;
  onLeaveRoom?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  roomCode,
  phase,
  onOpenShare,
  onOpenAuth,
  onOpenFavorites,
  onLeaveRoom
}) => {
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(suppenstudiosAuth.getUser());
  const [favCount, setFavCount] = useState(suppenstudiosAuth.getFavorites().length);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const unsub = suppenstudiosAuth.subscribe(u => {
      setCurrentUser(u);
      setFavCount(suppenstudiosAuth.getFavorites().length);
    });
    return unsub;
  }, []);

  useEffect(() => {
    const unsub = suppenstudiosAuth.subscribeFavorites(() => {
      setFavCount(suppenstudiosAuth.getFavorites().length);
    });
    return unsub;
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    setDropdownOpen(false);
    suppenstudiosAuth.logout();
  };

  const getPhaseProgress = (): number => {
    if (!roomCode || phase === 'LOBBY') return 25;
    switch (phase) {
      case 'ROUND_1_SUGGEST':
        return 50;
      case 'ROUND_2_VOTE':
        return 80;
      case 'WINNER_SHOWDOWN':
        return 100;
      default:
        return 25;
    }
  };

  const getPhaseBadge = () => {
    switch (phase) {
      case 'ROUND_1_SUGGEST':
        return <span className="cinema-ticket-badge px-2.5 py-0.5 text-[10px] font-bold text-cinema-gold">Runde 01</span>;
      case 'ROUND_2_VOTE':
        return <span className="cinema-ticket-badge cinema-ticket-badge--vermilion px-2.5 py-0.5 text-[10px] font-bold">Runde 02</span>;
      case 'WINNER_SHOWDOWN':
        return (
          <span className="cinema-ticket-badge px-2.5 py-0.5 text-[10px] font-bold text-cinema-gold">
            <Trophy className="w-3 h-3 text-cinema-gold" />
            <span>Gewinner</span>
          </span>
        );
      default:
        return null;
    }
  };

  const handleLogoClick = () => {
    if (roomCode && onLeaveRoom) {
      setShowLeaveConfirm(true);
    } else if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const phaseProgress = getPhaseProgress();

  return (
    <header className="w-full border-b border-ink-primary/10 bg-theater-950 sticky top-0 z-40 px-4 py-3 sm:px-6">
      {/* 3px Top Phase Progress Bar */}
      <div className="absolute top-0 left-0 right-0 h-[3px] bg-ink-primary/5 overflow-hidden" aria-hidden="true">
        <div
          className="h-full bg-cinema-red transition-[width] duration-300 ease-out"
          style={{ width: `${phaseProgress}%` }}
        />
      </div>

      <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
        {/* Brand Lockup (clickable) */}
        <button
          type="button"
          onClick={handleLogoClick}
          className="flex items-center gap-2.5 min-w-0 text-left group"
          title={roomCode ? 'Zurück zur Startseite' : 'Nach oben scrollen'}
        >
          <div className="w-9 h-9 rounded-lg bg-cinema-red group-hover:bg-cinema-red-hover border border-cinema-red flex items-center justify-center shrink-0 transition-colors">
            <Film className="w-4 h-4 text-ink-primary" />
          </div>
          <div className="min-w-0">
            <p className="font-mono text-[10px] text-ink-muted uppercase tracking-[0.14em] leading-none mb-0.5 truncate">
              SUPPENSTUDIOS · CINEMA
            </p>
            <div className="flex items-center gap-2">
              <h1 className="font-display font-bold text-xl tracking-tight text-ink-primary leading-none">
                Movie<em className="italic text-cinema-red">Bite</em>
              </h1>
              <span className="hidden sm:inline-flex">{getPhaseBadge()}</span>
            </div>
          </div>
        </button>

        {/* Right actions (decluttered) */}
        <div className="flex items-center gap-2">
          {/* Favorites button */}
          <button
            onClick={onOpenFavorites}
            className="relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-theater-900 hover:bg-theater-850 border border-ink-primary/10 hover:border-cinema-red/50 text-xs font-semibold text-ink-secondary hover:text-ink-primary transition-colors duration-150"
            title="Favoriten"
          >
            <Heart className={`w-3.5 h-3.5 ${favCount > 0 ? 'text-cinema-red fill-cinema-red' : 'text-ink-muted'}`} />
            <span className="hidden sm:inline">Favoriten</span>
            {favCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded bg-cinema-red text-ink-primary font-mono text-[9px] font-bold flex items-center justify-center">
                {favCount > 9 ? '9+' : favCount}
              </span>
            )}
          </button>

          {/* Auth button & User Dropdown */}
          {currentUser ? (
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-theater-900 hover:bg-theater-850 border border-ink-primary/10 hover:border-ink-primary/20 text-xs font-semibold text-ink-secondary hover:text-ink-primary transition-colors duration-150"
              >
                <div className="w-5 h-5 rounded-md bg-cinema-red flex items-center justify-center font-mono text-[10px] text-ink-primary font-bold">
                  {currentUser.username.substring(0, 1).toUpperCase()}
                </div>
                <span className="max-w-[100px] truncate hidden sm:inline">{currentUser.username}</span>
                {currentUser.totp_enabled && (
                  <span title="2FA aktiv" className="inline-flex items-center">
                    <ShieldCheck className="w-3.5 h-3.5 text-cinema-green" />
                  </span>
                )}
                <ChevronDown className="w-3 h-3 text-ink-muted" />
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-60 rounded-xl bg-theater-900 border border-ink-primary/15 p-1.5 z-50 animate-fadeIn">
                  <div className="px-3 py-2 border-b border-ink-primary/10 mb-1">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">Angemeldet als</p>
                    <p className="text-xs font-bold text-ink-primary truncate mt-0.5">{currentUser.username}</p>
                  </div>

                  <div className="space-y-0.5">
                    <a
                      href="https://account.suppenstudios.work"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold text-cinema-gold hover:bg-cinema-gold/10 transition-colors border border-cinema-gold/25 group"
                      title="Zentraler Suppenstudios Account • Passkeys, Avatare & RPG-XP"
                    >
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="w-3.5 h-3.5 text-cinema-gold" />
                        <span>Suppenstudios Account</span>
                      </div>
                      <ExternalLink className="w-3 h-3 text-cinema-gold/80 group-hover:text-cinema-gold" />
                    </a>

                    <button
                      onClick={() => {
                        setDropdownOpen(false);
                        onOpenAuth?.();
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-ink-secondary hover:text-ink-primary hover:bg-theater-850 transition-colors text-left"
                    >
                      <Settings className="w-3.5 h-3.5 text-ink-muted" />
                      <span>Sicherheit & Passkeys</span>
                    </button>
                  </div>

                  <div className="pt-1 mt-1 border-t border-ink-primary/10">
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-cinema-red hover:bg-cinema-red/10 transition-colors text-left"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Abmelden</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-theater-900 hover:bg-theater-850 border border-ink-primary/10 hover:border-ink-primary/20 text-xs font-semibold text-ink-secondary hover:text-ink-primary transition-colors duration-150"
            >
              <User className="w-3.5 h-3.5 text-cinema-gold" />
              <span className="hidden xs:inline">Suppenstudios</span>
              <span className="xs:hidden">Login</span>
            </button>
          )}

          {/* Room Ticket Code & Single Ghost Leave Button */}
          {roomCode && (
            <>
              <button
                onClick={onOpenShare}
                className="cinema-ticket-badge px-3 py-1.5 text-xs font-bold text-cinema-gold hover:border-cinema-gold transition-colors duration-150"
                title="Einladungslink & Code teilen"
              >
                <Share2 className="w-3.5 h-3.5 text-cinema-red shrink-0" />
                <span className="cinema-ticket-divider pl-2 font-mono tracking-widest tabular-nums">{roomCode}</span>
              </button>

              {onLeaveRoom && (
                <button
                  onClick={() => setShowLeaveConfirm(true)}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-transparent hover:bg-cinema-red/10 border border-ink-primary/10 hover:border-cinema-red/40 text-xs font-medium text-ink-muted hover:text-cinema-red transition-colors duration-150"
                  title="Raum verlassen"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">Verlassen</span>
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {/* Leave Confirmation Modal */}
      {showLeaveConfirm && (
        <div className="fixed inset-0 bg-black/75 z-50 flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-theater-900 border border-ink-primary/15 rounded-xl p-6 max-w-sm w-full space-y-4 animate-zoomIn text-center">
            <div className="w-11 h-11 rounded-lg bg-cinema-red/15 text-cinema-red border border-cinema-red/40 flex items-center justify-center mx-auto">
              <LogOut className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display font-bold text-xl text-ink-primary">Runde verlassen?</h3>
              <p className="text-xs text-ink-muted mt-1.5 leading-relaxed">
                Möchtest du den Raum <span className="font-mono font-bold text-cinema-gold">[{roomCode}]</span> wirklich verlassen? Du kehrst zum Hauptbildschirm zurück.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <button
                onClick={() => setShowLeaveConfirm(false)}
                className="py-2.5 px-4 rounded-lg bg-theater-850 hover:bg-theater-800 text-ink-secondary hover:text-ink-primary font-semibold text-xs transition-colors border border-ink-primary/10"
              >
                Abbrechen
              </button>
              <button
                onClick={() => {
                  setShowLeaveConfirm(false);
                  onLeaveRoom?.();
                }}
                className="py-2.5 px-4 rounded-lg bg-cinema-red hover:bg-cinema-red-hover text-ink-primary font-bold text-xs border border-cinema-red transition-colors"
              >
                Ja, verlassen
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
