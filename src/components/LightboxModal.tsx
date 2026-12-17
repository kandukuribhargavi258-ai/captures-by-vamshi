import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useStudio } from '../context/StudioContext';

export function LightboxModal() {
  const { lightboxImages, lightboxIndex, closeLightbox, setLightboxIndex } = useStudio();

  const isOpen = lightboxIndex !== null && lightboxImages[lightboxIndex] !== undefined;
  const active = isOpen ? lightboxImages[lightboxIndex!] : null;

  useEffect(() => {
    if (!isOpen) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % lightboxImages.length));
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + lightboxImages.length) % lightboxImages.length
        );
      }
    };

    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [isOpen, lightboxImages.length, closeLightbox, setLightboxIndex]);

  const goPrev = () => {
    if (lightboxIndex === null) return;
    setLightboxIndex((lightboxIndex - 1 + lightboxImages.length) % lightboxImages.length);
  };

  const goNext = () => {
    if (lightboxIndex === null) return;
    setLightboxIndex((lightboxIndex + 1) % lightboxImages.length);
  };

  return (
    <AnimatePresence>
      {isOpen && active && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[90] bg-obsidian/96 backdrop-blur-2xl flex flex-col justify-between p-4 sm:p-8"
          onClick={closeLightbox}
        >
          <div className="flex items-center justify-between text-xs text-ivory-300" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-3">
              <span className="px-3 py-1 rounded-full border border-gold-400/40 text-gold-300 uppercase tracking-widest text-[10px]">
                {active.category_name}
              </span>
              <span className="text-ivory-400">
                {lightboxIndex! + 1} / {lightboxImages.length}
              </span>
            </div>
            <button
              type="button"
              onClick={closeLightbox}
              aria-label="Close lightbox"
              className="h-10 w-10 rounded-full border border-ivory-100/20 flex items-center justify-center text-ivory-100 hover:border-gold-400 hover:text-gold-300 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div
            className="relative flex-1 flex items-center justify-center my-4 min-h-0"
            onClick={(e) => e.stopPropagation()}
          >
            {lightboxImages.length > 1 && (
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous photograph"
                className="absolute left-0 sm:left-4 z-10 h-11 w-11 rounded-full bg-charcoal-900/80 border border-ivory-100/15 flex items-center justify-center text-ivory-100 hover:border-gold-400 hover:text-gold-300 transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}

            <motion.img
              key={active.id}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.35 }}
              src={active.image_url}
              alt={active.title}
              className="max-h-[72vh] max-w-full object-contain rounded-lg shadow-[0_24px_80px_rgba(0,0,0,0.85)]"
            />

            {lightboxImages.length > 1 && (
              <button
                type="button"
                onClick={goNext}
                aria-label="Next photograph"
                className="absolute right-0 sm:right-4 z-10 h-11 w-11 rounded-full bg-charcoal-900/80 border border-ivory-100/15 flex items-center justify-center text-ivory-100 hover:border-gold-400 hover:text-gold-300 transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
          </div>

          <div
            className="max-w-3xl mx-auto text-center space-y-1.5"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-serif text-2xl sm:text-3xl text-ivory-100">{active.title}</h3>
            {active.caption && <p className="text-xs uppercase tracking-widest text-gold-300">{active.caption}</p>}
            {active.description && <p className="text-sm text-ivory-300/80">{active.description}</p>}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
