import React, { useState, useEffect, useCallback } from 'react';
import {
  Flame, RefreshCw, Crown, Star, MessageSquare,
  ThumbsUp, Sparkles, Quote, AlertTriangle
} from 'lucide-react';
import { suppenstudiosAuth, Review, isChefUser } from '../services/suppenstudiosAuth.js';
import { parseReviewContent, formatReviewDate, ReviewTagSentiment } from '../utils/reviewParser.js';
import { MoviePoster } from './MoviePoster.js';

const DISPLAY_COUNT = 6;

interface TrendingReviewsProps {
  onOpenReview?: (movieId: string, movieTitle: string, moviePoster?: string) => void;
}

function weightedShuffle(reviews: Review[], count: number): Review[] {
  if (reviews.length === 0) return [];

  const scored = reviews.map(r => {
    const likes   = (r as any).helpful_count ?? 0;
    const isChef  = isChefUser(r);
    const score   = (likes * 2.5) + (isChef ? 4 : 0) + Math.random() * 6;
    return { review: r, score };
  });

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, count)
    .map(s => s.review);
}

function tagPillClass(type: ReviewTagSentiment) {
  if (type === 'positive') return 'bg-cinema-green/10 text-cinema-green border-cinema-green/30';
  if (type === 'negative') return 'bg-cinema-red/10 text-cinema-red border-cinema-red/30';
  return 'bg-theater-850 text-ink-secondary border-ink-primary/10';
}

function ratingColor(rating: number) {
  if (rating >= 8) return 'text-cinema-green';
  if (rating >= 6) return 'text-cinema-gold';
  if (rating >= 4) return 'text-cinema-amber';
  return 'text-cinema-red';
}

