import React, { useState, useEffect, useMemo } from 'react';
import { Search, X, Star, Plus, Film, Loader2, Music, SlidersHorizontal, Clock, ArrowUpDown, RotateCcw, Check, Info, ChevronDown, ChevronUp } from 'lucide-react';
import { SearchMovieResult } from '../types/game.js';
import { soundFx } from '../services/soundEffects.js';
import { MoviePoster } from './MoviePoster.js';
import { searchMoviesUniversal } from '../services/movieSearch.js';
import { MovieDetailModal } from './MovieDetailModal.js';

interface MovieSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectMovie: (movie: SearchMovieResult) => void;
  alreadyAddedIds: string[];
}

const GENRES = [
  'Alle',
  'Action',
  'Sci-Fi',
  'Komödie',
  'Drama',
  'Horror',
  'Animation',
  'Abenteuer',
  'Thriller',
  'Fantasy',
  'Musik',
  'Krimi',
  'Romantik',
  'Dokumentation'
];

type RuntimeFilter = 'all' | 'short' | 'medium' | 'long';
type SortOption = 'popularity' | 'rating' | 'year' | 'runtime';

export const MovieSearchModal: React.FC<MovieSearchModalProps> = ({
  isOpen,
  onClose,
  onSelectMovie,
  alreadyAddedIds
}) => {
  const [query, setQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('Alle');
  const [soundtrackOnly, setSoundtrackOnly] = useState(false);
  const [minRating, setMinRating] = useState<number>(0);
  const [runtimeFilter, setRuntimeFilter] = useState<RuntimeFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('popularity');
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  const [results, setResults] = useState<SearchMovieResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expandedPlotIds, setExpandedPlotIds] = useState<Set<string>>(new Set());
  const [previewMovie, setPreviewMovie] = useState<any>(null);

  const togglePlot = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    soundFx.playPop();
    setExpandedPlotIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (selectedGenre !== 'Alle') count++;
    if (soundtrackOnly) count++;
    if (minRating > 0) count++;
    if (runtimeFilter !== 'all') count++;
    if (sortBy !== 'popularity') count++;
    return count;
  }, [selectedGenre, soundtrackOnly, minRating, runtimeFilter, sortBy]);

  const handleResetFilters = () => {
    soundFx.playPop();
    setSelectedGenre('Alle');
    setSoundtrackOnly(false);
    setMinRating(0);
    setRuntimeFilter('all');
    setSortBy('popularity');
  };

  useEffect(() => {
    if (!isOpen) return;

    let cancelled = false;
    const fetchMovies = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await searchMoviesUniversal({
          query: query.trim(),
          genre: selectedGenre,
          soundtrack: soundtrackOnly,
          minRating,
          runtimeCategory: runtimeFilter,
          sortBy
        });
        if (!cancelled) {
          setResults(data || []);
        }
      } catch {
        if (!cancelled) {
          setError('Konnte Filme nicht laden');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    const timer = setTimeout(() => {
      fetchMovies();
    }, query ? 250 : 0);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, selectedGenre, soundtrackOnly, minRating, runtimeFilter, sortBy, isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 animate-fadeIn">
      <div
        className="fixed -inset-10 bg-black/80 cursor-pointer"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-3xl max-h-[90vh] glass-panel rounded-xl flex flex-col border-ink-primary/15 overflow-hidden">
        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-ink-primary/10 bg-theater-900 shrink-0">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-cinema-red/15 border border-cinema-red/40 flex items-center justify-center text-cinema-red">
                <Film className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-display font-bold text-base sm:text-lg text-ink-primary">Film suchen &amp; vorschlagen</h3>
                <p className="text-[11px] text-ink-muted">Finde Filme mit vollständiger Beschreibung &amp; Details</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 text-ink-muted hover:text-ink-primary rounded-lg bg-theater-950 hover:bg-theater-850 border border-ink-primary/10 transition-colors"
              aria-label="Schließen"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Search Input Bar */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" />
            <input
              type="text"
              autoFocus
              placeholder="Film oder Serie suchen..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full bg-theater-950 border border-ink-primary/15 rounded-lg pl-10 pr-10 py-2.5 text-sm text-ink-primary placeholder:text-ink-faint focus:outline-none focus:border-cinema-red transition-colors"
            />
            {query ? (
              <button
                onClick={() => setQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-ink-muted hover:text-ink-primary"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            ) : loading ? (
              <Loader2 className="w-4 h-4 text-cinema-red animate-spin absolute right-3.5 top-1/2 -translate-y-1/2" />
            ) : null}
          </div>

          {/* Quick Filter Row */}
          <div className="flex items-center gap-2 mt-3 overflow-x-auto no-scrollbar py-1">
            <button
              onClick={() => {
                soundFx.playPop();
                setShowAdvancedFilters(prev => !prev);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-mono text-[10px] uppercase tracking-wider font-bold shrink-0 transition-colors border ${
                showAdvancedFilters || activeFiltersCount > 0
                  ? 'bg-cinema-red/15 border-cinema-red/50 text-cinema-red'
                  : 'bg-theater-950 border-ink-primary/10 text-ink-secondary hover:text-ink-primary hover:bg-theater-850'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filter {activeFiltersCount > 0 && `(${activeFiltersCount})`}</span>
            </button>

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {GENRES.slice(0, 8).map((genre) => {
                const isSelected = selectedGenre === genre;
                return (
                  <button
                    key={genre}
                    onClick={() => {
                      soundFx.playPop();
                      setSelectedGenre(genre);
                    }}
                    className={`px-2.5 py-1 rounded-md font-mono text-[10px] uppercase tracking-wider font-medium whitespace-nowrap transition-colors border ${
                      isSelected
                        ? 'bg-cinema-red text-ink-primary border-cinema-red'
                        : 'bg-theater-950 text-ink-muted border-ink-primary/10 hover:text-ink-primary hover:bg-theater-850'
                    }`}
                  >
                    {genre}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Collapsible Advanced Filters Drawer */}
          {showAdvancedFilters && (
            <div className="mt-3 p-3.5 rounded-lg bg-theater-950 border border-ink-primary/10 space-y-3 animate-fadeIn">
              <div>
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-ink-muted block mb-1.5">
                  Kategorie / Genre
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {GENRES.map((genre) => {
                    const isSelected = selectedGenre === genre;
                    return (
                      <button
                        key={genre}
                        onClick={() => {
                          soundFx.playPop();
                          setSelectedGenre(genre);
                        }}
                        className={`px-2.5 py-1 rounded-md font-mono text-[10px] uppercase tracking-wider font-medium transition-colors border ${
                          isSelected
                            ? 'bg-cinema-red text-ink-primary border-cinema-red'
                            : 'bg-theater-900 text-ink-muted border-ink-primary/10 hover:text-ink-primary hover:bg-theater-850'
                        }`}
                      >
                        {genre}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-ink-primary/10">
                <div>
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-ink-muted flex items-center gap-1 mb-1.5">
                    <Music className="w-3 h-3 text-cinema-gold" /> Filmmusik
                  </span>
                  <div className="grid grid-cols-2 gap-1">
                    <button
                      onClick={() => { soundFx.playPop(); setSoundtrackOnly(false); }}
                      className={`py-1 px-1 rounded-md font-mono text-[10px] font-bold border transition-colors text-center ${
                        !soundtrackOnly
                          ? 'bg-theater-800 text-ink-primary border-ink-primary/25'
                          : 'bg-theater-900 text-ink-muted border-ink-primary/10 hover:text-ink-primary'
                      }`}
                    >
                      Alle
                    </button>
                    <button
                      onClick={() => { soundFx.playPop(); setSoundtrackOnly(true); }}
                      className={`py-1 px-1 rounded-md font-mono text-[10px] font-bold border transition-colors text-center flex items-center justify-center gap-1 ${
                        soundtrackOnly
                          ? 'bg-cinema-gold text-theater-950 border-cinema-gold'
                          : 'bg-theater-900 text-ink-muted border-ink-primary/10 hover:text-ink-primary'
                      }`}
                    >
                      <Music className="w-3 h-3" />
                      <span>Score</span>
                    </button>
                  </div>
                </div>

                <div>
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-ink-muted flex items-center gap-1 mb-1.5">
                    <Star className="w-3 h-3 text-cinema-gold" /> Bewertung
                  </span>
                  <div className="grid grid-cols-4 gap-1">
                    {[
                      { val: 0, label: 'Alle' },
                      { val: 7.0, label: '7.0+' },
                      { val: 8.0, label: '8.0+' },
                      { val: 8.5, label: '8.5+' }
                    ].map((item) => (
                      <button
                        key={item.val}
                        onClick={() => { soundFx.playPop(); setMinRating(item.val); }}
                        className={`py-1 px-1 rounded-md font-mono text-[10px] font-bold border transition-colors text-center ${
                          minRating === item.val
                            ? 'bg-cinema-gold text-theater-950 border-cinema-gold'
                            : 'bg-theater-900 text-ink-muted border-ink-primary/10 hover:text-ink-primary'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-ink-muted flex items-center gap-1 mb-1.5">
                    <Clock className="w-3 h-3 text-cinema-red" /> Länge
                  </span>
                  <div className="grid grid-cols-4 gap-1">
                    {[
                      { val: 'all', label: 'Alle' },
                      { val: 'short', label: '<100' },
                      { val: 'medium', label: '100-140' },
                      { val: 'long', label: '>140' }
                    ].map((item) => (
                      <button
                        key={item.val}
                        onClick={() => { soundFx.playPop(); setRuntimeFilter(item.val as RuntimeFilter); }}
                        className={`py-1 px-1 rounded-md font-mono text-[10px] font-bold border transition-colors text-center ${
                          runtimeFilter === item.val
                            ? 'bg-cinema-red text-ink-primary border-cinema-red'
                            : 'bg-theater-900 text-ink-muted border-ink-primary/10 hover:text-ink-primary'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-ink-muted flex items-center gap-1 mb-1.5">
                    <ArrowUpDown className="w-3 h-3 text-ink-secondary" /> Sortierung
                  </span>
                  <select
                    value={sortBy}
                    onChange={(e) => { soundFx.playPop(); setSortBy(e.target.value as SortOption); }}
                    className="w-full bg-theater-900 text-xs font-semibold text-ink-primary border border-ink-primary/15 rounded-md p-1.5 focus:outline-none focus:border-cinema-red"
                  >
                    <option value="popularity">Beliebteste</option>
                    <option value="rating">Beste Bewertung</option>
                    <option value="year">Neueste zuerst</option>
                    <option value="runtime">Kürzeste zuerst</option>
                  </select>
                </div>
              </div>

              {activeFiltersCount > 0 && (
                <div className="flex items-center justify-between pt-2 border-t border-ink-primary/10 font-mono text-[10px] uppercase tracking-wider">
                  <span className="text-ink-muted">{activeFiltersCount} Filter aktiv</span>
                  <button
                    onClick={handleResetFilters}
                    className="flex items-center gap-1 text-cinema-red hover:underline font-bold"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Zurücksetzen</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-5 space-y-3">
          {error && (
            <div className="p-4 rounded-lg bg-cinema-red/10 border border-cinema-red/35 text-ink-primary text-xs text-center">
              {error}
            </div>
          )}

          {!loading && results.length === 0 && (
            <div className="py-12 text-center text-ink-muted">
              <Film className="w-9 h-9 mx-auto text-ink-faint mb-2" />
              <p className="text-sm font-medium">Keine passenden Filme für diese Kriterien gefunden</p>
              <p className="text-xs text-ink-faint mt-1">Versuche andere Filter oder einen kürzeren Suchbegriff</p>
              {activeFiltersCount > 0 && (
                <button
                  onClick={handleResetFilters}
                  className="mt-3 px-3 py-1.5 bg-theater-850 hover:bg-theater-800 text-xs text-ink-primary rounded-lg border border-ink-primary/15 inline-flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Filter zurücksetzen</span>
                </button>
              )}
            </div>
          )}

          {results.map((movie) => {
            const isAdded = alreadyAddedIds.includes(movie.id);
            const isExpanded = expandedPlotIds.has(movie.id);
            const plotText = movie.plot || 'Keine Inhaltsangabe verfügbar.';
            const isLongPlot = plotText.length > 110;

            return (
              <div
                key={movie.id}
                className={`flex gap-3.5 p-3 rounded-xl border transition-colors ${
                  isAdded
                    ? 'bg-theater-950 border-ink-primary/5 opacity-60'
                    : 'bg-theater-950 border-ink-primary/10 hover:border-cinema-gold/40'
                }`}
              >
                <div
                  className="relative cursor-pointer shrink-0 w-16 sm:w-20 h-24 sm:h-28 rounded-lg overflow-hidden bg-theater-900 cinema-poster-frame"
                  onClick={() => setPreviewMovie(movie)}
                  title="Klicken für Filmdetails"
                >
                  <MoviePoster
                    src={movie.poster}
                    title={movie.title}
                    year={movie.year}
                    imgClassName="w-full h-full object-cover hover:opacity-90 transition-opacity"
                  />
                  <div className="absolute bottom-1 right-1 p-1 rounded bg-theater-950/90 text-ink-secondary sm:hidden">
                    <Info className="w-3 h-3" />
                  </div>
                </div>

                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h4
                        onClick={() => setPreviewMovie(movie)}
                        className="font-display font-bold text-sm sm:text-base text-ink-primary hover:text-cinema-red cursor-pointer truncate transition-colors"
                        title="Klicken für Filmdetails"
                      >
                        {movie.title}
                      </h4>
                      <span className="font-mono text-[11px] font-semibold text-ink-muted bg-theater-900 px-2 py-0.5 rounded-md shrink-0 border border-ink-primary/10 tabular-nums">
                        {movie.year}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                      <div className="flex items-center gap-1 text-cinema-gold font-mono text-[11px] font-bold bg-theater-900 px-2 py-0.5 rounded-md border border-cinema-gold/30 tabular-nums">
                        <Star className="w-3 h-3 fill-cinema-gold" />
                        <span>{movie.rating}</span>
                      </div>

                      {movie.runtime && (
                        <div className="flex items-center gap-1 text-ink-secondary font-mono text-[10px] bg-theater-900 px-2 py-0.5 rounded-md border border-ink-primary/10">
                          <Clock className="w-3 h-3 text-ink-muted" />
                          <span>{movie.runtime}</span>
                        </div>
                      )}

                      {movie.genre.slice(0, 2).map((g) => (
                        <span
                          key={g}
                          className="font-mono text-[9px] uppercase tracking-wider bg-theater-850 text-ink-secondary px-1.5 py-0.5 rounded-md border border-ink-primary/10"
                        >
                          {g}
                        </span>
                      ))}

                      {movie.soundtrackHighlight && (
                        <span className="inline-flex items-center gap-1 font-mono text-[9px] uppercase tracking-wider font-semibold bg-cinema-gold/10 text-cinema-gold px-2 py-0.5 rounded-md border border-cinema-gold/30">
                          <Music className="w-2.5 h-2.5 text-cinema-gold" />
                          <span>{movie.soundtrackHighlight}</span>
                        </span>
                      )}
                    </div>

                    <div className="mt-2 font-serif text-xs text-ink-secondary leading-relaxed bg-theater-900 p-2.5 rounded-lg border border-ink-primary/10">
                      <p className={isExpanded ? '' : 'line-clamp-2'}>
                        {plotText}
                      </p>
                      {isLongPlot && (
                        <button
                          type="button"
                          onClick={(e) => togglePlot(movie.id, e)}
                          className="mt-1 font-sans text-[11px] font-bold text-cinema-gold hover:underline flex items-center gap-0.5 transition-colors"
                        >
                          {isExpanded ? (
                            <>
                              <span>Weniger anzeigen</span>
                              <ChevronUp className="w-3 h-3" />
                            </>
                          ) : (
                            <>
                              <span>Vollständige Beschreibung lesen</span>
                              <ChevronDown className="w-3 h-3" />
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="pt-2 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setPreviewMovie(movie)}
                      className="text-xs text-ink-muted hover:text-ink-primary flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-theater-850 transition-colors"
                    >
                      <Info className="w-3.5 h-3.5 text-cinema-gold" />
                      <span>Details &amp; Besetzung</span>
                    </button>

                    <button
                      disabled={isAdded}
                      onClick={() => {
                        soundFx.playPop();
                        onSelectMovie(movie);
                      }}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 border transition-colors ${
                        isAdded
                          ? 'bg-theater-850 text-ink-muted border-ink-primary/10 cursor-not-allowed'
                          : 'bg-cinema-red hover:bg-cinema-red-hover text-ink-primary border-cinema-red'
                      }`}
                    >
                      {isAdded ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Bereits im Pool</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" />
                          <span>Vorschlagen</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {previewMovie && (
        <MovieDetailModal
          movie={previewMovie}
          onClose={() => setPreviewMovie(null)}
        />
      )}
    </div>
  );
};
