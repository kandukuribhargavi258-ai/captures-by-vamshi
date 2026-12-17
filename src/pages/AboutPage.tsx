import { useEffect } from 'react';
import { Award, Camera, Compass, Eye, Heart, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SectionReveal } from '../components/SectionReveal';
import { useStudio } from '../context/StudioContext';

export function AboutPage() {
  const { settings } = useStudio();

  useEffect(() => {
    document.title = `About ${settings?.photographer_name || 'Vamshi Teja'} | ${settings?.brand_name || 'CAPTURES BY VAMSHI'}`;
  }, [settings]);

  const sections = [
    {
      icon: Compass,
      eyebrow: '01 / The Journey',
      title: 'Photography Journey',
      body: settings?.about_journey,
    },
    {
      icon: Eye,
      eyebrow: '02 / Creative Vision',
      title: 'Creative Vision',
      body: settings?.about_vision,
    },
    {
      icon: Heart,
      eyebrow: '03 / Philosophy',
      title: 'Photography Philosophy',
      body: settings?.about_philosophy,
    },
    {
      icon: Camera,
      eyebrow: '04 / Signature Style',
      title: 'Personal Photography Style',
      body: settings?.about_style,
    },
  ];

  return (
    <div className="pt-28 pb-24 bg-charcoal-950 text-ivory-100">
      <div className="luxury-container">
        {/* Hero Storytelling Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center pb-20 border-b border-ivory-100/10">
          <SectionReveal className="lg:col-span-5">
            <div className="relative rounded-2xl overflow-hidden border border-gold-500/30 aspect-[4/5] bg-charcoal-900 shadow-2xl">
              <img
                src={
                  settings?.about_profile_image ||
                  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=1000&q=85'
                }
                alt={settings?.photographer_name || 'Vamshi Teja'}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-obsidian/80 via-transparent to-transparent" />
              <div className="absolute bottom-6 left-6 right-6">
                <p className="text-[10px] uppercase tracking-widest2 text-gold-300">
                  {settings?.brand_name || 'CAPTURES BY VAMSHI'}
                </p>
                <p className="font-serif text-3xl text-ivory-100 mt-1">
                  {settings?.photographer_name || 'Vamshi Teja'}
                </p>
              </div>
            </div>
          </SectionReveal>

          <SectionReveal delay={0.1} className="lg:col-span-7 space-y-6">
            <span className="editorial-eyebrow">
              <Sparkles className="w-3.5 h-3.5" /> The Artist Behind the Lens
            </span>
            <h1 className="editorial-heading">
              Meet {settings?.photographer_name || 'Vamshi Teja'}
            </h1>
            <p className="font-serif italic text-2xl text-champagne-200">
              “{settings?.tagline || 'Every Frame Has a Story.'}”
            </p>
            <p className="text-base sm:text-lg text-ivory-200/90 leading-relaxed font-light">
              {settings?.about_intro}
            </p>
            <div className="pt-4 flex flex-wrap gap-4">
              <Link to="/portfolio" className="btn-luxury-outline">
                Explore Portfolio
              </Link>
              <Link to="/book" className="btn-luxury-gold">
                Commission a Shoot
              </Link>
            </div>
          </SectionReveal>
        </div>

        {/* Experience & Achievements Banner */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-16 border-b border-ivory-100/10">
          <SectionReveal className="luxury-card p-8 sm:p-10 space-y-3">
            <div className="flex items-center gap-3 text-gold-400">
              <Camera className="w-5 h-5" />
              <span className="text-xs uppercase tracking-widest2 font-semibold">Experience</span>
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl text-ivory-100">Eight Years of Visual Storytelling</h2>
            <p className="text-sm sm:text-base text-ivory-300/85 leading-relaxed">
              {settings?.about_experience}
            </p>
          </SectionReveal>

          <SectionReveal delay={0.1} className="luxury-card p-8 sm:p-10 space-y-3">
            <div className="flex items-center gap-3 text-gold-400">
              <Award className="w-5 h-5" />
              <span className="text-xs uppercase tracking-widest2 font-semibold">Achievements</span>
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl text-ivory-100">Recognition &amp; Milestones</h2>
            <p className="text-sm sm:text-base text-ivory-300/85 leading-relaxed">
              {settings?.about_achievements}
            </p>
          </SectionReveal>
        </div>

        {/* Storytelling Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-16">
          {sections.map((sec, idx) => (
            <SectionReveal
              key={sec.title}
              delay={idx * 0.08}
              className="luxury-card p-8 sm:p-10 space-y-4 hover:border-gold-400/35"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] uppercase tracking-widest2 text-gold-400">{sec.eyebrow}</span>
                <sec.icon className="w-5 h-5 text-gold-400/80" />
              </div>
              <h3 className="font-serif text-3xl text-ivory-100">{sec.title}</h3>
              <p className="text-sm sm:text-base text-ivory-300/85 leading-relaxed">{sec.body}</p>
            </SectionReveal>
          ))}
        </div>
      </div>
    </div>
  );
}
