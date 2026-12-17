import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  Sparkles,
  Youtube,
} from 'lucide-react';
import { useStudio } from '../context/StudioContext';
import { buildWhatsAppUrl, studioApi } from '../services/api';

export function ContactPage() {
  const { settings } = useStudio();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    document.title = `Contact Studio | ${settings?.brand_name || 'CAPTURES BY VAMSHI'}`;
  }, [settings]);

  const studioPhone = settings?.phone || '7730868335';
  const studioEmail = settings?.email || 'kommuvamshi4@gmail.com';
  const whatsappUrl = buildWhatsAppUrl(
    settings?.whatsapp_number || '917730868335',
    settings?.whatsapp_prefill ||
      'Hello Vamshi Teja, I would like to enquire about photography & cinematography services at CAPTURES BY VAMSHI.'
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (name.trim().length < 2) {
      setError('Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please provide a valid email address.');
      return;
    }
    if (message.trim().length < 10) {
      setError('Please enter a message of at least 10 characters.');
      return;
    }

    try {
      setSubmitting(true);
      await studioApi.sendContactMessage({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        subject: subject.trim() || 'Studio Enquiry',
        message: message.trim(),
      });
      setSent(true);
      setName('');
      setEmail('');
      setPhone('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send message.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="pt-28 pb-24 min-h-screen bg-charcoal-950 text-ivory-100">
      <div className="luxury-container">
        <div className="max-w-3xl space-y-4 mb-14">
          <span className="editorial-eyebrow">
            <Sparkles className="w-3.5 h-3.5" /> Studio Concierge
          </span>
          <h1 className="editorial-heading">Connect With {settings?.brand_name || 'CAPTURES BY VAMSHI'}</h1>
          <p className="text-sm sm:text-base text-ivory-400 leading-relaxed">
            Whether you are planning an intimate palace wedding, a fashion lookbook, or a bespoke portrait session, Vamshi Teja would be honoured to hear your story.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Direct Business Contact Card */}
          <div className="lg:col-span-5 space-y-6">
            <div className="luxury-card p-8 space-y-6 border-gold-500/25">
              <div>
                <p className="text-[10px] uppercase tracking-widest2 text-gold-400">Official Studio</p>
                <h2 className="font-serif text-3xl text-ivory-100 mt-1">
                  {settings?.brand_name || 'CAPTURES BY VAMSHI'}
                </h2>
                <p className="text-sm text-champagne-200 mt-1">
                  Lead Photographer: {settings?.photographer_name || 'Vamshi Teja'}
                </p>
              </div>

              <div className="space-y-4 pt-4 border-t border-ivory-100/10">
                <a
                  href={`tel:${studioPhone}`}
                  className="flex items-center gap-4 p-3.5 rounded-xl bg-charcoal-950/70 border border-ivory-100/10 hover:border-gold-400/50 transition-colors group"
                >
                  <span className="h-10 w-10 rounded-full bg-gold-500/15 text-gold-400 flex items-center justify-center">
                    <Phone className="w-4 h-4" />
                  </span>
                  <div>
                    <p className="text-[10px] uppercase tracking-widest text-ivory-400">Click to Call</p>
                    <p className="text-base font-medium text-ivory-100 group-hover:text-gold-300">
                      {studioPhone}
                    </p>
                  </div>
                </a>

                <a
                  href={`mailto:${studioEmail}`}
                  className="flex items-center gap-4 p-3.5 rounded-xl bg-charcoal-950/70 border border-ivory-100/10 hover:border-gold-400/50 transition-colors group"
                >
                  <span className="h-10 w-10 rounded-full bg-gold-500/15 text-gold-400 flex items-center justify-center">
                    <Mail className="w-4 h-4" />
                  </span>
                  <div>
                    <p className="text-[10px] uppercase tracking-widest text-ivory-400">Click to Email</p>
                    <p className="text-sm sm:text-base font-medium text-ivory-100 group-hover:text-gold-300 break-all">
                      {studioEmail}
                    </p>
                  </div>
                </a>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-2.5 w-full py-3.5 rounded-full bg-gold-500 text-obsidian font-semibold text-xs uppercase tracking-editorial hover:bg-gold-300 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Message on WhatsApp</span>
                </a>
              </div>

              <div className="pt-4 border-t border-ivory-100/10 space-y-3">
                <div className="flex items-start gap-3 text-sm text-ivory-300">
                  <MapPin className="w-4 h-4 text-gold-400 shrink-0 mt-1" />
                  <span>{settings?.business_location}</span>
                </div>

                <div className="flex items-center gap-3 pt-2">
                  {settings?.instagram_url && (
                    <a
                      href={settings.instagram_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full border border-ivory-100/15 text-xs text-ivory-200 hover:border-gold-400"
                    >
                      <Instagram className="w-3.5 h-3.5 text-gold-400" /> Instagram
                    </a>
                  )}
                  {settings?.youtube_url && (
                    <a
                      href={settings.youtube_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full border border-ivory-100/15 text-xs text-ivory-200 hover:border-gold-400"
                    >
                      <Youtube className="w-3.5 h-3.5 text-gold-400" /> YouTube
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7">
            <div className="luxury-card p-6 sm:p-10">
              {sent ? (
                <div className="py-12 text-center space-y-4">
                  <CheckCircle2 className="w-12 h-12 text-gold-400 mx-auto" />
                  <h2 className="font-serif text-3xl text-ivory-100">Enquiry Received</h2>
                  <p className="text-sm text-ivory-300 max-w-md mx-auto">
                    Thank you for writing to CAPTURES BY VAMSHI. Vamshi Teja will review your message and reply shortly.
                  </p>
                  <button type="button" onClick={() => setSent(false)} className="btn-luxury-outline">
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                  <div>
                    <h2 className="font-serif text-3xl text-ivory-100">Send a Direct Message</h2>
                    <p className="text-xs text-ivory-400 mt-1">
                      All enquiries are stored directly in our studio desk for prompt response.
                    </p>
                  </div>

                  {error && (
                    <div className="rounded-xl border border-red-500/40 bg-red-950/40 px-4 py-3 text-sm text-red-200">
                      {error}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="luxury-label" htmlFor="ct-name">
                        Your Name *
                      </label>
                      <input
                        id="ct-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Full name"
                        className="luxury-input"
                      />
                    </div>
                    <div>
                      <label className="luxury-label" htmlFor="ct-email">
                        Email Address *
                      </label>
                      <input
                        id="ct-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="luxury-input"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="luxury-label" htmlFor="ct-phone">
                        Phone Number
                      </label>
                      <input
                        id="ct-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="Optional phone / WhatsApp"
                        className="luxury-input"
                      />
                    </div>
                    <div>
                      <label className="luxury-label" htmlFor="ct-subject">
                        Subject
                      </label>
                      <input
                        id="ct-subject"
                        type="text"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        placeholder="e.g., Wedding Enquiry"
                        className="luxury-input"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="luxury-label" htmlFor="ct-msg">
                      Your Message *
                    </label>
                    <textarea
                      id="ct-msg"
                      rows={5}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Share your event dates, destination, or creative requirements..."
                      className="luxury-input"
                    />
                  </div>

                  <button type="submit" disabled={submitting} className="btn-luxury-gold">
                    <Send className="w-4 h-4" />
                    <span>{submitting ? 'Sending...' : 'Send Studio Enquiry'}</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
