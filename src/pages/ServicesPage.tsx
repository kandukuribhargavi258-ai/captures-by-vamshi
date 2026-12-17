import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Clock, Package, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatINR, studioApi } from '../services/api';
import type { ServicePackage } from '../types/studio';

export function ServicesPage() {
  const [services, setServices] = useState<ServicePackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    document.title = 'Services & Investment | CAPTURES BY VAMSHI';
    let mounted = true;
    (async () => {
      try {
        setLoading(true);
        const res = await studioApi.getServices();
        if (mounted) setServices(res.items);
      } catch (err) {
        if (mounted) setError(err instanceof Error ? err.message : 'Unable to load services.');
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="pt-28 pb-24 min-h-screen bg-charcoal-950 text-ivory-100">
      <div className="luxury-container">
        <div className="max-w-3xl space-y-4 mb-14">
          <span className="editorial-eyebrow">
            <Sparkles className="w-3.5 h-3.5" /> Bespoke Commissions
          </span>
          <h1 className="editorial-heading">Photography &amp; Film Services</h1>
          <p className="text-sm sm:text-base text-ivory-400 leading-relaxed">
            Every collection is thoughtfully tailored around your celebration, timeline, and aesthetic vision. Live studio investment and deliverables are updated directly by Vamshi Teja.
          </p>
        </div>

        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-96 rounded-2xl bg-charcoal-900 border border-ivory-100/10 animate-pulse" />
            ))}
          </div>
        )}

        {error && (
          <div className="luxury-card p-8 text-center text-red-300 border-red-500/30">{error}</div>
        )}

        {!loading && !error && services.length === 0 && (
          <div className="luxury-card p-16 text-center space-y-2">
            <p className="font-serif text-2xl text-ivory-200">Services are currently being curated.</p>
            <p className="text-sm text-ivory-400">Please reach out directly via our Contact page for custom quotes.</p>
          </div>
        )}

        {!loading && !error && services.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {services.map((srv, idx) => (
              <motion.article
                key={srv.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="luxury-card overflow-hidden flex flex-col hover:border-gold-400/40"
              >
                <div className="relative aspect-[16/10] overflow-hidden">
                  <img
                    src={srv.cover_image}
                    alt={srv.title}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-charcoal-950 via-charcoal-950/20 to-transparent" />
                  <div className="absolute top-4 left-4 flex items-center gap-2">
                    {srv.is_featured && (
                      <span className="px-3 py-1 rounded-full bg-gold-500 text-obsidian text-[10px] font-semibold uppercase tracking-widest">
                        Signature Collection
                      </span>
                    )}
                  </div>
                  <div className="absolute bottom-4 left-6 right-6 flex items-end justify-between gap-4">
                    <div>
                      <p className="text-[10px] uppercase tracking-widest2 text-gold-300 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" /> {srv.duration}
                      </p>
                      <h2 className="font-serif text-3xl text-ivory-50 mt-1">{srv.title}</h2>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] uppercase tracking-widest text-ivory-300">Starting At</p>
                      <p className="font-serif text-2xl sm:text-3xl text-gold-300">
                        {formatINR(srv.starting_price, srv.currency)}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between space-y-6">
                  <div className="space-y-4">
                    <p className="text-sm text-ivory-200/90 leading-relaxed">{srv.description}</p>

                    <div className="rounded-xl bg-charcoal-950/70 border border-ivory-100/10 p-4 space-y-2">
                      <p className="text-[10px] uppercase tracking-widest2 text-gold-400 flex items-center gap-1.5">
                        <Package className="w-3.5 h-3.5" /> Package Details
                      </p>
                      <p className="text-xs sm:text-sm text-ivory-300 leading-relaxed">
                        {srv.package_details}
                      </p>
                    </div>

                    <div className="space-y-2">
                      <p className="text-[10px] uppercase tracking-widest2 text-champagne-300">Deliverables</p>
                      <div className="flex flex-wrap gap-2">
                        {srv.deliverables.split(',').map((item) => (
                          <span
                            key={item.trim()}
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-charcoal-800/70 border border-ivory-100/10 text-xs text-ivory-200"
                          >
                            <CheckCircle2 className="w-3 h-3 text-gold-400 shrink-0" />
                            {item.trim()}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-ivory-100/10 flex flex-wrap items-center justify-between gap-4">
                    <span className="text-xs text-ivory-400">
                      Custom multi-event combinations available on request
                    </span>
                    <Link
                      to={`/book?service=${encodeURIComponent(srv.id)}`}
                      className="btn-luxury-gold"
                    >
                      <span>Book Now</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
