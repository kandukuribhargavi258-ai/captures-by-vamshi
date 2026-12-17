import { useEffect, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowRight,
  Award,
  Camera,
  Film,
  Heart,
  Instagram,
  Play,
  Sparkles,
  Star,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { SectionReveal } from '../components/SectionReveal';
import { useStudio } from '../context/StudioContext';
import { formatINR } from '../services/api';

export function HomePage() {
  const {
    settings,
    featuredPortfolio,
    portfolioPreview,
    featuredFilms,
    services,
    testimonials,
    openLightbox,
    openFilmModal,
  } = useStudio();

  const { scrollY } = useScroll();
  const heroParallax = useTransform(scrollY, [0, 800], [0, 140]);
  const [heroLoaded, setHeroLoaded] = useState(false);

  useEffect(() => {
    document.title = `${settings?.brand_name || 'CAPTURES BY VAMSHI'} | ${settings?.tagline || 'Every Frame Has a Story.'}`;
  }, [settings]);

  const galleryShowcase = featuredPortfolio.length >= 6 ? featuredPortfolio.slice(0, 6) : portfolioPreview.slice(0, 6);
  const weddingShowcase = portfolioPreview
    .filter((img) => img.category_name.toLowerCase().includes('wedding'))
    .slice(0, 4);
  const instagramShowcase = portfolioPreview.slice(0, 8);
  const featuredServices = services.filter((s) => s.is_featured).slice(0, 4);
  const servicePreview = featuredServices.length > 0 ? featuredServices : services.slice(0, 4);

  return (
    <div className="bg-charcoal-950 text-ivory-100 overflow-hidden">
      {/* 1. HERO SECTION */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <motion.div style={{ y: heroParallax }} className="absolute inset-0 scale-105">
          {settings?.hero_video_url ? (
            <video
              src={settings.hero_video_url}
              autoPlay
              loop
              muted
              playsInline
              className="w-full h-full object-cover"
            />
          ) : (
            <img
              src={
                settings?.hero_image_url ||
                'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=2000&q=85'
              }
              alt="CAPTURES BY VAMSHI Hero"
              onLoad={() => setHeroLoaded(true)}
              className={`w-full h-full object-cover transition-transform duration-[4000ms] ease-out ${
                heroLoaded ? 'scale-100' : 'scale-110'
              }`}
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-obsidian/80 via-obsidian/45 to-charcoal-950" />
          <div className="absolute inset-0 bg-gradient-to-r from-obsidian/80 via-transparent to-obsidian/70" />
        </motion.div>

        <div className="relative z-10 luxury-container pt-28 pb-20 text-center max-w-5xl">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="inline-flex items-center gap-3 px-4 py-1.5 rounded-full border border-gold-400/35 bg-obsidian/55 backdrop-blur-md mb-8"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-gold-400" />
            <span className="text-[10px] sm:text-xs uppercase tracking-widest2 text-champagne-200">
              {settings?.brand_name || 'CAPTURES BY VAMSHI'} • {settings?.photographer_name || 'Vamshi Teja'}
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.95, delay: 0.12 }}
            className="font-serif text-5xl sm:text-7xl lg:text-[5.5rem] font-normal tracking-tight text-ivory-50 leading-[1.03]"
          >
            {settings?.hero_headline || 'Every Frame Has a Story.'}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.95, delay: 0.25 }}
            className="mt-6 font-serif italic text-xl sm:text-3xl text-champagne-200/95 font-normal max-w-2xl mx-auto"
          >
            {settings?.hero_subtitle || 'Preserving emotions. Capturing timeless memories.'}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.95, delay: 0.38 }}
            className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link to="/portfolio" className="btn-luxury-outline w-full sm:w-auto">
              <span>Explore Our Work</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link to="/book" className="btn-luxury-gold w-full sm:w-auto">
              <span>Book Your Experience</span>
            </Link>
          </motion.div>
        </div>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-ivory-300/60">
          <span className="text-[10px] uppercase tracking-widest2">Scroll</span>
          <div className="h-10 w-[1px] bg-gradient-to-b from-gold-400/70 to-transparent" />
        </div>
      </section>

      {/* 2. FEATURED PHOTOGRAPHY (Asymmetric Editorial Grid) */}
      <section className="py-24 sm:py-32 film-grain">
        <div className="luxury-container">
          <SectionReveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <div className="space-y-3 max-w-2xl">
              <span className="editorial-eyebrow">
                <Sparkles className="w-3.5 h-3.5" /> Curated Archive
              </span>
              <h2 className="editorial-heading">Featured Photography</h2>
            </div>
            <Link
              to="/portfolio"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-editorial text-gold-300 hover:text-gold-400 transition-colors"
            >
              <span>View Complete Portfolio</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </SectionReveal>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            {galleryShowcase.map((item, idx) => {
              const spanClass =
                idx === 0
                  ? 'md:col-span-7 aspect-[16/11]'
                  : idx === 1
                    ? 'md:col-span-5 aspect-[4/5]'
                    : idx === 2
                      ? 'md:col-span-4 aspect-[4/5]'
                      : idx === 3
                        ? 'md:col-span-4 aspect-[4/5]'
                        : idx === 4
                          ? 'md:col-span-4 aspect-[4/5]'
                          : 'md:col-span-12 aspect-[21/9]';

              return (
                <SectionReveal
                  key={item.id}
                  delay={idx * 0.06}
                  className={`${spanClass} group relative overflow-hidden rounded-2xl bg-charcoal-900 border border-ivory-100/10 cursor-pointer`}
                >
                  <button
                    type="button"
                    onClick={() => openLightbox(galleryShowcase, idx)}
                    className="w-full h-full text-left relative block"
                  >
                    <img
                      src={item.image_url}
                      alt={item.title}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-1000 ease-out group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-obsidian/90 via-obsidian/20 to-transparent opacity-80 group-hover:opacity-95 transition-opacity" />
                    <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 flex items-end justify-between gap-4">
                      <div>
                        <span className="text-[10px] uppercase tracking-widest2 text-gold-300">
                          {item.category_name}
                        </span>
                        <h3 className="font-serif text-2xl sm:text-3xl text-ivory-100 mt-1">
                          {item.title}
                        </h3>
                        {item.caption && (
                          <p className="text-xs text-ivory-300/80 mt-1 line-clamp-1">{item.caption}</p>
                        )}
                      </div>
                      <span className="shrink-0 h-10 w-10 rounded-full border border-ivory-100/25 flex items-center justify-center text-ivory-100 group-hover:border-gold-400 group-hover:bg-gold-500 group-hover:text-obsidian transition-all">
                        <ArrowRight className="w-4 h-4" />
                      </span>
                    </div>
                  </button>
                </SectionReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. OUR STORY */}
      <section className="py-24 sm:py-32 bg-charcoal-900/50 border-y border-ivory-100/10">
        <div className="luxury-container grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <SectionReveal className="lg:col-span-5">
            <div className="relative">
              <div className="aspect-[4/5] rounded-2xl overflow-hidden border border-gold-500/25 bg-charcoal-850">
                <img
                  src={
                    settings?.about_profile_image ||
                    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=1000&q=85'
                  }
                  alt={settings?.photographer_name || 'Vamshi Teja'}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="absolute -bottom-6 -right-4 sm:-right-6 rounded-2xl bg-obsidian/95 border border-gold-500/35 px-6 py-4 backdrop-blur-xl shadow-2xl">
                <p className="text-[10px] uppercase tracking-widest2 text-gold-400">Principal Artist</p>
                <p className="font-serif text-2xl text-ivory-100 mt-0.5">
                  {settings?.photographer_name || 'Vamshi Teja'}
                </p>
              </div>
            </div>
          </SectionReveal>

          <SectionReveal delay={0.12} className="lg:col-span-7 space-y-6">
            <span className="editorial-eyebrow">Our Story &amp; Philosophy</span>
            <h2 className="editorial-heading">
              Light, Emotion &amp; Honest Storytelling
            </h2>
            <p className="text-base sm:text-lg text-ivory-200/90 leading-relaxed font-light">
              {settings?.about_intro}
            </p>
            <p className="text-sm sm:text-base text-ivory-400 leading-relaxed">
              {settings?.about_philosophy}
            </p>
            <div className="grid grid-cols-3 gap-6 pt-4 border-t border-ivory-100/10">
              <div>
                <p className="font-serif text-3xl sm:text-4xl text-gold-300">180+</p>
                <p className="text-xs text-ivory-400 mt-1">Celebrations Captured</p>
              </div>
              <div>
                <p className="font-serif text-3xl sm:text-4xl text-gold-300">8+</p>
                <p className="text-xs text-ivory-400 mt-1">Years of Mastery</p>
              </div>
              <div>
                <p className="font-serif text-3xl sm:text-4xl text-gold-300">60+</p>
                <p className="text-xs text-ivory-400 mt-1">Cinematic Films</p>
              </div>
            </div>
            <div className="pt-2">
              <Link to="/about" className="btn-luxury-outline">
                <span>Read Vamshi’s Story</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </SectionReveal>
        </div>
      </section>

      {/* 4. PHOTOGRAPHY SERVICES */}
      <section className="py-24 sm:py-32">
        <div className="luxury-container">
          <SectionReveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <div className="space-y-3 max-w-2xl">
              <span className="editorial-eyebrow">Bespoke Commissions</span>
              <h2 className="editorial-heading">Photography &amp; Film Services</h2>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-editorial text-gold-300 hover:text-gold-400"
            >
              <span>Explore All Services</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </SectionReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {servicePreview.map((service, idx) => (
              <SectionReveal
                key={service.id}
                delay={idx * 0.08}
                className="luxury-card overflow-hidden flex flex-col group hover:border-gold-400/40"
              >
                <div className="aspect-[4/3] overflow-hidden relative">
                  <img
                    src={service.cover_image}
                    alt={service.title}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-charcoal-950/90 via-transparent to-transparent" />
                  <span className="absolute bottom-3 left-4 text-[10px] uppercase tracking-widest text-gold-300">
                    {service.duration}
                  </span>
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
                  <div className="space-y-2.5">
                    <h3 className="font-serif text-2xl text-ivory-100">{service.title}</h3>
                    <p className="text-xs text-ivory-400 leading-relaxed line-clamp-3">
                      {service.description}
                    </p>
                  </div>
                  <div className="pt-4 border-t border-ivory-100/10 flex items-center justify-between gap-2">
                    <div>
                      <p className="text-[10px] uppercase tracking-widest text-ivory-400">Starting From</p>
                      <p className="font-serif text-xl text-champagne-200">
                        {formatINR(service.starting_price, service.currency)}
                      </p>
                    </div>
                    <Link
                      to={`/book?service=${encodeURIComponent(service.id)}`}
                      className="px-4 py-2 rounded-full border border-gold-400/40 text-[10px] uppercase tracking-widest text-gold-300 hover:bg-gold-500 hover:text-obsidian transition-colors"
                    >
                      Book
                    </Link>
                  </div>
                </div>
              </SectionReveal>
            ))}
          </div>
        </div>
      </section>

      {/* 5. CINEMATIC FILMS */}
      <section className="py-24 sm:py-32 bg-obsidian border-y border-ivory-100/10">
        <div className="luxury-container">
          <SectionReveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <div className="space-y-3 max-w-2xl">
              <span className="editorial-eyebrow">
                <Film className="w-3.5 h-3.5" /> Motion Pictures
              </span>
              <h2 className="editorial-heading">Cinematic Films</h2>
              <p className="text-sm sm:text-base text-ivory-400">
                4K anamorphic storytelling scored with heartfelt vows, ambient intimacy, and timeless color grading.
              </p>
            </div>
            <Link
              to="/films"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-editorial text-gold-300 hover:text-gold-400"
            >
              <span>Enter Screening Room</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </SectionReveal>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {featuredFilms.slice(0, 3).map((film, idx) => (
              <SectionReveal
                key={film.id}
                delay={idx * 0.08}
                className="group relative rounded-2xl overflow-hidden border border-ivory-100/10 bg-charcoal-900"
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
                    <div className="absolute inset-0 bg-obsidian/45 group-hover:bg-obsidian/30 transition-colors flex items-center justify-center">
                      <span className="h-14 w-14 rounded-full bg-gold-500/90 text-obsidian flex items-center justify-center shadow-2xl group-hover:scale-110 transition-transform">
                        <Play className="w-5 h-5 fill-current ml-0.5" />
                      </span>
                    </div>
                    <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-obsidian/80 text-[10px] tracking-widest text-ivory-200">
                      {film.duration}
                    </span>
                  </div>
                  <div className="p-6 space-y-2">
                    <span className="text-[10px] uppercase tracking-widest2 text-gold-400">{film.category}</span>
                    <h3 className="font-serif text-2xl text-ivory-100 group-hover:text-gold-300 transition-colors">
                      {film.title}
                    </h3>
                    <p className="text-xs text-ivory-400 line-clamp-2">{film.description}</p>
                  </div>
                </button>
              </SectionReveal>
            ))}
          </div>
        </div>
      </section>

      {/* 6. FEATURED WEDDINGS */}
      <section className="py-24 sm:py-32">
        <div className="luxury-container">
          <SectionReveal className="text-center max-w-2xl mx-auto space-y-3 mb-14">
            <span className="editorial-eyebrow justify-center">
              <Heart className="w-3.5 h-3.5" /> Heirloom Celebrations
            </span>
            <h2 className="editorial-heading">Featured Weddings</h2>
            <p className="text-sm sm:text-base text-ivory-400">
              Intimate royal unions and soulful rituals crafted across heritage palaces and destination landscapes.
            </p>
          </SectionReveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {(weddingShowcase.length > 0 ? weddingShowcase : galleryShowcase.slice(0, 4)).map((item, idx) => (
              <SectionReveal key={item.id} delay={idx * 0.08}>
                <button
                  type="button"
                  onClick={() => openLightbox(weddingShowcase.length > 0 ? weddingShowcase : galleryShowcase, idx)}
                  className="group relative aspect-[3/4] w-full overflow-hidden rounded-2xl border border-ivory-100/10 text-left block"
                >
                  <img
                    src={item.image_url}
                    alt={item.title}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/20 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-5">
                    <p className="text-[10px] uppercase tracking-widest2 text-gold-300">{item.category_name}</p>
                    <h3 className="font-serif text-xl text-ivory-100 mt-1">{item.title}</h3>
                  </div>
                </button>
              </SectionReveal>
            ))}
          </div>
        </div>
      </section>

      {/* 7. WHY CHOOSE US */}
      <section className="py-24 sm:py-32 bg-charcoal-900/60 border-y border-ivory-100/10">
        <div className="luxury-container">
          <SectionReveal className="max-w-2xl space-y-3 mb-14">
            <span className="editorial-eyebrow">The Studio Standard</span>
            <h2 className="editorial-heading">Why Discerning Clients Choose CAPTURES BY VAMSHI</h2>
          </SectionReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Camera,
                title: 'Editorial Direction',
                desc: 'Calm, effortless guidance so you look poised yet completely authentic in every frame.',
              },
              {
                icon: Film,
                title: 'Cinema-Grade Craft',
                desc: 'Full-frame prime optics, 4K cinema cameras, and bespoke hand-graded film palettes.',
              },
              {
                icon: Award,
                title: 'Limited Commissions',
                desc: 'We accept selective dates each season so Vamshi Teja personally leads every flagship story.',
              },
              {
                icon: Sparkles,
                title: 'Heirloom Delivery',
                desc: 'Private encrypted galleries, museum-quality linen albums, and archival master preservation.',
              },
            ].map((pillar, idx) => (
              <SectionReveal
                key={pillar.title}
                delay={idx * 0.08}
                className="luxury-card p-7 space-y-4 hover:border-gold-400/35"
              >
                <div className="h-11 w-11 rounded-full border border-gold-400/35 bg-charcoal-950 flex items-center justify-center text-gold-400">
                  <pillar.icon className="w-5 h-5" />
                </div>
                <h3 className="font-serif text-2xl text-ivory-100">{pillar.title}</h3>
                <p className="text-sm text-ivory-400 leading-relaxed">{pillar.desc}</p>
              </SectionReveal>
            ))}
          </div>
        </div>
      </section>

      {/* 8. CLIENT TESTIMONIALS */}
      <section className="py-24 sm:py-32">
        <div className="luxury-container">
          <SectionReveal className="text-center max-w-2xl mx-auto space-y-3 mb-14">
            <span className="editorial-eyebrow justify-center">Client Words</span>
            <h2 className="editorial-heading">Loved by Couples &amp; Creators</h2>
          </SectionReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {testimonials.slice(0, 4).map((t, idx) => (
              <SectionReveal
                key={t.id}
                delay={idx * 0.08}
                className="luxury-card p-8 sm:p-10 space-y-5 border-ivory-100/10"
              >
                <div className="flex items-center gap-1 text-gold-400">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <p className="font-serif italic text-xl sm:text-2xl text-ivory-100/95 leading-relaxed">
                  “{t.quote}”
                </p>
                <div className="pt-2 border-t border-ivory-100/10 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-semibold text-champagne-200 uppercase tracking-widest">
                      {t.client_name}
                    </p>
                    <p className="text-ivory-400 mt-0.5">{t.event_type}</p>
                  </div>
                  {t.location && <span className="text-ivory-400">{t.location}</span>}
                </div>
              </SectionReveal>
            ))}
          </div>
        </div>
      </section>

      {/* 9. INSTAGRAM GALLERY */}
      <section className="py-20 bg-charcoal-900/40 border-t border-ivory-100/10">
        <div className="luxury-container">
          <SectionReveal className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
            <div>
              <span className="editorial-eyebrow">
                <Instagram className="w-3.5 h-3.5" /> Journal &amp; Social
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl text-ivory-100 mt-2">
                Recent Stories on Instagram
              </h2>
            </div>
            {settings?.instagram_url && (
              <a
                href={settings.instagram_url}
                target="_blank"
                rel="noreferrer"
                className="btn-luxury-outline"
              >
                <Instagram className="w-4 h-4" />
                <span>Follow @capturesbyvamshi</span>
              </a>
            )}
          </SectionReveal>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            {instagramShowcase.map((img, idx) => (
              <button
                key={img.id}
                type="button"
                onClick={() => openLightbox(instagramShowcase, idx)}
                className="group relative aspect-square overflow-hidden rounded-xl border border-ivory-100/10 bg-charcoal-900"
              >
                <img
                  src={img.image_url}
                  alt={img.title}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-obsidian/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <span className="text-[10px] uppercase tracking-widest2 text-ivory-100 px-3 py-1 rounded-full border border-ivory-100/30 bg-obsidian/60">
                    Inspect
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 10. CALL-TO-ACTION BOOKING SECTION */}
      <section className="relative py-28 sm:py-36 overflow-hidden border-t border-ivory-100/10">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-30"
          style={{
            backgroundImage: `url(${settings?.hero_image_url || 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1800&q=80'})`,
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-charcoal-950/90 to-charcoal-950/85" />

        <div className="relative z-10 luxury-container text-center max-w-3xl space-y-6">
          <SectionReveal>
            <span className="editorial-eyebrow justify-center">Reserve Your Date</span>
            <h2 className="editorial-heading mt-3">
              Let Us Craft Your Timeless Visual Legacy
            </h2>
            <p className="text-base text-ivory-300/85 mt-4 leading-relaxed">
              Now accepting select luxury wedding, pre-wedding, fashion, and portrait commissions for 2026–2027 across India and worldwide.
            </p>
            <div className="pt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/book" className="btn-luxury-gold w-full sm:w-auto">
                Book Your Experience
              </Link>
              <Link to="/contact" className="btn-luxury-outline w-full sm:w-auto">
                Speak With Vamshi Teja
              </Link>
            </div>
          </SectionReveal>
        </div>
      </section>
    </div>
  );
}
