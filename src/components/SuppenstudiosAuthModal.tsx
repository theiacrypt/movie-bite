import React, { useState, useEffect } from 'react';
import {
  User as UserIcon,
  Lock,
  ShieldCheck,
  ShieldAlert,
  Fingerprint,
  QrCode,
  LogOut,
  X,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Film,
  Star,
  ExternalLink,
  ArrowRight
} from 'lucide-react';
import { suppenstudiosAuth, User, Review } from '../services/suppenstudiosAuth.js';
import { parseReviewContent, formatReviewDate } from '../utils/reviewParser.js';

interface SuppenstudiosAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SuppenstudiosAuthModal: React.FC<SuppenstudiosAuthModalProps> = ({ isOpen, onClose }) => {
  const [user, setUser] = useState<User | null>(suppenstudiosAuth.getUser());
  const [tab, setTab] = useState<'login' | 'register' | 'profile' | '2fa_setup' | 'my_reviews'>('login');

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');

  const [temp2FAToken, setTemp2FAToken] = useState<string | null>(null);
  const [totpCode, setTotpCode] = useState('');

  const [totpSetupData, setTotpSetupData] = useState<{ secret: string; qrUri: string; formattedSecret: string } | null>(null);
  const [setupCode, setSetupCode] = useState('');

  const [myReviews, setMyReviews] = useState<Review[]>([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    const unsub = suppenstudiosAuth.subscribe((u) => {
      setUser(u);
      if (u) {
        if (tab === 'login' || tab === 'register') {
          setTab('profile');
        }
      }
    });
    return unsub;
  }, [tab]);

  useEffect(() => {
    if (isOpen) {
      setError(null);
      setSuccess(null);
      if (user) {
        setTab('profile');
      } else {
        setTab('login');
      }
    }
  }, [isOpen, user]);

