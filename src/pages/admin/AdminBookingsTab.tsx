import React, { useCallback, useEffect, useState } from 'react';
import { Pencil, Search, Trash2, X } from 'lucide-react';
import { studioApi } from '../../services/api';
import { BOOKING_STATUSES, type BookingRecord, type BookingStatus } from '../../types/studio';

export function AdminBookingsTab({
  onNotify,
}: {
  onNotify: (msg: string, isError?: boolean) => void;
}) {
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('');

  const [editing, setEditing] = useState<BookingRecord | null>(null);
  const [saving, setSaving] = useState(false);

  const loadBookings = useCallback(async () => {
    try {
      setLoading(true);
      const res = await studioApi.getAdminBookings({
        search: search.trim(),
        status: statusFilter,
        date: dateFilter,
      });
      setBookings(res.items);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Unable to load bookings.', true);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, dateFilter, onNotify]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const handleQuickStatus = async (id: string, status: BookingStatus) => {
    try {
      await studioApi.updateAdminBooking(id, { status });
      onNotify(`Booking status updated to ${status}.`);
      await loadBookings();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Update failed.', true);
    }
  };

  const handleSaveModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    try {
      setSaving(true);
      await studioApi.updateAdminBooking(editing.id, {
        customerName: editing.customer_name,
        email: editing.email,
        phone: editing.phone,
        serviceTitle: editing.service_title,
        eventDate: editing.event_date,
        eventLocation: editing.event_location,
        eventType: editing.event_type,
        estimatedBudget: editing.estimated_budget,
        additionalRequirements: editing.additional_requirements,
        status: editing.status,
        adminNotes: editing.admin_notes,
      });
      onNotify('Booking details and notes saved.');
      setEditing(null);
      await loadBookings();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Save failed.', true);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this booking record permanently?')) return;
    try {
      await studioApi.deleteAdminBooking(id);
      onNotify('Booking deleted.');
      await loadBookings();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Delete failed.', true);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-3xl text-ivory-100">Bookings Management</h2>
        <p className="text-sm text-ivory-400 mt-1">
          Search clients, filter by event date or status, update pipeline stages, and add private studio notes.
        </p>
      </div>

      {/* Filters */}
      <div className="luxury-card p-5 grid grid-cols-1 sm:grid-cols-12 gap-4">
        <div className="sm:col-span-5 relative">
          <Search className="w-4 h-4 text-ivory-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by customer name, booking ID, phone, email..."
            className="luxury-input pl-10"
          />
        </div>
        <div className="sm:col-span-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="luxury-input"
          >
            <option value="All">All Statuses</option>
            {BOOKING_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-3">
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="luxury-input"
          />
        </div>
        <div className="sm:col-span-1 flex items-center">
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setStatusFilter('All');
              setDateFilter('');
            }}
            className="text-xs uppercase tracking-widest text-gold-300 hover:underline"
          >
            Reset
          </button>
        </div>
      </div>

      {loading ? (
        <div className="h-48 rounded-2xl bg-charcoal-900 animate-pulse" />
      ) : bookings.length === 0 ? (
        <div className="luxury-card p-12 text-center text-ivory-400">No bookings match your filters.</div>
      ) : (
        <div className="space-y-4">
          {bookings.map((bk) => (
            <div key={bk.id} className="luxury-card p-5 sm:p-6 space-y-4">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-xs px-2.5 py-0.5 rounded bg-charcoal-950 border border-gold-400/35 text-gold-300">
                      {bk.booking_code}
                    </span>
                    <h3 className="font-serif text-2xl text-ivory-100">{bk.customer_name}</h3>
                  </div>
                  <p className="text-xs text-ivory-300">
                    {bk.email} • {bk.phone}
                  </p>
                  <p className="text-xs text-champagne-300">
                    {bk.service_title} ({bk.event_type}) • {bk.event_date} • {bk.event_location} • Budget:{' '}
                    {bk.estimated_budget}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={bk.status}
                    onChange={(e) => handleQuickStatus(bk.id, e.target.value as BookingStatus)}
                    className="luxury-input py-2 w-auto text-xs"
                  >
                    {BOOKING_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() => setEditing(bk)}
                    className="px-3 py-2 rounded-xl border border-ivory-100/15 text-xs text-ivory-100 hover:border-gold-400 inline-flex items-center gap-1.5"
                  >
                    <Pencil className="w-3.5 h-3.5" /> Details / Notes
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(bk.id)}
                    className="p-2 rounded-xl border border-red-500/30 text-red-300 hover:bg-red-950/40"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {(bk.additional_requirements || bk.admin_notes) && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-3 border-t border-ivory-100/10 text-xs">
                  {bk.additional_requirements && (
                    <div className="rounded-xl bg-charcoal-950/70 p-3">
                      <span className="text-[10px] uppercase tracking-widest text-ivory-400">
                        Client Requirements
                      </span>
                      <p className="text-ivory-200 mt-1">{bk.additional_requirements}</p>
                    </div>
                  )}
                  {bk.admin_notes && (
                    <div className="rounded-xl bg-gold-500/10 border border-gold-400/20 p-3">
                      <span className="text-[10px] uppercase tracking-widest text-gold-300">
                        Private Studio Notes
                      </span>
                      <p className="text-ivory-200 mt-1">{bk.admin_notes}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 bg-obsidian/85 backdrop-blur-md flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveModal}
            className="w-full max-w-2xl luxury-card p-6 sm:p-8 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-2xl text-ivory-100">
                Edit Booking ({editing.booking_code})
              </h3>
              <button type="button" onClick={() => setEditing(null)}>
                <X className="w-5 h-5 text-ivory-400" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="luxury-label">Customer Name</label>
                <input
                  type="text"
                  required
                  value={editing.customer_name}
                  onChange={(e) => setEditing({ ...editing, customer_name: e.target.value })}
                  className="luxury-input"
                />
              </div>
              <div>
                <label className="luxury-label">Status</label>
                <select
                  value={editing.status}
                  onChange={(e) => setEditing({ ...editing, status: e.target.value as BookingStatus })}
                  className="luxury-input"
                >
                  {BOOKING_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="luxury-label">Email</label>
                <input
                  type="email"
                  required
                  value={editing.email}
                  onChange={(e) => setEditing({ ...editing, email: e.target.value })}
                  className="luxury-input"
                />
              </div>
              <div>
                <label className="luxury-label">Phone</label>
                <input
                  type="text"
                  required
                  value={editing.phone}
                  onChange={(e) => setEditing({ ...editing, phone: e.target.value })}
                  className="luxury-input"
                />
              </div>
              <div>
                <label className="luxury-label">Event Date</label>
                <input
                  type="date"
                  value={editing.event_date}
                  onChange={(e) => setEditing({ ...editing, event_date: e.target.value })}
                  className="luxury-input"
                />
              </div>
              <div>
                <label className="luxury-label">Event Location</label>
                <input
                  type="text"
                  value={editing.event_location}
                  onChange={(e) => setEditing({ ...editing, event_location: e.target.value })}
                  className="luxury-input"
                />
              </div>
              <div>
                <label className="luxury-label">Service</label>
                <input
                  type="text"
                  value={editing.service_title}
                  onChange={(e) => setEditing({ ...editing, service_title: e.target.value })}
                  className="luxury-input"
                />
              </div>
              <div>
                <label className="luxury-label">Estimated Budget</label>
                <input
                  type="text"
                  value={editing.estimated_budget}
                  onChange={(e) => setEditing({ ...editing, estimated_budget: e.target.value })}
                  className="luxury-input"
                />
              </div>
            </div>

            <div>
              <label className="luxury-label">Client Requirements</label>
              <textarea
                rows={2}
                value={editing.additional_requirements}
                onChange={(e) => setEditing({ ...editing, additional_requirements: e.target.value })}
                className="luxury-input"
              />
            </div>

            <div>
              <label className="luxury-label">Private Admin Notes (Internal Only)</label>
              <textarea
                rows={3}
                value={editing.admin_notes}
                onChange={(e) => setEditing({ ...editing, admin_notes: e.target.value })}
                placeholder="Add advance payment status, team assignment, venue recce notes..."
                className="luxury-input"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setEditing(null)} className="btn-luxury-outline">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="btn-luxury-gold">
                {saving ? 'Saving...' : 'Save Booking'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
