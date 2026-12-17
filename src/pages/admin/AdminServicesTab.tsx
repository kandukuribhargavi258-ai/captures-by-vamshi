import React, { useCallback, useEffect, useState } from 'react';
import { Check, Pencil, Plus, Star, Trash2, X } from 'lucide-react';
import { formatINR, studioApi } from '../../services/api';
import type { ServicePackage } from '../../types/studio';

const EMPTY_FORM = {
  title: '',
  description: '',
  startingPrice: '35000',
  currency: 'INR',
  duration: 'Full Day',
  packageDetails: '',
  deliverables: '',
  coverImage: '',
  isActive: true,
  isFeatured: false,
  sortOrder: '0',
};

export function AdminServicesTab({
  onNotify,
  onSyncPublic,
}: {
  onNotify: (msg: string, isError?: boolean) => void;
  onSyncPublic: () => Promise<void>;
}) {
  const [services, setServices] = useState<ServicePackage[]>([]);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState(EMPTY_FORM);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [creating, setCreating] = useState(false);

  const [editing, setEditing] = useState<ServicePackage | null>(null);
  const [editCoverFile, setEditCoverFile] = useState<File | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);

  const loadServices = useCallback(async () => {
    try {
      setLoading(true);
      const res = await studioApi.getAdminServices();
      setServices(res.items);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Unable to load services.', true);
    } finally {
      setLoading(false);
    }
  }, [onNotify]);

  useEffect(() => {
    loadServices();
  }, [loadServices]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append('title', form.title);
    fd.append('description', form.description);
    fd.append('startingPrice', form.startingPrice);
    fd.append('currency', form.currency);
    fd.append('duration', form.duration);
    fd.append('packageDetails', form.packageDetails);
    fd.append('deliverables', form.deliverables);
    fd.append('isActive', String(form.isActive));
    fd.append('isFeatured', String(form.isFeatured));
    fd.append('sortOrder', form.sortOrder);
    if (coverFile) fd.append('coverImageFile', coverFile);
    else if (form.coverImage) fd.append('coverImage', form.coverImage);

    try {
      setCreating(true);
      await studioApi.createAdminService(fd);
      onNotify('New service created and live on website.');
      setForm(EMPTY_FORM);
      setCoverFile(null);
      await loadServices();
      await onSyncPublic();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to create service.', true);
    } finally {
      setCreating(false);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const fd = new FormData();
    fd.append('title', editing.title);
    fd.append('description', editing.description);
    fd.append('startingPrice', String(editing.starting_price));
    fd.append('currency', editing.currency);
    fd.append('duration', editing.duration);
    fd.append('packageDetails', editing.package_details);
    fd.append('deliverables', editing.deliverables);
    fd.append('coverImage', editing.cover_image);
    fd.append('isActive', String(editing.is_active));
    fd.append('isFeatured', String(editing.is_featured));
    fd.append('sortOrder', String(editing.sort_order));
    if (editCoverFile) fd.append('coverImageFile', editCoverFile);

    try {
      setSavingEdit(true);
      await studioApi.updateAdminService(editing.id, fd);
      onNotify('Service & pricing updated immediately.');
      setEditing(null);
      setEditCoverFile(null);
      await loadServices();
      await onSyncPublic();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to update service.', true);
    } finally {
      setSavingEdit(false);
    }
  };

  const toggleFlag = async (srv: ServicePackage, field: 'isActive' | 'isFeatured', val: boolean) => {
    try {
      await studioApi.updateAdminService(srv.id, { [field]: val });
      await loadServices();
      await onSyncPublic();
      onNotify('Service updated.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to update.', true);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this service permanently?')) return;
    try {
      await studioApi.deleteAdminService(id);
      onNotify('Service deleted.');
      await loadServices();
      await onSyncPublic();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Delete failed.', true);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-serif text-3xl text-ivory-100">Services &amp; Pricing Management</h2>
        <p className="text-sm text-ivory-400 mt-1">
          Every change to pricing, descriptions, deliverables, or active status updates the public website immediately.
        </p>
      </div>

      {/* Add Service */}
      <form onSubmit={handleCreate} className="luxury-card p-6 sm:p-8 space-y-4">
        <h3 className="font-serif text-2xl text-ivory-100 flex items-center gap-2">
          <Plus className="w-5 h-5 text-gold-400" /> Add New Service Package
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="lg:col-span-2">
            <label className="luxury-label">Service Title *</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g., Destination Wedding Collection"
              className="luxury-input"
            />
          </div>
          <div>
            <label className="luxury-label">Starting Price (INR) *</label>
            <input
              type="number"
              required
              min={0}
              value={form.startingPrice}
              onChange={(e) => setForm({ ...form, startingPrice: e.target.value })}
              className="luxury-input"
            />
          </div>
          <div>
            <label className="luxury-label">Duration *</label>
            <input
              type="text"
              required
              value={form.duration}
              onChange={(e) => setForm({ ...form, duration: e.target.value })}
              placeholder="e.g., 2 Full Days"
              className="luxury-input"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="luxury-label">Short Description *</label>
            <textarea
              rows={2}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="luxury-input"
            />
          </div>
          <div>
            <label className="luxury-label">Package Details *</label>
            <textarea
              rows={2}
              required
              value={form.packageDetails}
              onChange={(e) => setForm({ ...form, packageDetails: e.target.value })}
              placeholder="Team size, lighting, consultation, album..."
              className="luxury-input"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="luxury-label">Deliverables (Comma-separated) *</label>
            <input
              type="text"
              required
              value={form.deliverables}
              onChange={(e) => setForm({ ...form, deliverables: e.target.value })}
              placeholder="300+ Photos, Online Gallery, Album"
              className="luxury-input"
            />
          </div>
          <div>
            <label className="luxury-label">Upload Cover Image</label>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              onChange={(e) => setCoverFile(e.target.files?.[0] || null)}
              className="luxury-input"
            />
          </div>
          <div>
            <label className="luxury-label">Or Cover Image URL</label>
            <input
              type="url"
              value={form.coverImage}
              onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
              placeholder="https://..."
              className="luxury-input"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <div className="flex items-center gap-6 text-sm">
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              />
              <span>Active on Website</span>
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
              />
              <span>Mark as Featured</span>
            </label>
          </div>
          <button type="submit" disabled={creating} className="btn-luxury-gold">
            <Plus className="w-4 h-4" />
            <span>{creating ? 'Creating...' : 'Create Service'}</span>
          </button>
        </div>
      </form>

      {/* Existing Services */}
      {loading ? (
        <div className="h-48 rounded-2xl bg-charcoal-900 animate-pulse" />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {services.map((srv) => (
            <div
              key={srv.id}
              className={`luxury-card p-5 flex flex-col sm:flex-row gap-5 ${
                !srv.is_active ? 'opacity-60 border-amber-500/30' : ''
              }`}
            >
              <img
                src={srv.cover_image}
                alt={srv.title}
                className="w-full sm:w-36 h-36 object-cover rounded-xl shrink-0"
              />
              <div className="flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-serif text-2xl text-ivory-100">{srv.title}</h4>
                    <span className="font-serif text-xl text-gold-300 shrink-0">
                      {formatINR(srv.starting_price, srv.currency)}
                    </span>
                  </div>
                  <p className="text-xs text-ivory-400 mt-1 line-clamp-2">{srv.description}</p>
                  <p className="text-[11px] text-champagne-300 mt-1.5">
                    {srv.duration} • {srv.is_active ? 'Active' : 'Hidden'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-ivory-100/10">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleFlag(srv, 'isActive', !srv.is_active)}
                      className={`px-3 py-1 rounded-full text-[11px] border inline-flex items-center gap-1 ${
                        srv.is_active
                          ? 'border-emerald-400/40 bg-emerald-950/40 text-emerald-300'
                          : 'border-ivory-100/20 text-ivory-400'
                      }`}
                    >
                      <Check className="w-3 h-3" /> {srv.is_active ? 'Active' : 'Inactive'}
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleFlag(srv, 'isFeatured', !srv.is_featured)}
                      className={`p-1.5 rounded-lg border ${
                        srv.is_featured
                          ? 'border-gold-400 text-gold-300 bg-gold-500/15'
                          : 'border-ivory-100/15 text-ivory-400'
                      }`}
                    >
                      <Star className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setEditing(srv)}
                      className="px-3 py-1.5 rounded-lg border border-ivory-100/15 text-xs text-ivory-200 inline-flex items-center gap-1"
                    >
                      <Pencil className="w-3 h-3" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(srv.id)}
                      className="p-1.5 rounded-lg border border-red-500/30 text-red-300"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 bg-obsidian/85 backdrop-blur-md flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveEdit}
            className="w-full max-w-2xl luxury-card p-6 sm:p-8 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-2xl text-ivory-100">Edit Service &amp; Price</h3>
              <button type="button" onClick={() => setEditing(null)}>
                <X className="w-5 h-5 text-ivory-400" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="luxury-label">Service Title</label>
                <input
                  type="text"
                  required
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  className="luxury-input"
                />
              </div>
              <div>
                <label className="luxury-label">Starting Price (INR)</label>
                <input
                  type="number"
                  required
                  min={0}
                  value={editing.starting_price}
                  onChange={(e) => setEditing({ ...editing, starting_price: Number(e.target.value) })}
                  className="luxury-input"
                />
              </div>
              <div>
                <label className="luxury-label">Duration</label>
                <input
                  type="text"
                  required
                  value={editing.duration}
                  onChange={(e) => setEditing({ ...editing, duration: e.target.value })}
                  className="luxury-input"
                />
              </div>
              <div>
                <label className="luxury-label">Replace Cover Photo (Optional)</label>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  onChange={(e) => setEditCoverFile(e.target.files?.[0] || null)}
                  className="luxury-input"
                />
              </div>
            </div>

            <div>
              <label className="luxury-label">Cover Image URL</label>
              <input
                type="text"
                value={editing.cover_image}
                onChange={(e) => setEditing({ ...editing, cover_image: e.target.value })}
                className="luxury-input"
              />
            </div>

            <div>
              <label className="luxury-label">Description</label>
              <textarea
                rows={2}
                required
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                className="luxury-input"
              />
            </div>

            <div>
              <label className="luxury-label">Package Details</label>
              <textarea
                rows={2}
                required
                value={editing.package_details}
                onChange={(e) => setEditing({ ...editing, package_details: e.target.value })}
                className="luxury-input"
              />
            </div>

            <div>
              <label className="luxury-label">Deliverables (Comma-separated)</label>
              <input
                type="text"
                required
                value={editing.deliverables}
                onChange={(e) => setEditing({ ...editing, deliverables: e.target.value })}
                className="luxury-input"
              />
            </div>

            <div className="flex items-center gap-6 text-sm">
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={editing.is_active}
                  onChange={(e) => setEditing({ ...editing, is_active: e.target.checked })}
                />
                <span>Active on Public Website</span>
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={editing.is_featured}
                  onChange={(e) => setEditing({ ...editing, is_featured: e.target.checked })}
                />
                <span>Featured</span>
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setEditing(null)} className="btn-luxury-outline">
                Cancel
              </button>
              <button type="submit" disabled={savingEdit} className="btn-luxury-gold">
                {savingEdit ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
