import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Film, X } from 'lucide-react';
import { useStudio } from '../context/StudioContext';

function getEmbedUrl(url: string): { type: 'iframe' | 'video'; src: string } {
  try {
    const parsed = new URL(url, window.location.origin);
    const host = parsed.hostname.toLowerCase();

    if (host.includes('youtube.com')) {
      const v = parsed.searchParams.get('v');
      if (v) return { type: 'iframe', src: `https://www.youtube.com/embed/${v}?autoplay=1&rel=0` };
      if (parsed.pathname.startsWith('/shorts/')) {
        const id = parsed.pathname.split('/')[2];
        return { type: 'iframe', src: `https://www.youtube.com/embed/${id}?autoplay=1&rel=0` };
      }
      if (parsed.pathname.startsWith('/embed/')) {
        return { type: 'iframe', src: `${url}${url.includes('?') ? '&' : '?'}autoplay=1` };
      }
    }

    if (host.includes('youtu.be')) {
      const id = parsed.pathname.replace('/', '');
      if (id) return { type: 'iframe', src: `https://www.youtube.com/embed/${id}?autoplay=1&rel=0` };
    }

    if (host.includes('vimeo.com')) {
      const id = parsed.pathname.split('/').filter(Boolean).pop();
      if (id && !host.includes('player.vimeo.com')) {
        return { type: 'iframe', src: `https://player.vimeo.com/video/${id}?autoplay=1` };
      }
      return { type: 'iframe', src: url };
    }
  } catch {
    // fallback to native video element
  }
  return { type: 'video', src: url };
}

export function VideoModal() {
  const { activeFilm, closeFilmModal } = useStudio();

  useEffect(() => {
    if (!activeFilm) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeFilmModal();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [activeFilm, closeFilmModal]);

  const media = activeFilm ? getEmbedUrl(activeFilm.video_url) : null;

  return (
    <AnimatePresence>
      {activeFilm && media && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[95] bg-obsidian/96 backdrop-blur-2xl flex items-center justify-center p-4 sm:p-8"
          onClick={closeFilmModal}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.35 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-5xl bg-charcoal-900/95 border border-ivory-100/15 rounded-2xl overflow-hidden shadow-[0_30px_100px_rgba(0,0,0,0.9)]"
          >
            <div className="flex items-center justify-between px-5 sm:px-7 py-4 border-b border-ivory-100/10">
              <div className="flex items-center gap-3">
                <Film className="w-4 h-4 text-gold-400" />
                <span className="text-[11px] uppercase tracking-widest text-gold-300">
                  {activeFilm.category}
                </span>
                <span className="text-xs text-ivory-400">• {activeFilm.duration}</span>
              </div>
              <button
                type="button"
                onClick={closeFilmModal}
                aria-label="Close film modal"
                className="h-9 w-9 rounded-full border border-ivory-100/20 flex items-center justify-center text-ivory-100 hover:border-gold-400 hover:text-gold-300 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="relative aspect-video bg-black">
              {media.type === 'iframe' ? (
                <iframe
                  src={media.src}
                  title={activeFilm.title}
                  className="w-full h-full"
                  allow="autoplay; fullscreen; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <video
                  src={media.src}
                  poster={activeFilm.thumbnail_url}
                  controls
                  autoPlay
                  playsInline
                  className="w-full h-full object-contain"
                />
              )}
            </div>

            <div className="p-5 sm:p-7 space-y-2">
              <h3 className="font-serif text-2xl sm:text-3xl text-ivory-100">{activeFilm.title}</h3>
              {activeFilm.description && (
                <p className="text-sm text-ivory-300/85 leading-relaxed">{activeFilm.description}</p>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
