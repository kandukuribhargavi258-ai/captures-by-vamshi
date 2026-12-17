import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Clock, Film, Play, Sparkles } from 'lucide-react';
import { useStudio } from '../context/StudioContext';
import { studioApi } from '../services/api';
import { FILM_CATEGORIES, type VideoFilm } from '../types/studio';

export function FilmsPage() {
  const { openFilmModal } = useStudio();
  const [films, setFilms] = useState<VideoFilm[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    document.title = 'Cinematic Films | CAPTURES BY VAMSHI';
    let mounted = true;
    (async () => {
      try {
        setLoading(true);
        const res = await studioApi.getFilms();
        if (mounted) setFilms(res.items);
      } catch (err) {
        if (mounted) setError(err instanceof Error ? err.message : 'Unable to load films.');
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const filteredFilms = useMemo(() => {
    if (selectedCategory === 'All') return films;
    return films.filter((f) => f.category === selectedCategory);
  }, [films, selectedCategory]);

  const spotlight = useMemo(
    () => filteredFilms.find((f) => f.is_featured) || filteredFilms[0] || null,
    [filteredFilms]
  );

  return (
    <div className="pt-28 pb-24 min-h-screen bg-obsidian text-ivory-100">
      <div className="luxury-container">
        <div className="max-w-3xl space-y-4 mb-12">
          <span className="editorial-eyebrow">
            <Film className="w-3.5 h-3.5" /> Motion Cinema
          </span>
          <h1 className="editorial-heading">Cinematic Films &amp; Reels</h1>
          <p className="text-sm sm:text-base text-ivory-400 leading-relaxed">
            Narrative wedding films, atmospheric pre-wedding stories, event highlights, and editorial motion reels crafted with cinema optics and bespoke sound design.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5 mb-12 pb-6 border-b border-ivory-100/10">
          {['All', ...FILM_CATEGORIES].map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs uppercase tracking-widest transition-all ${
                  active
                    ? 'bg-gold-500 text-obsidian font-semibold'
                    : 'bg-charcoal-900 border border-ivory-100/15 text-ivory-300 hover:border-gold-400/50'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {loading && (
          <div className="h-96 rounded-2xl bg-charcoal-900 animate-pulse border border-ivory-100/10" />
        )}

        {error && (
          <div className="luxury-card p-8 text-center text-red-300 border-red-500/30">{error}</div>
        )}

        {!loading && !error && spotlight && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-14 rounded-3xl overflow-hidden border border-gold-500/25 bg-charcoal-900/90 grid grid-cols-1 lg:grid-cols-12"
          >
            <button
              type="button"
              onClick={() => openFilmModal(spotlight)}
              className="lg:col-span-7 relative aspect-video lg:aspect-auto min-h-[280px] group overflow-hidden text-left"
            >
              <img
                src={spotlight.thumbnail_url}
                alt={spotlight.title}
                className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-obsidian/45 group-hover:bg-obsidian/25 transition-colors flex items-center justify-center">
                <span className="h-16 w-16 rounded-full bg-gold-500 text-obsidian flex items-center justify-center shadow-[0_0_40px_rgba(197,160,89,0.5)] group-hover:scale-110 transition-transform">
                  <Play className="w-6 h-6 fill-current ml-0.5" />
                </span>
              </div>
              <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-obsidian/80 border border-gold-400/40 text-[10px] uppercase tracking-widest2 text-gold-300">
                <Sparkles className="w-3 h-3" /> Spotlight Film
              </span>
            </button>

            <div className="lg:col-span-5 p-8 sm:p-10 flex flex-col justify-center space-y-5">
              <div className="flex items-center gap-3 text-xs text-gold-300 uppercase tracking-widest">
                <span>{spotlight.category}</span>
                <span>•</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> {spotlight.duration}
                </span>
              </div>
              <h2 className="font-serif text-3xl sm:text-4xl text-ivory-100 leading-tight">
                {spotlight.title}
              </h2>
              <p className="text-sm text-ivory-300/85 leading-relaxed">{spotlight.description}</p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => openFilmModal(spotlight)}
                  className="btn-luxury-gold"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Watch Screening</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {!loading && !error && filteredFilms.length === 0 && (
          <div className="luxury-card p-16 text-center space-y-2">
            <p className="font-serif text-2xl text-ivory-200">No films published in this category yet.</p>
          </div>
        )}

        {!loading && !error && filteredFilms.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredFilms.map((film, idx) => (
              <motion.div
                key={film.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.06 }}
                className="group luxury-card overflow-hidden hover:border-gold-400/40"
              >
                <button
                  type="button"
                  onClick={() => openFilmModal(film)}
                  className="w-full text-left block"
                >
                  <div className="relative aspect-video overflow-hidden">
                    <img
                      src={film.thumbnail_url}
                      alt={film.title}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-obsidian/40 group-hover:bg-obsidian/20 transition-colors flex items-center justify-center">
                      <span className="h-12 w-12 rounded-full bg-gold-500/90 text-obsidian flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Play className="w-5 h-5 fill-current ml-0.5" />
                      </span>
                    </div>
                    {film.is_featured && (
                      <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-obsidian/80 border border-gold-400/40 text-[9px] uppercase tracking-widest text-gold-300">
                        Featured
                      </span>
                    )}
                    <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-obsidian/80 text-[10px] tracking-widest text-ivory-200">
                      {film.duration}
                    </span>
                  </div>
                  <div className="p-6 space-y-2">
                    <span className="text-[10px] uppercase tracking-widest2 text-gold-400">{film.category}</span>
                    <h3 className="font-serif text-2xl text-ivory-100 group-hover:text-gold-300 transition-colors">
                      {film.title}
                    </h3>
                    <p className="text-xs text-ivory-400 line-clamp-2 leading-relaxed">{film.description}</p>
                  </div>
                </button>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