  if (!isOpen) return null;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const res = await suppenstudiosAuth.login(username, password);
      if (res.requires2FA) {
        setTemp2FAToken(res.tempToken);
        setSuccess(res.message);
      } else {
        setSuccess('Erfolgreich angemeldet!');
        setTimeout(() => setTab('profile'), 500);
      }
    } catch (err: any) {
      setError(err.message || 'Login fehlgeschlagen');
    } finally {
      setLoading(false);
    }
  };

  const handle2FAValidate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!temp2FAToken) return;
    setLoading(true);
    setError(null);

    try {
      await suppenstudiosAuth.validate2FALogin(temp2FAToken, totpCode);
      setTemp2FAToken(null);
      setTotpCode('');
      setSuccess('2FA-Verifikation erfolgreich!');
      setTimeout(() => setTab('profile'), 500);
    } catch (err: any) {
      setError(err.message || 'Ungültiger 2FA-Code');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      await suppenstudiosAuth.register(username, password, email || undefined);
      setSuccess('Account erfolgreich erstellt!');
      setTimeout(() => setTab('profile'), 500);
    } catch (err: any) {
      setError(err.message || 'Registrierung fehlgeschlagen');
    } finally {
      setLoading(false);
    }
  };

  const handlePasskeyLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      await suppenstudiosAuth.loginWithPasskey(username || undefined);
      setSuccess('Erfolgreich mit Passkey angemeldet!');
      setTimeout(() => setTab('profile'), 500);
    } catch (err: any) {
      setError(err.message || 'Passkey-Login abgebrochen');
    } finally {
      setLoading(false);
    }
  };

  const handleStart2FASetup = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await suppenstudiosAuth.setup2FA();
      setTotpSetupData(data);
      setTab('2fa_setup');
    } catch (err: any) {
      setError(err.message || '2FA-Setup konnte nicht gestartet werden');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify2FASetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await suppenstudiosAuth.verify2FASetup(setupCode);
      setSuccess('2FA erfolgreich aktiviert!');
      setTotpSetupData(null);
      setSetupCode('');
      setTimeout(() => setTab('profile'), 700);
    } catch (err: any) {
      setError(err.message || 'Falscher Bestätigungscode');
    } finally {
      setLoading(false);
    }
  };

  const handleLoadMyReviews = async () => {
    setLoading(true);
    try {
      const data = await suppenstudiosAuth.getMyReviews();
      setMyReviews(data.reviews || []);
      setTab('my_reviews');
    } catch {
      setError('Rezensionen konnten nicht geladen werden');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    suppenstudiosAuth.logout();
    setTab('login');
    setUsername('');
    setPassword('');
    setSuccess('Abgemeldet');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 animate-fadeIn">
      <div className="relative w-full max-w-md bg-theater-900 border border-ink-primary/15 rounded-xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-ink-primary/10 bg-theater-950 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-cinema-red flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-ink-primary" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-ink-primary tracking-tight">Suppenstudios ID</h2>
              <p className="text-[11px] text-ink-muted">
                Zentraler Account · <a href="https://account.suppenstudios.work" target="_blank" rel="noopener noreferrer" className="text-cinema-gold hover:underline">account.suppenstudios.work</a>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-ink-muted hover:text-ink-primary hover:bg-theater-850 transition-colors"
            aria-label="Schließen"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Feedback Alerts */}
        {error && (
          <div className="mx-6 mt-4 p-3 rounded-lg bg-cinema-red/10 border border-cinema-red/40 flex items-start gap-2.5 text-xs text-ink-primary">
            <AlertCircle className="w-4 h-4 text-cinema-red flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}
        {success && (
          <div className="mx-6 mt-4 p-3 rounded-lg bg-cinema-green/10 border border-cinema-green/40 flex items-start gap-2.5 text-xs text-ink-primary">
            <CheckCircle2 className="w-4 h-4 text-cinema-green flex-shrink-0 mt-0.5" />
            <span>{success}</span>
          </div>
        )}

        {/* Tabs wenn nicht eingeloggt */}
        {!user && !temp2FAToken && (
          <div className="flex border-b border-ink-primary/10 px-6 pt-2 bg-theater-950">
            <button
              onClick={() => { setTab('login'); setError(null); }}
              className={`flex-1 pb-3 font-mono text-[11px] font-bold tracking-wider uppercase transition-colors border-b-2 ${
                tab === 'login'
                  ? 'border-cinema-red text-ink-primary'
                  : 'border-transparent text-ink-muted hover:text-ink-primary'
              }`}
            >
              Anmelden
            </button>
            <button
              onClick={() => { setTab('register'); setError(null); }}
              className={`flex-1 pb-3 font-mono text-[11px] font-bold tracking-wider uppercase transition-colors border-b-2 ${
                tab === 'register'
                  ? 'border-cinema-red text-ink-primary'
                  : 'border-transparent text-ink-muted hover:text-ink-primary'
              }`}
            >
              Konto erstellen
            </button>
          </div>
        )}

        {/* Body Content */}
        <div className="p-6 overflow-y-auto space-y-4">
          {temp2FAToken ? (
            <form onSubmit={handle2FAValidate} className="space-y-4">
              <div className="p-4 rounded-lg bg-cinema-gold/10 border border-cinema-gold/35 text-center space-y-2">
                <ShieldAlert className="w-7 h-7 text-cinema-gold mx-auto" />
                <h3 className="font-display text-base font-bold text-ink-primary">2-Faktor-Authentifizierung</h3>
                <p className="text-xs text-ink-secondary">
                  Gib den 6-stelligen Code aus deiner Authenticator-App ein:
                </p>
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-wider text-ink-muted mb-1">6-stelliger Code</label>
                <input
                  type="text"
                  maxLength={6}
                  placeholder="123456"
                  value={totpCode}
                  onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, ''))}
                  className="w-full text-center text-2xl font-mono tracking-widest px-4 py-3 rounded-lg bg-theater-950 border border-ink-primary/15 text-ink-primary focus:outline-none focus:border-cinema-gold"
                  autoFocus
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setTemp2FAToken(null)}
                  className="flex-1 py-2.5 px-4 rounded-lg bg-theater-850 hover:bg-theater-800 border border-ink-primary/10 text-xs font-semibold text-ink-secondary"
                >
                  Abbrechen
                </button>
                <button
                  type="submit"
                  disabled={loading || totpCode.length !== 6}
                  className="flex-1 py-2.5 px-4 rounded-lg bg-cinema-gold hover:bg-cinema-gold-dark disabled:opacity-50 text-xs font-bold text-theater-950"
                >
                  {loading ? 'Wird geprüft...' : 'Bestätigen'}
                </button>
              </div>
            </form>
          ) : !user ? (
            tab === 'login' ? (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-wider text-ink-muted mb-1">Benutzername</label>
                  <div className="relative">
                    <UserIcon className="w-4 h-4 text-ink-muted absolute left-3 top-3" />
                    <input
                      type="text"
                      required
                      placeholder="z. B. MovieLover"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="w-full pl-9 pr-4 py-2.5 rounded-lg bg-theater-950 border border-ink-primary/15 text-ink-primary placeholder:text-ink-faint text-sm focus:outline-none focus:border-cinema-red"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-wider text-ink-muted mb-1">Passwort</label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-ink-muted absolute left-3 top-3" />
                    <input
                      type="password"
                      required
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-9 pr-4 py-2.5 rounded-lg bg-theater-950 border border-ink-primary/15 text-ink-primary placeholder:text-ink-faint text-sm focus:outline-none focus:border-cinema-red"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 px-4 rounded-lg bg-cinema-red hover:bg-cinema-red-hover text-ink-primary font-semibold text-sm border border-cinema-red disabled:opacity-50 transition-colors"
                >
                  {loading ? 'Anmelden...' : 'Anmelden'}
                </button>

                <div className="relative flex py-2 items-center">
                  <div className="flex-grow border-t border-ink-primary/10"></div>
                  <span className="flex-shrink mx-3 font-mono text-[10px] text-ink-muted uppercase tracking-wider">Oder</span>
                  <div className="flex-grow border-t border-ink-primary/10"></div>
                </div>

                <div className="space-y-2 pt-1">
                  <button
                    type="button"
                    onClick={() => suppenstudiosAuth.redirectToSSO({ mode: 'passkey' })}
                    className="w-full py-2.5 px-4 rounded-lg bg-cinema-gold/15 hover:bg-cinema-gold/25 border border-cinema-gold/40 flex items-center justify-center gap-2 text-cinema-gold font-bold text-xs transition-colors"
                  >
                    <Fingerprint className="w-4 h-4 text-cinema-gold" />
                    <span>Zentrales Login-Portal (auth.suppenstudios.work)</span>
                  </button>

                  <button
                    type="button"
                    onClick={handlePasskeyLogin}
                    disabled={loading}
                    className="w-full py-2.5 px-4 rounded-lg bg-theater-850 hover:bg-theater-800 border border-ink-primary/15 flex items-center justify-center gap-2 text-ink-primary font-semibold text-xs transition-colors"
                  >
                    <Fingerprint className="w-4 h-4 text-cinema-green" />
                    <span>Direkt mit Passkey anmelden</span>
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="space-y-4">
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-wider text-ink-muted mb-1">Benutzername *</label>
                  <div className="relative">
                    <UserIcon className="w-4 h-4 text-ink-muted absolute left-3 top-3" />
                    <input
                      type="text"
                      required
                      placeholder="Dein Wunschname"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="w-full pl-9 pr-4 py-2.5 rounded-lg bg-theater-950 border border-ink-primary/15 text-ink-primary placeholder:text-ink-faint text-sm focus:outline-none focus:border-cinema-red"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-wider text-ink-muted mb-1">E-Mail (optional)</label>
                  <input
                    type="email"
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-lg bg-theater-950 border border-ink-primary/15 text-ink-primary placeholder:text-ink-faint text-sm focus:outline-none focus:border-cinema-red"
                  />
                </div>

                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-wider text-ink-muted mb-1">Passwort * (min. 6 Zeichen)</label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-ink-muted absolute left-3 top-3" />
                    <input
                      type="password"
                      required
                      minLength={6}
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-9 pr-4 py-2.5 rounded-lg bg-theater-950 border border-ink-primary/15 text-ink-primary placeholder:text-ink-faint text-sm focus:outline-none focus:border-cinema-red"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 px-4 rounded-lg bg-cinema-red hover:bg-cinema-red-hover text-ink-primary font-semibold text-sm border border-cinema-red disabled:opacity-50 transition-colors"
                >
                  {loading ? 'Konto wird erstellt...' : 'Account erstellen'}
                </button>
              </form>
            )
          ) : tab === '2fa_setup' && totpSetupData ? (
            <form onSubmit={handleVerify2FASetup} className="space-y-4">
              <div className="text-center space-y-1">
                <QrCode className="w-7 h-7 text-cinema-gold mx-auto" />
                <h3 className="font-display text-base font-bold text-ink-primary">Authenticator einrichten</h3>
                <p className="text-xs text-ink-secondary">
                  Scanne den QR-Code oder gib den Secret Key in deine App ein:
                </p>
              </div>

              <div className="flex flex-col items-center justify-center p-3 bg-ink-primary rounded-lg mx-auto w-48 h-48">
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(totpSetupData.qrUri)}`}
                  alt="2FA QR Code"
                  className="w-40 h-40"
                />
              </div>

              <div className="p-2.5 rounded-lg bg-theater-950 border border-ink-primary/10 text-center">
                <p className="font-mono text-[10px] text-ink-muted uppercase tracking-wider">Manueller Schlüssel</p>
                <p className="text-xs font-mono font-bold text-cinema-gold tracking-wider select-all mt-0.5">
                  {totpSetupData.formattedSecret}
                </p>
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-wider text-ink-muted mb-1">Code zur Bestätigung</label>
                <input
                  type="text"
                  maxLength={6}
                  required
                  placeholder="123456"
                  value={setupCode}
                  onChange={(e) => setSetupCode(e.target.value.replace(/\D/g, ''))}
                  className="w-full text-center text-xl font-mono tracking-widest px-4 py-2.5 rounded-lg bg-theater-950 border border-ink-primary/15 text-ink-primary focus:outline-none focus:border-cinema-gold"
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setTab('profile')}
                  className="flex-1 py-2 px-3 rounded-lg bg-theater-850 border border-ink-primary/10 text-xs font-semibold text-ink-secondary"
                >
                  Zurück
                </button>
                <button
                  type="submit"
                  disabled={loading || setupCode.length !== 6}
                  className="flex-1 py-2 px-3 rounded-lg bg-cinema-gold hover:bg-cinema-gold-dark text-theater-950 text-xs font-bold"
                >
                  {loading ? 'Wird aktiviert...' : 'Aktivieren'}
                </button>
              </div>
            </form>
          ) : tab === 'my_reviews' ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-bold text-ink-primary flex items-center gap-1.5">
                  <Film className="w-4 h-4 text-cinema-red" />
                  <span>Meine Rezensionen ({myReviews.length})</span>
                </h3>
                <button
                  onClick={() => setTab('profile')}
                  className="font-mono text-[10px] uppercase tracking-wider text-ink-muted hover:text-ink-primary"
                >
                  ← Zurück
                </button>
              </div>

              {myReviews.length === 0 ? (
                <p className="font-serif italic text-sm text-ink-muted text-center py-6">
                  Du hast noch keine Rezensionen verfasst.
                </p>
              ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {myReviews.map((rev) => {
                    const { cleanText, hasSpoiler, tags } = parseReviewContent(rev.review_text);
                    return (
                      <div key={rev.id} className="p-3 rounded-lg bg-theater-950 border border-ink-primary/10 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-display text-xs font-bold text-ink-primary truncate">{rev.movie_title}</span>
                          <span className="font-mono text-[11px] font-bold text-cinema-gold px-2 py-0.5 rounded bg-cinema-gold/10 border border-cinema-gold/30 inline-flex items-center gap-1 shrink-0 tabular-nums">
                            <Star className="w-3 h-3 fill-cinema-gold" />
                            <span>{rev.rating}/10</span>
                          </span>
                        </div>
                        {hasSpoiler && (
                          <span className="inline-block font-mono text-[9px] uppercase tracking-wider font-bold px-1.5 py-0.5 rounded bg-cinema-gold/10 text-cinema-gold border border-cinema-gold/30">
                            Spoiler
                          </span>
                        )}
                        {cleanText && (
                          <p className="font-serif text-xs text-ink-secondary line-clamp-2 italic">„{cleanText}“</p>
                        )}
                        {tags.length > 0 && (
                          <div className="flex flex-wrap gap-1 pt-0.5">
                            {tags.slice(0, 4).map(t => (
                              <span key={t.id} className="font-mono text-[9px] px-1.5 py-0.5 rounded bg-theater-850 text-ink-secondary border border-ink-primary/10">
                                {t.label}
                              </span>
                            ))}
                            {tags.length > 4 && (
                              <span className="font-mono text-[9px] px-1.5 py-0.5 rounded bg-theater-850 text-ink-muted border border-ink-primary/10">
                                +{tags.length - 4}
                              </span>
                            )}
                          </div>
                        )}
                        <p className="font-mono text-[10px] text-ink-faint">{formatReviewDate(rev.created_at, { day: '2-digit', month: '2-digit', year: 'numeric' })}</p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-theater-950 border border-ink-primary/10 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-cinema-red flex items-center justify-center text-ink-primary font-display font-bold text-base">
                    {user?.username.substring(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-display text-sm font-bold text-ink-primary">{user?.username}</h3>
                    <p className="text-[11px] text-ink-muted">{user?.email || 'Keine E-Mail hinterlegt'}</p>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="p-2 rounded-lg text-cinema-red hover:bg-cinema-red/10 transition-colors"
                  title="Abmelden"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>

              <a
                href="https://account.suppenstudios.work"
                target="_blank"
                rel="noopener noreferrer"
                className="p-3.5 rounded-lg bg-cinema-gold/10 border border-cinema-gold/35 flex items-center justify-between hover:border-cinema-gold transition-colors group"
                title="Zentrales Konto auf account.suppenstudios.work verwalten"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-md bg-cinema-gold text-theater-950 flex items-center justify-center font-mono text-xs font-bold shrink-0">
                    SS
                  </div>
                  <div className="text-left">
                    <div className="text-xs font-bold text-cinema-gold flex items-center gap-1.5">
                      <span>Suppenstudios Account Dashboard</span>
                      <ExternalLink className="w-3 h-3 text-cinema-gold" />
                    </div>
                    <div className="text-[10px] text-ink-muted">
                      Avatare, Badges, Passkeys &amp; Sicherheit verwalten
                    </div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-cinema-gold group-hover:translate-x-0.5 transition-transform shrink-0" />
              </a>

              <div className="space-y-2.5">
                <h4 className="font-mono text-[10px] font-bold text-ink-muted uppercase tracking-wider">Sicherheit &amp; 2FA</h4>

                <div className="p-3.5 rounded-lg bg-theater-950 border border-ink-primary/10 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className={`w-5 h-5 ${user?.totp_enabled ? 'text-cinema-green' : 'text-ink-muted'}`} />
                    <div>
                      <div className="text-xs font-semibold text-ink-primary">Authenticator App (TOTP)</div>
                      <div className="text-[10px] text-ink-muted">
                        {user?.totp_enabled ? 'Aktiviert' : 'Nicht aktiviert'}
                      </div>
                    </div>
                  </div>
                  {user?.totp_enabled ? (
                    <span className="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 bg-cinema-green/15 text-cinema-green rounded-md font-bold border border-cinema-green/35">
                      Aktiv
                    </span>
                  ) : (
                    <button
                      onClick={handleStart2FASetup}
                      disabled={loading}
                      className="px-2.5 py-1 rounded-md bg-cinema-gold hover:bg-cinema-gold-dark text-theater-950 text-xs font-bold"
                    >
                      Einrichten
                    </button>
                  )}
                </div>

                <div className="p-3.5 rounded-lg bg-theater-950 border border-ink-primary/10 space-y-2.5">
                  <div className="flex items-center gap-2.5">
                    <Fingerprint className={`w-5 h-5 ${user?.has_passkey ? 'text-cinema-green' : 'text-ink-muted'}`} />
                    <div>
                      <div className="text-xs font-semibold text-ink-primary">Passkey (FIDO2)</div>
                      <div className="text-[10px] text-ink-muted">
                        {user?.has_passkey ? 'Passkey registriert' : 'Passwortloses Einloggen'}
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => suppenstudiosAuth.redirectToCreatePasskey()}
                    className="w-full py-2 px-3 rounded-lg bg-cinema-gold/15 hover:bg-cinema-gold/25 text-cinema-gold text-xs font-bold border border-cinema-gold/35 flex items-center justify-center gap-2 transition-colors"
                  >
                    <Fingerprint className="w-4 h-4 text-cinema-gold" />
                    <span>Passkey auf auth.suppenstudios.work hinzufügen</span>
                  </button>
                </div>
              </div>

              <button
                onClick={handleLoadMyReviews}
                className="w-full py-2.5 px-4 rounded-lg bg-theater-850 hover:bg-theater-800 border border-ink-primary/15 flex items-center justify-center gap-2 text-xs font-semibold text-ink-primary transition-colors"
              >
                <Film className="w-4 h-4 text-cinema-red" />
                <span>Meine Filmrezensionen anzeigen</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
