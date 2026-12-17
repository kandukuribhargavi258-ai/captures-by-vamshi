import { Instagram, Mail, MapPin, Phone, Youtube, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStudio } from '../context/StudioContext';
import { buildWhatsAppUrl } from '../services/api';

export function Footer() {
  const { settings } = useStudio();

  const brandName = settings?.brand_name || 'CAPTURES BY VAMSHI';
  const photographer = settings?.photographer_name || 'Vamshi Teja';
  const tagline = settings?.tagline || 'Every Frame Has a Story.';
  const phone = settings?.phone || '7730868335';
  const email = settings?.email || 'kommuvamshi4@gmail.com';
  const whatsappUrl = buildWhatsAppUrl(
    settings?.whatsapp_number || '917730868335',
    settings?.whatsapp_prefill ||
      'Hello Vamshi Teja, I would like to enquire about photography & cinematography services.'
  );

  return (
    <footer className="bg-obsidian border-t border-ivory-100/10 pt-20 pb-10 text-ivory-300">
      <div className="luxury-container">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 pb-16 border-b border-ivory-100/10">
          <div className="lg:col-span-5 space-y-5">
            <div>
              <p className="text-[10px] uppercase tracking-widest2 text-gold-400 mb-2">
                Luxury Photography &amp; Cinematography
              </p>
              <h2 className="font-serif text-3xl tracking-[0.14em] text-ivory-100">{brandName}</h2>
              <p className="font-serif italic text-champagne-300 text-lg mt-1">{tagline}</p>
            </div>
            <p className="text-sm text-ivory-400 leading-relaxed max-w-md">
              {settings?.footer_text ||
                'An independent luxury photography and cinema studio crafting heirloom imagery for discerning couples and creators.'}
            </p>
            <div className="flex items-center gap-3 pt-1">
              {settings?.instagram_url && (
                <a
                  href={settings.instagram_url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Instagram"
                  className="h-10 w-10 rounded-full border border-ivory-100/15 flex items-center justify-center text-ivory-200 hover:border-gold-400 hover:text-gold-300 transition-colors"
                >
                  <Instagram className="w-4 h-4" />
                </a>
              )}
              {settings?.youtube_url && (
                <a
                  href={settings.youtube_url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="YouTube"
                  className="h-10 w-10 rounded-full border border-ivory-100/15 flex items-center justify-center text-ivory-200 hover:border-gold-400 hover:text-gold-300 transition-colors"
                >
                  <Youtube className="w-4 h-4" />
                </a>
              )}
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2 rounded-full border border-gold-500/40 text-xs uppercase tracking-widest text-gold-300 hover:bg-gold-500 hover:text-obsidian transition-colors"
              >
                WhatsApp Studio
              </a>
            </div>
          </div>

          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-xs uppercase tracking-widest2 text-gold-400 font-semibold">Studio Navigation</h3>
            <ul className="space-y-2.5 text-sm">
              {[
                { label: 'Home', to: '/' },
                { label: 'About Vamshi Teja', to: '/about' },
                { label: 'Photography Portfolio', to: '/portfolio' },
                { label: 'Cinematic Films', to: '/films' },
                { label: 'Services & Packages', to: '/services' },
                { label: 'Book Your Experience', to: '/book' },
                { label: 'Contact Studio', to: '/contact' },
              ].map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-ivory-300/80 hover:text-gold-300 transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-4 space-y-4">
            <h3 className="text-xs uppercase tracking-widest2 text-gold-400 font-semibold">Direct Concierge</h3>
            <div className="space-y-3.5 text-sm">
              <p className="text-ivory-100 font-medium">Lead Photographer: {photographer}</p>
              <a
                href={`tel:${phone}`}
                className="flex items-center gap-3 text-ivory-300 hover:text-gold-300 transition-colors"
              >
                <Phone className="w-4 h-4 text-gold-400 shrink-0" />
                <span>{phone}</span>
              </a>
              <a
                href={`mailto:${email}`}
                className="flex items-center gap-3 text-ivory-300 hover:text-gold-300 transition-colors"
              >
                <Mail className="w-4 h-4 text-gold-400 shrink-0" />
                <span>{email}</span>
              </a>
              <div className="flex items-start gap-3 text-ivory-400">
                <MapPin className="w-4 h-4 text-gold-400 shrink-0 mt-0.5" />
                <span>{settings?.business_location || 'Hyderabad, Telangana, India — Available Worldwide'}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-ivory-400/80">
          <p>
            © {new Date().getFullYear()} {brandName}. All rights reserved. Crafted for {photographer}.
          </p>
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 text-ivory-400/70 hover:text-gold-300 transition-colors"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Studio Admin Portal</span>
          </Link>
        </div>
      </div>
    </footer>
  );
}
