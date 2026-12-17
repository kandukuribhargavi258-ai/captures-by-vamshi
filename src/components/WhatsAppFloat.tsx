import { MessageCircle } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useStudio } from '../context/StudioContext';
import { buildWhatsAppUrl } from '../services/api';

export function WhatsAppFloat() {
  const { settings } = useStudio();
  const location = useLocation();

  if (location.pathname.startsWith('/admin')) return null;

  const url = buildWhatsAppUrl(
    settings?.whatsapp_number || '917730868335',
    settings?.whatsapp_prefill ||
      'Hello Vamshi Teja, I would like to enquire about photography & cinematography services at CAPTURES BY VAMSHI.'
  );

  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat on WhatsApp with CAPTURES BY VAMSHI"
      className="fixed bottom-5 right-5 z-40 group flex items-center gap-2.5 rounded-full bg-charcoal-900/90 backdrop-blur-xl border border-gold-500/45 px-4 py-3 text-ivory-100 shadow-[0_12px_40px_rgba(0,0,0,0.65)] hover:border-gold-300 hover:bg-gold-500 hover:text-obsidian transition-all duration-300"
    >
      <MessageCircle className="w-5 h-5 text-gold-400 group-hover:text-obsidian transition-colors" />
      <span className="hidden sm:inline text-[11px] uppercase tracking-[0.2em] font-semibold">
        WhatsApp Concierge
      </span>
    </a>
  );
}
