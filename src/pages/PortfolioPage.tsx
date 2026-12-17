import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Expand, Sparkles } from 'lucide-react';
import { useStudio } from '../context/StudioContext';
import { studioApi } from '../services/api';
import type { PortfolioCategory, PortfolioImage } from '../types/studio';

export function PortfolioPage() {
  const { openLightbox } = useStudio();
  const [images, setImages] = useState<PortfolioImage[]>([]);
  const [categories, setCategories] = useState<PortfolioCategory[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    document.title = 'Photography Portfolio | CAPTURES BY VAMSHI';
    let mounted = true;
    (async () => {
      try {
        setLoading(true);
        const res = await studioApi.getPortfolio();
        if (mounted) {
          setImages(res.items);
          setCategories(res.categories);
        }
      } catch (err) {
        if (mounted) setError(err instanceof Error ? err.message : 'Failed to load portfolio.');
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const filteredImages = useMemo(() => {
    if (selectedCategory === 'All') return images;
    return images.filter((img) => img.category_name === selectedCategory);
  }, [images, selectedCategory]);

  const filterNames = useMemo(
    () => ['All', ...categories.map((c) => c.name)],
    [categories]
  );

  return (
    <div className="pt-28 pb-24 min-h-screen bg-charcoal-950 text-ivory-100">
      <div className="luxury-container">
        <div className="max-w-3xl space-y-4 mb-12">
          <span className="editorial-eyebrow">
            <Sparkles className="w-3.5 h-3.5" /> Visual Archive
          </span>
          <h1 className="editorial-heading">Photography Portfolio</h1>
          <p className="text-sm sm:text-base text-ivory-400 leading-relaxed">
            Explore curated frames across weddings, editorials, candid moments, portraits, fashion, and atmospheric landscapes — dynamically curated by Vamshi Teja.
          </p>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap gap-2.5 mb-12 pb-6 border-b border-ivory-100/10">
          {filterNames.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs uppercase tracking-widest transition-all duration-300 ${
                  active
                    ? 'bg-gold-500 text-obsidian font-semibold shadow-[0_0_24px_rgba(197,160,89,0.3)]'
                    : 'bg-charcoal-900 border border-ivory-100/15 text-ivory-300 hover:border-gold-400/50 hover:text-ivory-100'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-80 rounded-2xl bg-charcoal-900/80 border border-ivory-100/10 animate-pulse"
              />
            ))}
          </div>
        )}

        {error && (
          <div className="luxury-card p-8 text-center text-red-300 border-red-500/30">
            {error}
          </div>
        )}

        {!loading && !error && filteredImages.length === 0 && (
          <div className="luxury-card p-16 text-center space-y-2">
            <p className="font-serif text-2xl text-ivory-200">No photographs published in this category yet.</p>
            <p className="text-sm text-ivory-400">Please select another collection above.</p>
          </div>
        )}

        {!loading && !error && filteredImages.length > 0 && (
          <motion.div layout className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
            <AnimatePresence mode="popLayout">
              {filteredImages.map((img, idx) => (
                <motion.div
                  layout
                  key={img.id}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.45 }}
                  className="break-inside-avoid group relative overflow-hidden rounded-2xl border border-ivory-100/10 bg-charcoal-900"
                >
                  <button
                    type="button"
                    onClick={() => openLightbox(filteredImages, idx)}
                    className="w-full text-left block relative"
                  >
                    <img
                      src={img.image_url}
                      alt={img.title}
                      loading="lazy"
                      className="w-full h-auto object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-obsidian/95 via-obsidian/20 to-transparent opacity-70 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-300" />
                    {img.is_featured && (
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-obsidian/80 border border-gold-400/45 text-[9px] uppercase tracking-widest2 text-gold-300">
                        Featured
                      </span>
                    )}
                    <span className="absolute top-3 right-3 h-9 w-9 rounded-full bg-obsidian/70 border border-ivory-100/20 flex items-center justify-center text-ivory-100 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Expand className="w-4 h-4" />
                    </span>
                    <div className="absolute inset-x-0 bottom-0 p-5 sm:translate-y-2 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100 transition-all duration-300">
                      <span className="text-[10px] uppercase tracking-widest2 text-gold-300">
                        {img.category_name}
                      </span>
                      <h3 className="font-serif text-xl sm:text-2xl text-ivory-100 mt-1">{img.title}</h3>
                      {img.caption && <p className="text-xs text-ivory-300/85 mt-1">{img.caption}</p>}
                    </div>
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </div>
  );
}