export const TrendingReviews: React.FC<TrendingReviewsProps> = ({ onOpenReview }) => {
  const [allReviews, setAllReviews] = useState<Review[]>([]);
  const [displayed, setDisplayed] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [shuffleCount, setShuffleCount] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [revealedSpoilers, setRevealedSpoilers] = useState<Set<string>>(new Set());

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    suppenstudiosAuth.getTopReviews(40).then(res => {
      if (!cancelled) {
        setAllReviews(res.reviews ?? []);
        setLoading(false);
      }
    });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (allReviews.length > 0) {
      setDisplayed(weightedShuffle(allReviews, DISPLAY_COUNT));
    }
  }, [allReviews, shuffleCount]);

  const handleShuffle = useCallback(() => {
    setSpinning(true);
    setTimeout(() => setSpinning(false), 500);
    setShuffleCount(c => c + 1);
    setRevealedSpoilers(new Set());
  }, []);

  const toggleSpoiler = (id: string) => {
    setRevealedSpoilers(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  if (loading) {
    return (
      <div className="w-full max-w-4xl mx-auto mt-8">
        <div className="flex items-center gap-2.5 mb-4 px-1">
          <Flame className="w-4 h-4 text-cinema-red animate-pulse" />
          <span className="font-mono text-xs uppercase tracking-wider text-ink-muted">Beliebte Rezensionen</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-44 rounded-xl shimmer border border-ink-primary/5" />
          ))}
        </div>
      </div>
    );
  }

  if (displayed.length === 0) return null;

  return (
    <div className="w-full max-w-4xl mx-auto mt-8">
      {/* ─── Section header ───────────────────────── */}
      <div className="flex items-center justify-between mb-4 px-1 pt-4 editorial-ledger">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-lg bg-cinema-red/10 border border-cinema-red/35">
            <Flame className="w-4 h-4 text-cinema-red" />
          </div>
          <div>
            <h3 className="font-display text-base font-bold text-ink-primary tracking-tight">Beliebte Rezensionen</h3>
            <p className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">Zufällig aus dem Archiv gemischt</p>
          </div>
        </div>

        <button
          onClick={handleShuffle}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-theater-900 hover:bg-theater-850 border border-ink-primary/15 hover:border-cinema-gold/50 font-mono text-[10px] uppercase tracking-wider font-bold text-ink-secondary hover:text-ink-primary transition-colors group"
        >
          <RefreshCw className={`w-3.5 h-3.5 transition-transform duration-500 ${spinning ? 'rotate-180' : 'group-hover:rotate-90'}`} />
          Neu mischen
        </button>
      </div>

      {/* ─── Review Cards ─────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {displayed.map((review, idx) => {
          const isChef    = isChefUser(review);
          const { cleanText: text, hasSpoiler: spoiler, tags } = parseReviewContent(review.review_text);
          const revealed  = revealedSpoilers.has(review.id);
          const likes     = (review as any).helpful_count ?? 0;
          const visibleTags = tags.slice(0, 3);
          const extraTagCount = tags.length - visibleTags.length;

          return (
            <div
              key={`${review.id}-${shuffleCount}`}
              onClick={() => onOpenReview?.(review.movie_id, review.movie_title, review.movie_poster)}
              className={`flex flex-col rounded-xl border overflow-hidden transition-colors group animate-fadeIn cursor-pointer bg-theater-900 ${
                isChef
                  ? 'border-cinema-gold/40 hover:border-cinema-gold'
                  : 'border-ink-primary/10 hover:border-cinema-red/45'
              }`}
              style={{ animationDelay: `${idx * 50}ms` }}
            >
              {isChef && (
                <div className="flex items-center gap-1.5 px-3 py-1.5 bg-cinema-gold/10 border-b border-cinema-gold/25">
                  <Crown className="w-3 h-3 text-cinema-gold fill-cinema-gold" />
                  <span className="font-mono text-[10px] font-bold text-cinema-gold uppercase tracking-widest">
                    Chef's Pick
                  </span>
                  <Sparkles className="w-2.5 h-2.5 text-cinema-gold ml-auto" />
                </div>
              )}

              {/* Movie info row */}
              <div className="flex items-center gap-3 px-3 pt-3 pb-2">
                <div className="w-9 h-12 rounded-md overflow-hidden shrink-0 bg-theater-850 poster-scanlines cinema-poster-frame">
                  <MoviePoster
                    src={review.movie_poster}
                    title={review.movie_title}
                    tmdbSize="w92"
                    compact
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <p className={`font-display text-xs font-bold line-clamp-1 group-hover:text-cinema-red transition-colors ${isChef ? 'text-cinema-gold' : 'text-ink-primary'}`}>
                    {review.movie_title}
                  </p>
                  <div className="flex items-center gap-1 mt-0.5 font-mono tabular-nums">
                    <Star className={`w-3 h-3 ${ratingColor(review.rating)}`} />
                    <span className={`text-xs font-bold ${ratingColor(review.rating)}`}>
                      {review.rating}
                    </span>
                    <span className="text-[10px] text-ink-muted">/10</span>
                  </div>
                </div>

                <MessageSquare className="w-3.5 h-3.5 text-ink-faint group-hover:text-cinema-red transition-colors shrink-0" />
              </div>

              {/* Review text & tags */}
              <div className="px-3 pb-2.5 flex-1 space-y-2">
                {text || tags.length > 0 ? (
                  spoiler && !revealed ? (
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); toggleSpoiler(review.id); }}
                      className="w-full font-mono text-[10px] uppercase tracking-wider text-cinema-gold bg-cinema-gold/10 border border-cinema-gold/30 rounded-lg py-1.5 font-bold hover:bg-cinema-gold/15 transition-colors flex items-center justify-center gap-1.5"
                    >
                      <AlertTriangle className="w-3 h-3 text-cinema-gold" />
                      <span>Spoiler · Anzeigen</span>
                    </button>
                  ) : (
                    <div className="space-y-1.5">
                      {text && (
                        <div>
                          <Quote className="w-3 h-3 text-ink-faint mb-1" />
                          <p className={`font-serif text-[12px] leading-relaxed line-clamp-3 ${isChef ? 'text-ink-primary' : 'text-ink-secondary'}`}>
                            {text}
                          </p>
                        </div>
                      )}
                      {visibleTags.length > 0 && (
                        <div className="flex flex-wrap gap-1 pt-0.5">
                          {visibleTags.map(tag => (
                            <span
                              key={tag.id}
                              className={`font-mono text-[9px] font-medium px-1.5 py-0.5 rounded border ${tagPillClass(tag.type)}`}
                            >
                              {tag.label}
                            </span>
                          ))}
                          {extraTagCount > 0 && (
                            <span className="font-mono text-[9px] font-medium px-1.5 py-0.5 rounded bg-theater-850 text-ink-muted border border-ink-primary/10">
                              +{extraTagCount}
                            </span>
                          )}
                        </div>
                      )}
                      {spoiler && revealed && (
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); toggleSpoiler(review.id); }}
                          className="font-mono text-[9px] uppercase tracking-wider text-cinema-gold mt-1 hover:underline"
                        >
                          Spoiler verbergen
                        </button>
                      )}
                    </div>
                  )
                ) : (
                  <p className="font-serif text-[11px] text-ink-muted italic">Nur Sternebewertung</p>
                )}
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between px-3 py-2 border-t border-ink-primary/10 mt-auto">
                <div className="flex items-center gap-1.5 min-w-0">
                  <div className={`w-5 h-5 rounded flex items-center justify-center font-mono text-[9px] font-bold shrink-0 ${
                    isChef
                      ? 'bg-cinema-gold text-theater-950'
                      : 'bg-cinema-red text-ink-primary'
                  }`}>
                    {isChef ? <Crown className="w-2.5 h-2.5" /> : (review.username?.substring(0, 1) ?? '?').toUpperCase()}
                  </div>
                  <span className={`text-[10px] font-semibold truncate ${isChef ? 'text-cinema-gold' : 'text-ink-secondary'}`}>
                    {review.username ?? 'Anonym'}
                  </span>
                  <span className="font-mono text-[9px] text-ink-faint shrink-0">
                    · {formatReviewDate(review.created_at)}
                  </span>
                </div>

                {likes > 0 && (
                  <div className="flex items-center gap-1 font-mono text-[10px] text-ink-muted font-semibold tabular-nums shrink-0">
                    <ThumbsUp className="w-3 h-3 text-cinema-green" />
                    <span>{likes}</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <p className="text-center font-mono text-[10px] uppercase tracking-wider text-ink-faint mt-4">
        Karten anklicken · alle Rezensionen öffnen
      </p>
    </div>
  );
};
