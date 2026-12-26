import React, { useState, useEffect } from 'react';
import { MoviePoster } from './MoviePoster.js';
import {
  Star,
  MessageSquare,
  X,
  Send,
  Trash2,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  Crown,
  Eye,
  EyeOff,
  ThumbsUp,
  AlertTriangle,
  Music,
  Zap,
  Smile,
  Check,
  Brain,
  Palette,
  Compass
} from 'lucide-react';
import { suppenstudiosAuth, Review, User, isChefUser } from '../services/suppenstudiosAuth.js';
import { tasteProfileService, REVIEW_CATEGORIES } from '../services/tasteProfile.js';
import { parseReviewContent, resolveReviewTag, formatReviewDate } from '../utils/reviewParser.js';

interface MovieReviewsModalProps {
  movieId: string | number;
  movieTitle: string;
  moviePoster?: string;
  isOpen: boolean;
  onClose: () => void;
  onOpenAuth?: () => void;
}

const isChef = isChefUser;

interface ReviewWithLocal extends Review {
  _helpfulLocal?: boolean;
  _helpfulCount?: number;
  _parsedTags?: string[];
  _hasSpoiler?: boolean;
}

export const MovieReviewsModal: React.FC<MovieReviewsModalProps> = ({
  movieId,
  movieTitle,
  moviePoster,
  isOpen,
  onClose,
  onOpenAuth
}) => {
  const [currentUser, setCurrentUser] = useState<User | null>(suppenstudiosAuth.getUser());
  const [reviews, setReviews] = useState<ReviewWithLocal[]>([]);
  const [averageRating, setAverageRating] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [rating, setRating] = useState<number>(8);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [reviewText, setReviewText] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [showDetailedCategories, setShowDetailedCategories] = useState(true);
  const [hasSpoiler, setHasSpoiler] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; text: string; influenceText?: string } | null>(null);

  const [revealedSpoilers, setRevealedSpoilers] = useState<Set<string>>(new Set());
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  useEffect(() => {
    const unsub = suppenstudiosAuth.subscribe(setCurrentUser);
    return unsub;
  }, []);

  const loadReviews = async () => {
    if (!movieId) return;
    setLoading(true);
    try {
      const res = await suppenstudiosAuth.getMovieReviews(movieId);
      const sorted: ReviewWithLocal[] = (res.reviews || []).map(r => {
        const parsed = parseReviewContent(r.review_text);
        return {
          ...r,
          review_text: parsed.cleanText,
          _parsedTags: parsed.tags.map(t => t.id),
          _hasSpoiler: parsed.hasSpoiler,
        };
      }).sort((a, b) => {
        if (isChef(a) && !isChef(b)) return -1;
        if (!isChef(a) && isChef(b)) return 1;
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      });

      setReviews(sorted);
      setAverageRating(res.averageRating);

      sorted.forEach(rev => {
        tasteProfileService.recordReviewRead(rev, movieId);
      });

      setRating(7);
      setSelectedTags([]);
      setReviewText('');
      setHasSpoiler(false);

      const enrichedList = tasteProfileService.getEnrichedReviews();
      const myLocal = enrichedList.find(e => String(e.movieId) === String(movieId));
      const myRev = currentUser ? sorted.find(r => r.user_id === currentUser.id) : undefined;
      if (myLocal) {
        const localParsed = parseReviewContent(myLocal.reviewText || '');
        setRating(myLocal.rating);
        setSelectedTags(myLocal.selectedTags?.length ? myLocal.selectedTags : localParsed.tags.map(t => t.id));
        setReviewText(localParsed.cleanText);
        setHasSpoiler(Boolean(myLocal.hasSpoiler || localParsed.hasSpoiler));
      } else if (myRev) {
        setRating(myRev.rating);
        setReviewText(myRev.review_text || '');
        if (myRev._parsedTags?.length) setSelectedTags(myRev._parsedTags);
        setHasSpoiler(Boolean(myRev._hasSpoiler));
      }
    } catch (err) {
      console.error('Fehler beim Laden der Reviews:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && movieId) {
      setFeedback(null);
      setRevealedSpoilers(new Set());
      setConfirmDeleteId(null);
      loadReviews();
    }
  }, [isOpen, movieId, currentUser?.id]);

  const toggleTag = (tagId: string) => {
    setSelectedTags(prev =>
      prev.includes(tagId) ? prev.filter(t => t !== tagId) : [...prev, tagId]
    );
  };

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) { onOpenAuth?.(); return; }

    setSubmitting(true);
    setFeedback(null);
    try {
      const result = await tasteProfileService.saveEnrichedReview({
        movieId,
        movieTitle,
        moviePoster,
        rating,
        reviewText,
        selectedTags,
        hasSpoiler
      });

      setFeedback({
        type: 'success',
        text: result.message,
        influenceText: result.influenceText
      });
      await loadReviews();
    } catch (err: any) {
      setFeedback({ type: 'error', text: err.message || 'Fehler beim Speichern' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (reviewId: string) => {
    setConfirmDeleteId(null);
    try {
      await suppenstudiosAuth.deleteReview(reviewId);
      setFeedback({ type: 'success', text: 'Rezension gelöscht.' });
      setRating(7);
      setSelectedTags([]);
      setReviewText('');
      setHasSpoiler(false);
      await loadReviews();
    } catch (err: any) {
      setFeedback({ type: 'error', text: err.message || 'Löschen fehlgeschlagen' });
    }
  };

  const toggleHelpful = (reviewId: string) => {
    setReviews(prev => prev.map(r => {
      if (r.id !== reviewId) return r;
      const wasHelpful = r._helpfulLocal;
      return {
        ...r,
        _helpfulLocal: !wasHelpful,
        _helpfulCount: (r._helpfulCount ?? 0) + (wasHelpful ? -1 : 1)
      };
    }));
  };

  const toggleSpoilerReveal = (reviewId: string) => {
    setRevealedSpoilers(prev => {
      const next = new Set(prev);
      if (next.has(reviewId)) next.delete(reviewId); else next.add(reviewId);
      return next;
    });
  };

  const getReviewText = (rev: ReviewWithLocal) => {
    if (typeof rev._hasSpoiler === 'boolean') {
      return { text: rev.review_text || '', hasSpoiler: rev._hasSpoiler };
    }
    const parsed = parseReviewContent(rev.review_text);
    return { text: parsed.cleanText, hasSpoiler: parsed.hasSpoiler };
  };

  const starColor = (star: number, current: number) =>
    star <= current ? 'text-cinema-gold fill-cinema-gold' : 'text-ink-faint';

  const renderCategoryGroup = (
    title: string,
    Icon: React.ComponentType<{ className?: string }>,
    options: readonly { readonly id: string; readonly label: string }[],
    compact = false
  ) => (
    <div>
      <span className="font-mono text-[10px] font-bold text-ink-muted uppercase tracking-wider flex items-center gap-1 mb-1.5">
        <Icon className="w-3 h-3 text-cinema-gold" /> {title}
      </span>
      <div className="flex flex-wrap gap-1.5">
        {options.map(opt => {
          const active = selectedTags.includes(opt.id);
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => toggleTag(opt.id)}
              className={`font-medium rounded-md border transition-colors flex items-center gap-1 ${
                compact ? 'text-[10px] px-2 py-0.5' : 'text-[11px] px-2.5 py-1'
              } ${
                active
                  ? 'bg-cinema-gold/20 border-cinema-gold text-cinema-gold'
                  : 'bg-theater-900 border-ink-primary/10 text-ink-muted hover:text-ink-primary hover:border-ink-primary/25'
              }`}
            >
              {active && <Check className={compact ? 'w-2.5 h-2.5' : 'w-3 h-3'} />}
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 animate-fadeIn">
      <div className="relative w-full max-w-2xl bg-theater-900 border border-ink-primary/15 rounded-xl overflow-hidden flex flex-col max-h-[90vh] animate-zoomIn">

        {/* Header */}
        <div className="px-5 py-4 border-b border-ink-primary/10 bg-theater-950 flex items-center justify-between shrink-0 gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-14 poster-scanlines rounded-md overflow-hidden shrink-0 cinema-poster-frame">
              <MoviePoster
                src={moviePoster}
                title={movieTitle}
                tmdbSize="w92"
                compact
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-display text-lg font-bold text-ink-primary truncate">{movieTitle}</h2>
                {averageRating !== null && (
                  <span className="font-mono text-[11px] font-bold text-cinema-gold px-2 py-0.5 rounded-md bg-cinema-gold/10 border border-cinema-gold/30 inline-flex items-center gap-1 tabular-nums">
                    <Star className="w-3 h-3 fill-cinema-gold" />
                    <span>{averageRating}/10 · {reviews.length}</span>
                  </span>
                )}
              </div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-ink-muted mt-0.5">Community Rezensionen &amp; Bewertungen</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-ink-muted hover:text-ink-primary hover:bg-theater-850 transition-colors shrink-0" aria-label="Schließen">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 overflow-y-auto space-y-5 flex-1">
          {feedback && (
            <div className={`p-3.5 rounded-lg flex items-center gap-2 text-xs animate-slideUp border ${
              feedback.type === 'success'
                ? 'bg-cinema-green/15 border-cinema-green/40 text-ink-primary'
                : 'bg-cinema-red/15 border-cinema-red/40 text-ink-primary'
            }`}>
              {feedback.type === 'success'
                ? <CheckCircle2 className="w-4 h-4 shrink-0 text-cinema-green" />
                : <AlertCircle className="w-4 h-4 shrink-0 text-cinema-red" />
              }
              <span>{feedback.text}</span>
            </div>
          )}

          {/* Write Review Form */}
          <div className="p-4 sm:p-5 rounded-xl bg-theater-950 border border-ink-primary/10 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-ink-primary flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-cinema-red" />
                {currentUser ? 'Deine detaillierte Rezension' : 'Mit Suppenstudios-Account bewerten'}
              </span>
              {currentUser && (
                <span className="font-mono text-[11px] font-bold px-2.5 py-0.5 rounded-md bg-cinema-gold/10 text-cinema-gold border border-cinema-gold/30 tabular-nums">
                  {hoverRating ?? rating} / 10
                </span>
              )}
            </div>

            {currentUser ? (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="font-mono text-[10px] uppercase tracking-wider text-ink-muted block mb-1.5">
                    Gesamtbewertung
                  </label>
                  <div className="flex items-center gap-1 flex-wrap p-2 rounded-lg bg-theater-900 border border-ink-primary/10">
                    {[1,2,3,4,5,6,7,8,9,10].map(star => (
                      <button
                        key={star}
                        type="button"
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(null)}
                        onClick={() => setRating(star)}
                        className="p-1 transition-transform hover:scale-110 focus:outline-none"
                      >
                        <Star className={`w-5 h-5 transition-colors ${starColor(star, hoverRating ?? rating)}`} />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Granular Categories */}
                <div className="space-y-3 p-3.5 rounded-lg bg-theater-900 border border-ink-primary/10">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-ink-primary flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-cinema-gold" />
                      Detaillierte Kriterien
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowDetailedCategories(p => !p)}
                      className="font-mono text-[10px] uppercase tracking-wider text-cinema-gold hover:underline font-bold"
                    >
                      {showDetailedCategories ? 'Einklappen' : 'Wählen'}
                    </button>
                  </div>

                  {showDetailedCategories && (
                    <div className="space-y-3.5 pt-2 editorial-ledger">
                      {renderCategoryGroup(REVIEW_CATEGORIES.music.title, Music, REVIEW_CATEGORIES.music.options)}
                      {renderCategoryGroup(REVIEW_CATEGORIES.pacing.title, Zap, REVIEW_CATEGORIES.pacing.options)}
                      {renderCategoryGroup(REVIEW_CATEGORIES.story.title, Brain, REVIEW_CATEGORIES.story.options)}
                      {renderCategoryGroup(REVIEW_CATEGORIES.acting.title, Smile, REVIEW_CATEGORIES.acting.options)}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {renderCategoryGroup(REVIEW_CATEGORIES.visuals.title, Palette, REVIEW_CATEGORIES.visuals.options, true)}
                        {renderCategoryGroup(REVIEW_CATEGORIES.recommendation.title, Compass, REVIEW_CATEGORIES.recommendation.options, true)}
                      </div>
                    </div>
                  )}
                </div>

                <textarea
                  rows={3}
                  placeholder="Deine Rezension: Was hat dich begeistert oder gestört? Wie war die Stimmung?"
                  value={reviewText}
                  onChange={e => setReviewText(e.target.value)}
                  className="w-full p-3 font-serif text-sm text-ink-primary placeholder:text-ink-faint bg-theater-900 border border-ink-primary/15 rounded-lg focus:outline-none focus:border-cinema-red resize-none transition-colors"
                />

                <div className="flex items-center justify-between pt-1 gap-3">
                  <label className="flex items-center gap-2 cursor-pointer group">
                    <div
                      onClick={() => setHasSpoiler(p => !p)}
                      className={`w-8 h-4 rounded-full transition-colors relative ${hasSpoiler ? 'bg-cinema-gold' : 'bg-theater-750'}`}
                    >
                      <div className={`absolute top-0.5 w-3 h-3 rounded-full bg-ink-primary transition-all ${hasSpoiler ? 'left-4' : 'left-0.5'}`} />
                    </div>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-ink-muted group-hover:text-ink-primary flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3 text-cinema-gold" />
                      Spoiler
                    </span>
                  </label>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="py-2.5 px-5 rounded-lg bg-cinema-red hover:bg-cinema-red-hover text-ink-primary font-semibold text-xs flex items-center gap-2 border border-cinema-red disabled:opacity-50 transition-colors"
                  >
                    <Send className="w-3.5 h-3.5" />
                    {submitting ? 'Speichert...' : 'Veröffentlichen'}
                  </button>
                </div>
              </form>
            ) : (
              <div className="text-center py-4 space-y-2.5">
                <p className="font-serif text-sm text-ink-muted">
                  Melde dich an, um Filmrezensionen zu schreiben und dein Geschmacksprofil zu schärfen.
                </p>
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-theater-850 hover:bg-theater-800 text-xs font-semibold text-ink-primary border border-ink-primary/15 transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5 text-cinema-gold" />
                  Jetzt anmelden / Konto erstellen
                </button>
              </div>
            )}
          </div>

          {/* Reviews List */}
          <div className="space-y-3">
            <h3 className="font-mono text-[11px] font-bold text-ink-muted uppercase tracking-wider flex items-center gap-2">
              Alle Rezensionen
              <span className="tabular-nums">({reviews.length})</span>
            </h3>

            {loading ? (
              <div className="space-y-2">
                {[1,2].map(i => <div key={i} className="h-20 rounded-xl shimmer border border-ink-primary/5" />)}
              </div>
            ) : reviews.length === 0 ? (
              <div className="text-center py-8 text-ink-muted text-xs space-y-1">
                <MessageSquare className="w-7 h-7 mx-auto text-ink-faint mb-2" />
                <p className="font-serif italic text-sm">Noch keine Rezensionen. Sei der Erste!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {reviews.map(rev => {
                  const chef = isChef(rev);
                  const { text: revText, hasSpoiler: spoiler } = getReviewText(rev);
                  const revealed = revealedSpoilers.has(rev.id);
                  const isOwn = currentUser?.id === rev.user_id;
                  const parsedTags = rev._parsedTags || [];

                  return (
                    <div
                      key={rev.id}
                      className={`p-4 rounded-xl border space-y-2.5 relative group transition-colors ${
                        chef ? 'chef-review-card' : 'bg-theater-950 border-ink-primary/10'
                      }`}
                    >
                      {chef && (
                        <div className="flex items-center gap-2 pb-2 border-b border-cinema-gold/25">
                          <Crown className="w-3.5 h-3.5 text-cinema-gold fill-cinema-gold" />
                          <span className="font-mono text-[10px] font-bold text-cinema-gold uppercase tracking-widest">
                            Chef's Pick
                          </span>
                          <span className="chef-badge ml-auto">
                            <Crown className="w-2.5 h-2.5" />
                            Chef
                          </span>
                        </div>
                      )}

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-mono text-xs font-bold ${
                            chef
                              ? 'bg-cinema-gold text-theater-950'
                              : 'bg-cinema-red text-ink-primary'
                          }`}>
                            {rev.username ? rev.username.substring(0, 2).toUpperCase() : 'U'}
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className={`text-xs font-bold ${chef ? 'text-cinema-gold' : 'text-ink-primary'}`}>
                                {rev.username || 'Suppenstudios Nutzer'}
                              </span>
                            </div>
                            <span className="font-mono text-[10px] text-ink-faint">
                              {formatReviewDate(rev.created_at)}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="font-mono text-sm font-bold flex items-center gap-1 text-cinema-gold tabular-nums">
                            <Star className="w-3.5 h-3.5 fill-cinema-gold text-cinema-gold" />
                            <span>{rev.rating}</span>
                            <span className="text-xs font-normal text-ink-muted">/10</span>
                          </span>

                          {isOwn && (
                            confirmDeleteId === rev.id ? (
                              <div className="flex items-center gap-1.5">
                                <span className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                                  Löschen?
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleDelete(rev.id)}
                                  className="px-2 py-0.5 rounded bg-cinema-red hover:bg-cinema-red-hover text-ink-primary font-mono text-[10px] uppercase font-bold transition-colors"
                                >
                                  Ja
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="px-2 py-0.5 rounded bg-theater-850 hover:bg-theater-800 text-ink-secondary border border-ink-primary/15 font-mono text-[10px] uppercase transition-colors"
                                >
                                  Nein
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(rev.id)}
                                className="p-1 text-ink-faint hover:text-cinema-red rounded transition-colors opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
                                title="Rezension löschen"
                                aria-label="Rezension löschen"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )
                          )}
                        </div>
                      </div>

                      {spoiler && !revealed ? (
                        <button
                          onClick={() => toggleSpoilerReveal(rev.id)}
                          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-cinema-gold/10 border border-cinema-gold/30 text-cinema-gold font-mono text-[10px] uppercase tracking-wider font-bold hover:bg-cinema-gold/15 transition-colors"
                        >
                          <EyeOff className="w-3.5 h-3.5" />
                          Spoiler verborgen · Anzeigen
                        </button>
                      ) : (
                        <>
                          {revText && (
                            <div className="relative">
                              <p className={`font-serif text-sm leading-relaxed pl-0.5 ${chef ? 'text-ink-primary' : 'text-ink-secondary'}`}>
                                {revText}
                              </p>
                              {spoiler && revealed && (
                                <button
                                  onClick={() => toggleSpoilerReveal(rev.id)}
                                  className="mt-1 font-mono text-[10px] uppercase tracking-wider text-cinema-gold hover:underline flex items-center gap-1"
                                >
                                  <Eye className="w-3 h-3" /> Spoiler verbergen
                                </button>
                              )}
                            </div>
                          )}

                          {parsedTags.length > 0 && (
                            <div className="flex flex-wrap gap-1 pt-1">
                              {parsedTags.map(tagId => (
                                <span
                                  key={tagId}
                                  className="font-mono text-[9px] font-medium px-2 py-0.5 rounded bg-theater-900 border border-ink-primary/10 text-ink-secondary"
                                >
                                  {resolveReviewTag(tagId).label}
                                </span>
                              ))}
                            </div>
                          )}

                          {!revText && parsedTags.length === 0 && (
                            <p className="font-serif text-xs text-ink-muted italic">Nur Sternebewertung</p>
                          )}

                          {!revText && spoiler && revealed && (
                            <button
                              onClick={() => toggleSpoilerReveal(rev.id)}
                              className="mt-1 font-mono text-[10px] uppercase tracking-wider text-cinema-gold hover:underline flex items-center gap-1"
                            >
                              <Eye className="w-3 h-3" /> Spoiler verbergen
                            </button>
                          )}
                        </>
                      )}

                      {!isOwn && (
                        <div className="flex justify-end pt-2 border-t border-ink-primary/10">
                          <button
                            onClick={() => toggleHelpful(rev.id)}
                            className={`flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider font-semibold px-2.5 py-1 rounded-md border transition-colors ${
                              rev._helpfulLocal
                                ? 'bg-cinema-green/15 text-cinema-green border-cinema-green/35'
                                : 'text-ink-muted hover:text-ink-primary border-transparent hover:border-ink-primary/15'
                            }`}
                          >
                            <ThumbsUp className={`w-3 h-3 ${rev._helpfulLocal ? 'fill-cinema-green' : ''}`} />
                            Hilfreich
                            {(rev._helpfulCount ?? 0) > 0 && (
                              <span className="ml-0.5 opacity-80">({rev._helpfulCount})</span>
                            )}
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
