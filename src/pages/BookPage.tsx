import React, { useEffect, useState } from 'react';
import { CalendarCheck, CheckCircle2, Search, Sparkles } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { useStudio } from '../context/StudioContext';
import { formatINR, studioApi } from '../services/api';
import type { BookingRecord, ServicePackage } from '../types/studio';

const BUDGET_OPTIONS = [
  'Under ₹35,000',
  '₹35,000 – ₹75,000',
  '₹75,000 – ₹1,50,000',
  '₹1,50,000 – ₹3,00,000',
  '₹3,00,000+',
];

const EVENT_TYPES = [
  'Wedding Celebration',
  'Pre-Wedding Editorial',
  'Engagement Ceremony',
  'Maternity / Portrait Session',
  'Fashion / Brand Shoot',
  'Birthday / Milestone Event',
  'Corporate / Cultural Gala',
  'Other',
];

export function BookPage() {
  const [searchParams] = useSearchParams();
  const { services: contextServices } = useStudio();
  const [services, setServices] = useState<ServicePackage[]>(contextServices);

  const [customerName, setCustomerName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [serviceId, setServiceId] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [eventLocation, setEventLocation] = useState('');
  const [eventType, setEventType] = useState(EVENT_TYPES[0]);
  const [estimatedBudget, setEstimatedBudget] = useState(BUDGET_OPTIONS[2]);
  const [additionalRequirements, setAdditionalRequirements] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<BookingRecord | null>(null);

  // Booking Status Lookup
  const [lookupCode, setLookupCode] = useState('');
  const [lookupContact, setLookupContact] = useState('');
  const [lookupResult, setLookupResult] = useState<BookingRecord | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [lookupLoading, setLookupLoading] = useState(false);

  useEffect(() => {
    document.title = 'Book Your Experience | CAPTURES BY VAMSHI';
    studioApi
      .getServices()
      .then((res) => {
        setServices(res.items);
        const paramService = searchParams.get('service');
        if (paramService && res.items.some((s) => s.id === paramService)) {
          setServiceId(paramService);
        } else if (res.items.length > 0 && !serviceId) {
          setServiceId(res.items[0].id);
        }
      })
      .catch(() => {
        // fallback to context services
      });
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (customerName.trim().length < 2) {
      setFormError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (!/^[+\d\s()-]{7,20}$/.test(phone.trim())) {
      setFormError('Please enter a valid contact phone number.');
      return;
    }
    if (!serviceId) {
      setFormError('Please select a photography or film service.');
      return;
    }
    if (!eventDate) {
      setFormError('Please select your event date.');
      return;
    }
    if (eventLocation.trim().length < 2) {
      setFormError('Please enter the event location or city.');
      return;
    }

    try {
      setSubmitting(true);
      const res = await studioApi.createBooking({
        customerName: customerName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        serviceId,
        eventDate,
        eventLocation: eventLocation.trim(),
        eventType,
        estimatedBudget,
        additionalRequirements: additionalRequirements.trim(),
      });
      setConfirmedBooking(res.booking);
      setLookupCode(res.booking.booking_code);
      setLookupContact(email.trim());
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to submit booking.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError(null);
    setLookupResult(null);
    if (!lookupCode.trim() || !lookupContact.trim()) {
      setLookupError('Enter both your Booking ID and registered email or phone.');
      return;
    }
    try {
      setLookupLoading(true);
      const res = await studioApi.lookupBookingStatus(lookupCode.trim(), lookupContact.trim());
      setLookupResult(res.booking);
    } catch (err) {
      setLookupError(err instanceof Error ? err.message : 'No booking found.');
    } finally {
      setLookupLoading(false);
    }
  };

  return (
    <div className="pt-28 pb-24 min-h-screen bg-charcoal-950 text-ivory-100">
      <div className="luxury-container max-w-5xl">
        <div className="text-center max-w-2xl mx-auto space-y-4 mb-12">
          <span className="editorial-eyebrow justify-center">
            <Sparkles className="w-3.5 h-3.5" /> Private Commission Request
          </span>
          <h1 className="editorial-heading">Book Your Experience</h1>
          <p className="text-sm sm:text-base text-ivory-400 leading-relaxed">
            Share the details of your celebration or editorial project. You will receive an instant Booking Reference ID while Vamshi Teja personally reviews your date availability.
          </p>
        </div>

        {confirmedBooking ? (
          <div className="luxury-card p-8 sm:p-12 border-gold-400/40 text-center space-y-6 mb-14">
            <div className="h-16 w-16 mx-auto rounded-full bg-gold-500/15 border border-gold-400 flex items-center justify-center text-gold-300">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-widest2 text-gold-400">Reservation Logged</p>
              <h2 className="font-serif text-3xl sm:text-4xl text-ivory-100">
                Thank You, {confirmedBooking.customer_name}
              </h2>
              <p className="text-sm text-ivory-300">
                Your booking request for <strong className="text-champagne-200">{confirmedBooking.service_title}</strong> has been saved.
              </p>
            </div>

            <div className="max-w-lg mx-auto rounded-2xl bg-charcoal-950 border border-ivory-100/15 p-6 grid grid-cols-2 gap-4 text-left text-sm">
              <div>
                <p className="text-[10px] uppercase tracking-widest text-ivory-400">Booking ID</p>
                <p className="font-mono text-base font-semibold text-gold-300 mt-0.5">
                  {confirmedBooking.booking_code}
                </p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-widest text-ivory-400">Booking Status</p>
                <span className="inline-block mt-1 px-3 py-0.5 rounded-full bg-gold-500/20 border border-gold-400/40 text-xs text-gold-300">
                  {confirmedBooking.status}
                </span>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-widest text-ivory-400">Event Date</p>
                <p className="text-ivory-100 mt-0.5">{confirmedBooking.event_date}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-widest text-ivory-400">Location</p>
                <p className="text-ivory-100 mt-0.5">{confirmedBooking.event_location}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setConfirmedBooking(null)}
              className="btn-luxury-outline"
            >
              Submit Another Booking
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="luxury-card p-6 sm:p-10 space-y-6 mb-14" noValidate>
            {formError && (
              <div className="rounded-xl border border-red-500/40 bg-red-950/40 px-4 py-3 text-sm text-red-200">
                {formError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="luxury-label" htmlFor="bk-name">
                  Customer Full Name *
                </label>
                <input
                  id="bk-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g., Ananya & Siddharth Reddy"
                  className="luxury-input"
                />
              </div>

              <div>
                <label className="luxury-label" htmlFor="bk-email">
                  Email Address *
                </label>
                <input
                  id="bk-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="luxury-input"
                />
              </div>

              <div>
                <label className="luxury-label" htmlFor="bk-phone">
                  Phone / WhatsApp Number *
                </label>
                <input
                  id="bk-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g., 9849012345"
                  className="luxury-input"
                />
              </div>

              <div>
                <label className="luxury-label" htmlFor="bk-service">
                  Select Photography / Film Service *
                </label>
                <select
                  id="bk-service"
                  required
                  value={serviceId}
                  onChange={(e) => setServiceId(e.target.value)}
                  className="luxury-input"
                >
                  <option value="">Choose a service...</option>
                  {services.map((srv) => (
                    <option key={srv.id} value={srv.id}>
                      {srv.title} — Starting {formatINR(srv.starting_price, srv.currency)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="luxury-label" htmlFor="bk-date">
                  Event Date *
                </label>
                <input
                  id="bk-date"
                  type="date"
                  required
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  className="luxury-input"
                />
              </div>

              <div>
                <label className="luxury-label" htmlFor="bk-location">
                  Event Location / Venue *
                </label>
                <input
                  id="bk-location"
                  type="text"
                  required
                  value={eventLocation}
                  onChange={(e) => setEventLocation(e.target.value)}
                  placeholder="City, Palace, or Destination"
                  className="luxury-input"
                />
              </div>

              <div>
                <label className="luxury-label" htmlFor="bk-type">
                  Event Type *
                </label>
                <select
                  id="bk-type"
                  value={eventType}
                  onChange={(e) => setEventType(e.target.value)}
                  className="luxury-input"
                >
                  {EVENT_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="luxury-label" htmlFor="bk-budget">
                  Estimated Budget *
                </label>
                <select
                  id="bk-budget"
                  value={estimatedBudget}
                  onChange={(e) => setEstimatedBudget(e.target.value)}
                  className="luxury-input"
                >
                  {BUDGET_OPTIONS.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="luxury-label" htmlFor="bk-notes">
                Additional Requirements &amp; Vision
              </label>
              <textarea
                id="bk-notes"
                rows={4}
                value={additionalRequirements}
                onChange={(e) => setAdditionalRequirements(e.target.value)}
                placeholder="Tell us about your ceremony schedule, number of days, film preferences, or aesthetic inspirations..."
                className="luxury-input"
              />
            </div>

            <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-xs text-ivory-400">
                Direct assistance available on <strong className="text-ivory-200">7730868335</strong>.
              </p>
              <button type="submit" disabled={submitting} className="btn-luxury-gold">
                <CalendarCheck className="w-4 h-4" />
                <span>{submitting ? 'Confirming Request...' : 'Submit Booking Request'}</span>
              </button>
            </div>
          </form>
        )}

        {/* Booking Status Lookup */}
        <div className="luxury-card p-6 sm:p-8 space-y-5">
          <div>
            <p className="text-[10px] uppercase tracking-widest2 text-gold-400">Client Portal</p>
            <h2 className="font-serif text-2xl sm:text-3xl text-ivory-100 mt-1">
              Check Existing Booking Status
            </h2>
          </div>

          <form onSubmit={handleLookup} className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
            <div className="sm:col-span-4">
              <label className="luxury-label" htmlFor="lk-code">
                Booking ID
              </label>
              <input
                id="lk-code"
                type="text"
                value={lookupCode}
                onChange={(e) => setLookupCode(e.target.value)}
                placeholder="e.g., CBV-2026-1042"
                className="luxury-input uppercase"
              />
            </div>
            <div className="sm:col-span-5">
              <label className="luxury-label" htmlFor="lk-contact">
                Registered Email or Phone
              </label>
              <input
                id="lk-contact"
                type="text"
                value={lookupContact}
                onChange={(e) => setLookupContact(e.target.value)}
                placeholder="Email or phone used at booking"
                className="luxury-input"
              />
            </div>
            <div className="sm:col-span-3">
              <button type="submit" disabled={lookupLoading} className="btn-luxury-outline w-full">
                <Search className="w-4 h-4" />
                <span>{lookupLoading ? 'Checking...' : 'Check Status'}</span>
              </button>
            </div>
          </form>

          {lookupError && <p className="text-sm text-red-300">{lookupError}</p>}

          {lookupResult && (
            <div className="rounded-xl bg-charcoal-950 border border-gold-400/30 p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="font-mono text-sm text-gold-300">{lookupResult.booking_code}</p>
                <p className="font-serif text-xl text-ivory-100">
                  {lookupResult.customer_name} — {lookupResult.service_title}
                </p>
                <p className="text-xs text-ivory-400">
                  {lookupResult.event_date} • {lookupResult.event_location}
                </p>
              </div>
              <span className="px-4 py-1.5 rounded-full bg-gold-500/20 border border-gold-400/45 text-xs uppercase tracking-widest text-gold-300 font-semibold">
                Status: {lookupResult.status}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
