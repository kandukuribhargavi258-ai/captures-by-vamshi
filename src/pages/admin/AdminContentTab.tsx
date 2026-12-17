import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Save, Star, Trash2 } from 'lucide-react';
import { studioApi } from '../../services/api';
import type { TestimonialItem, WebsiteSettings } from '../../types/studio';

export function AdminContentTab({
  onNotify,
  onSyncPublic,
}: {
  onNotify: (msg: string, isError?: boolean) => void;
  onSyncPublic: () => Promise<void>;
}) {
  const [settings, setSettings] = useState<WebsiteSettings | null>(null);
  const [heroImageFile, setHeroImageFile] = useState<File | null>(null);
  const [aboutImageFile, setAboutImageFile] = useState<File | null>(null);
  const [savingSettings, setSavingSettings] = useState(false);

  // Testimonials
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);
  const [newTest, setNewTest] = useState({
    clientName: '',
    eventType: '',
    location: '',
    quote: '',
    rating: 5,
  });
  const [creatingTest, setCreatingTest] = useState(false);

  const loadContent = useCallback(async () => {
    try {
      const [sRes, tRes] = await Promise.all([
        studioApi.getAdminSettings(),
        studioApi.getAdminTestimonials(),
      ]);
      setSettings(sRes.settings);
      setTestimonials(tRes.items);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Unable to load website content.', true);
    }
  }, [onNotify]);

  useEffect(() => {
    loadContent();
  }, [loadContent]);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;

    const fd = new FormData();
    Object.entries(settings).forEach(([key, val]) => {
      if (val !== undefined && val !== null && key !== 'id' && key !== 'updated_at') {
        fd.append(key, String(val));
      }
    });
    if (heroImageFile) fd.append('heroImageFile', heroImageFile);
    if (aboutImageFile) fd.append('aboutProfileImageFile', aboutImageFile);

    try {
      setSavingSettings(true);
      const res = await studioApi.updateAdminSettings(fd);
      setSettings(res.settings);
      setHeroImageFile(null);
      setAboutImageFile(null);
      onNotify('Website content, About page, and contact settings saved.');
      await onSyncPublic();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Save failed.', true);
    } finally {
      setSavingSettings(false);
    }
  };

  const handleCreateTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setCreatingTest(true);
      await studioApi.createAdminTestimonial({ ...newTest, isFeatured: true, isPublished: true });
      setNewTest({ clientName: '', eventType: '', location: '', quote: '', rating: 5 });
      onNotify('Client testimonial published.');
      await loadContent();
      await onSyncPublic();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to add testimonial.', true);
    } finally {
      setCreatingTest(false);
    }
  };

  const handleDeleteTestimonial = async (id: string) => {
    if (!window.confirm('Delete this testimonial?')) return;
    try {
      await studioApi.deleteAdminTestimonial(id);
      onNotify('Testimonial removed.');
      await loadContent();
      await onSyncPublic();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to delete.', true);
    }
  };

  if (!settings) {
    return <div className="h-64 rounded-2xl bg-charcoal-900 animate-pulse" />;
  }

  return (
    <div className="space-y-10">
      <div>
        <h2 className="font-serif text-3xl text-ivory-100">Website &amp; Storytelling Content</h2>
        <p className="text-sm text-ivory-400 mt-1">
          Edit homepage headlines, About Vamshi Teja page content, contact info, WhatsApp settings, social links, footer, and testimonials.
        </p>
      </div>

      <form onSubmit={handleSaveSettings} className="space-y-8">
        {/* Homepage Hero */}
        <div className="luxury-card p-6 sm:p-8 space-y-4">
          <h3 className="font-serif text-2xl text-gold-300">Homepage Hero &amp; Brand</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="luxury-label">Hero Headline</label>
              <input
                type="text"
                value={settings.hero_headline}
                onChange={(e) => setSettings({ ...settings, hero_headline: e.target.value })}
                className="luxury-input"
              />
            </div>
            <div>
              <label className="luxury-label">Hero Subtitle</label>
              <input
                type="text"
                value={settings.hero_subtitle}
                onChange={(e) => setSettings({ ...settings, hero_subtitle: e.target.value })}
                className="luxury-input"
              />
            </div>
            <div>
              <label className="luxury-label">Upload Hero Image (Optional)</label>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                onChange={(e) => setHeroImageFile(e.target.files?.[0] || null)}
                className="luxury-input"
              />
            </div>
            <div>
              <label className="luxury-label">Hero Image URL</label>
              <input
                type="text"
                value={settings.hero_image_url}
                onChange={(e) => setSettings({ ...settings, hero_image_url: e.target.value })}
                className="luxury-input"
              />
            </div>
          </div>
        </div>

        {/* About Vamshi Teja */}
        <div className="luxury-card p-6 sm:p-8 space-y-4">
          <h3 className="font-serif text-2xl text-gold-300">About Page Storytelling (Vamshi Teja)</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="luxury-label">Upload Profile Portrait</label>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                onChange={(e) => setAboutImageFile(e.target.files?.[0] || null)}
                className="luxury-input"
              />
            </div>
            <div>
              <label className="luxury-label">Profile Image URL</label>
              <input
                type="text"
                value={settings.about_profile_image}
                onChange={(e) => setSettings({ ...settings, about_profile_image: e.target.value })}
                className="luxury-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="luxury-label">Introduction</label>
              <textarea
                rows={3}
                value={settings.about_intro}
                onChange={(e) => setSettings({ ...settings, about_intro: e.target.value })}
                className="luxury-input"
              />
            </div>
            <div>
              <label className="luxury-label">Photography Journey</label>
              <textarea
                rows={3}
                value={settings.about_journey}
                onChange={(e) => setSettings({ ...settings, about_journey: e.target.value })}
                className="luxury-input"
              />
            </div>
            <div>
              <label className="luxury-label">Creative Vision</label>
              <textarea
                rows={3}
                value={settings.about_vision}
                onChange={(e) => setSettings({ ...settings, about_vision: e.target.value })}
                className="luxury-input"
              />
            </div>
            <div>
              <label className="luxury-label">Photography Philosophy</label>
              <textarea
                rows={3}
                value={settings.about_philosophy}
                onChange={(e) => setSettings({ ...settings, about_philosophy: e.target.value })}
                className="luxury-input"
              />
            </div>
            <div>
              <label className="luxury-label">Experience</label>
              <textarea
                rows={2}
                value={settings.about_experience}
                onChange={(e) => setSettings({ ...settings, about_experience: e.target.value })}
                className="luxury-input"
              />
            </div>
            <div>
              <label className="luxury-label">Achievements</label>
              <textarea
                rows={2}
                value={settings.about_achievements}
                onChange={(e) => setSettings({ ...settings, about_achievements: e.target.value })}
                className="luxury-input"
              />
            </div>
          </div>

          <div>
            <label className="luxury-label">Personal Photography Style</label>
            <textarea
              rows={2}
              value={settings.about_style}
              onChange={(e) => setSettings({ ...settings, about_style: e.target.value })}
              className="luxury-input"
            />
          </div>
        </div>

        {/* Contact, WhatsApp, Socials & Footer */}
        <div className="luxury-card p-6 sm:p-8 space-y-4">
          <h3 className="font-serif text-2xl text-gold-300">Contact, Socials &amp; Footer</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="luxury-label">Phone Number</label>
              <input
                type="text"
                value={settings.phone}
                onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                className="luxury-input"
              />
            </div>
            <div>
              <label className="luxury-label">Email Address</label>
              <input
                type="email"
                value={settings.email}
                onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                className="luxury-input"
              />
            </div>
            <div>
              <label className="luxury-label">WhatsApp Number (Country Code)</label>
              <input
                type="text"
                value={settings.whatsapp_number}
                onChange={(e) => setSettings({ ...settings, whatsapp_number: e.target.value })}
                className="luxury-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="luxury-label">Business Location</label>
              <input
                type="text"
                value={settings.business_location}
                onChange={(e) => setSettings({ ...settings, business_location: e.target.value })}
                className="luxury-input"
              />
            </div>
            <div>
              <label className="luxury-label">Prefilled WhatsApp Enquiry Message</label>
              <input
                type="text"
                value={settings.whatsapp_prefill}
                onChange={(e) => setSettings({ ...settings, whatsapp_prefill: e.target.value })}
                className="luxury-input"
              />
            </div>
            <div>
              <label className="luxury-label">Instagram URL</label>
              <input
                type="text"
                value={settings.instagram_url}
                onChange={(e) => setSettings({ ...settings, instagram_url: e.target.value })}
                className="luxury-input"
              />
            </div>
            <div>
              <label className="luxury-label">YouTube URL</label>
              <input
                type="text"
                value={settings.youtube_url}
                onChange={(e) => setSettings({ ...settings, youtube_url: e.target.value })}
                className="luxury-input"
              />
            </div>
          </div>

          <div>
            <label className="luxury-label">Footer Description</label>
            <textarea
              rows={2}
              value={settings.footer_text}
              onChange={(e) => setSettings({ ...settings, footer_text: e.target.value })}
              className="luxury-input"
            />
          </div>

          <div className="flex justify-end pt-2">
            <button type="submit" disabled={savingSettings} className="btn-luxury-gold">
              <Save className="w-4 h-4" />
              <span>{savingSettings ? 'Saving Content...' : 'Save All Website Content'}</span>
            </button>
          </div>
        </div>
      </form>

      {/* Testimonials Manager */}
      <div className="luxury-card p-6 sm:p-8 space-y-6">
        <h3 className="font-serif text-2xl text-gold-300">Client Testimonials Manager</h3>

        <form onSubmit={handleCreateTestimonial} className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-end">
          <div>
            <label className="luxury-label">Client Name *</label>
            <input
              type="text"
              required
              value={newTest.clientName}
              onChange={(e) => setNewTest({ ...newTest, clientName: e.target.value })}
              placeholder="e.g., Priya & Arjun"
              className="luxury-input"
            />
          </div>
          <div>
            <label className="luxury-label">Event Type *</label>
            <input
              type="text"
              required
              value={newTest.eventType}
              onChange={(e) => setNewTest({ ...newTest, eventType: e.target.value })}
              placeholder="Wedding & Film"
              className="luxury-input"
            />
          </div>
          <div>
            <label className="luxury-label">Location</label>
            <input
              type="text"
              value={newTest.location}
              onChange={(e) => setNewTest({ ...newTest, location: e.target.value })}
              placeholder="Hyderabad"
              className="luxury-input"
            />
          </div>
          <div>
            <label className="luxury-label">Rating</label>
            <select
              value={newTest.rating}
              onChange={(e) => setNewTest({ ...newTest, rating: Number(e.target.value) })}
              className="luxury-input"
            >
              {[5, 4, 3].map((r) => (
                <option key={r} value={r}>
                  {r} Stars
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-3">
            <label className="luxury-label">Testimonial Quote *</label>
            <input
              type="text"
              required
              value={newTest.quote}
              onChange={(e) => setNewTest({ ...newTest, quote: e.target.value })}
              placeholder="Share the client's review..."
              className="luxury-input"
            />
          </div>
          <div>
            <button type="submit" disabled={creatingTest} className="btn-luxury-outline w-full">
              <Plus className="w-4 h-4" />
              <span>{creatingTest ? 'Adding...' : 'Add Testimonial'}</span>
            </button>
          </div>
        </form>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          {testimonials.map((t) => (
            <div key={t.id} className="rounded-xl bg-charcoal-950/80 border border-ivory-100/10 p-4 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1 text-gold-400">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-current" />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteTestimonial(t.id)}
                  className="text-red-300 hover:text-red-200"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <p className="font-serif italic text-base text-ivory-100">“{t.quote}”</p>
              <p className="text-xs text-ivory-400">
                {t.client_name} • {t.event_type} {t.location ? `• ${t.location}` : ''}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
