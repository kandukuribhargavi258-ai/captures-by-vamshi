import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Star,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import { studioApi } from '../../services/api';
import type { PortfolioCategory, PortfolioImage } from '../../types/studio';

interface PendingPreview {
  file: File;
  previewUrl: string;
  title: string;
}

export function AdminGalleryTab({
  onNotify,
  onSyncPublic,
}: {
  onNotify: (msg: string, isError?: boolean) => void;
  onSyncPublic: () => Promise<void>;
}) {
  const [images, setImages] = useState<PortfolioImage[]>([]);
  const [categories, setCategories] = useState<PortfolioCategory[]>([]);
  const [filterCategory, setFilterCategory] = useState('All');
  const [loading, setLoading] = useState(true);

  // Upload state
  const [pendingFiles, setPendingFiles] = useState<PendingPreview[]>([]);
  const [uploadCategory, setUploadCategory] = useState('');
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadCaption, setUploadCaption] = useState('');
  const [uploadDescription, setUploadDescription] = useState('');
  const [uploadUrl, setUploadUrl] = useState('');
  const [uploadAspect, setUploadAspect] = useState<'portrait' | 'landscape' | 'square'>('portrait');
  const [uploadFeatured, setUploadFeatured] = useState(false);
  const [uploadPublished, setUploadPublished] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  // Edit modal state
  const [editing, setEditing] = useState<PortfolioImage | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editCaption, setEditCaption] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editAspect, setEditAspect] = useState<'portrait' | 'landscape' | 'square'>('portrait');
  const [editFeatured, setEditFeatured] = useState(false);
  const [editPublished, setEditPublished] = useState(true);
  const [editReplaceFile, setEditReplaceFile] = useState<File | null>(null);
  const [editImageUrl, setEditImageUrl] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [imgRes, catRes] = await Promise.all([
        studioApi.getAdminPortfolio(),
        studioApi.getAdminCategories(),
      ]);
      setImages(imgRes.items);
      setCategories(catRes.items);
      if (!uploadCategory && catRes.items.length > 0) {
        setUploadCategory(catRes.items[0].name);
      }
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to load gallery.', true);
    } finally {
      setLoading(false);
    }
  }, [onNotify, uploadCategory]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleFilesSelected = (filesList: FileList | null) => {
    if (!filesList) return;
    const valid: PendingPreview[] = [];
    Array.from(filesList).forEach((file) => {
      if (file.type.startsWith('image/')) {
        valid.push({
          file,
          previewUrl: URL.createObjectURL(file),
          title: file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '),
        });
      }
    });
    setPendingFiles((prev) => [...prev, ...valid]);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    handleFilesSelected(e.dataTransfer.files);
  };

  const handlePublishUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pendingFiles.length === 0 && !uploadUrl.trim()) {
      onNotify('Please select or drag-and-drop image files, or enter an image URL.', true);
      return;
    }

    const fd = new FormData();
    pendingFiles.forEach((p) => fd.append('images', p.file));
    fd.append('titlesJson', JSON.stringify(pendingFiles.map((p) => p.title)));
    fd.append('categoryName', uploadCategory || categories[0]?.name || 'Wedding Photography');
    fd.append('title', uploadTitle.trim());
    fd.append('caption', uploadCaption.trim());
    fd.append('description', uploadDescription.trim());
    fd.append('aspectRatio', uploadAspect);
    fd.append('isFeatured', String(uploadFeatured));
    fd.append('isPublished', String(uploadPublished));
    if (uploadUrl.trim()) fd.append('imageUrl', uploadUrl.trim());

    try {
      setUploading(true);
      const res = await studioApi.uploadPortfolioImages(fd);
      onNotify(res.message);
      pendingFiles.forEach((p) => URL.revokeObjectURL(p.previewUrl));
      setPendingFiles([]);
      setUploadTitle('');
      setUploadCaption('');
      setUploadDescription('');
      setUploadUrl('');
      await loadData();
      await onSyncPublic();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Upload failed.', true);
    } finally {
      setUploading(false);
    }
  };

  const openEditModal = (img: PortfolioImage) => {
    setEditing(img);
    setEditTitle(img.title);
    setEditCategory(img.category_name);
    setEditCaption(img.caption || '');
    setEditDescription(img.description || '');
    setEditAspect(img.aspect_ratio || 'portrait');
    setEditFeatured(img.is_featured);
    setEditPublished(img.is_published);
    setEditImageUrl(img.image_url);
    setEditReplaceFile(null);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const fd = new FormData();
    fd.append('title', editTitle.trim());
    fd.append('categoryName', editCategory);
    fd.append('caption', editCaption.trim());
    fd.append('description', editDescription.trim());
    fd.append('aspectRatio', editAspect);
    fd.append('isFeatured', String(editFeatured));
    fd.append('isPublished', String(editPublished));
    if (editReplaceFile) {
      fd.append('image', editReplaceFile);
    } else if (editImageUrl.trim()) {
      fd.append('imageUrl', editImageUrl.trim());
    }

    try {
      setSavingEdit(true);
      await studioApi.updatePortfolioImage(editing.id, fd);
      onNotify('Photograph updated.');
      setEditing(null);
      await loadData();
      await onSyncPublic();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to update image.', true);
    } finally {
      setSavingEdit(false);
    }
  };

  const toggleFlag = async (img: PortfolioImage, field: 'isFeatured' | 'isPublished', value: boolean) => {
    try {
      await studioApi.updatePortfolioImage(img.id, { [field]: value });
      await loadData();
      await onSyncPublic();
      onNotify('Gallery status updated.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Update failed.', true);
    }
  };

  const moveOrder = async (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= images.length) return;
    const reordered = [...images];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIdx, 0, moved);
    setImages(reordered);
    try {
      await studioApi.reorderPortfolioImages(reordered.map((i) => i.id));
      await onSyncPublic();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to reorder.', true);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this photograph permanently?')) return;
    try {
      await studioApi.deletePortfolioImage(id);
      onNotify('Photograph deleted.');
      await loadData();
      await onSyncPublic();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to delete.', true);
    }
  };

  const visibleImages =
    filterCategory === 'All' ? images : images.filter((i) => i.category_name === filterCategory);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-serif text-3xl text-ivory-100">Gallery Management</h2>
        <p className="text-sm text-ivory-400 mt-1">
          Drag and drop photographs, preview before publishing, edit metadata, reorder frames, or toggle visibility.
        </p>
      </div>

      {/* Upload Form */}
      <form onSubmit={handlePublishUpload} className="luxury-card p-6 sm:p-8 space-y-6">
        <h3 className="font-serif text-2xl text-ivory-100 flex items-center gap-2">
          <Plus className="w-5 h-5 text-gold-400" /> Add Photographs to Portfolio
        </h3>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-2xl p-8 text-center transition-colors ${
            dragActive
              ? 'border-gold-400 bg-gold-500/10'
              : 'border-ivory-100/20 bg-charcoal-950/60 hover:border-gold-400/50'
          }`}
        >
          <UploadCloud className="w-10 h-10 text-gold-400 mx-auto mb-3" />
          <p className="text-sm text-ivory-100 font-medium">
            Drag &amp; drop multiple photographs here, or browse from your device
          </p>
          <p className="text-xs text-ivory-400 mt-1">JPG, PNG, WebP, or AVIF up to 15 MB per file</p>
          <label className="btn-luxury-outline mt-4 cursor-pointer inline-flex">
            <span>Select Photographs</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              multiple
              className="hidden"
              onChange={(e) => handleFilesSelected(e.target.files)}
            />
          </label>
        </div>

        {/* Preview Before Publishing */}
        {pendingFiles.length > 0 && (
          <div className="space-y-3">
            <p className="text-xs uppercase tracking-widest text-gold-300">
              Preview Before Publishing ({pendingFiles.length} selected)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {pendingFiles.map((item, idx) => (
                <div
                  key={item.previewUrl}
                  className="rounded-xl bg-charcoal-950 border border-ivory-100/15 p-3 space-y-2"
                >
                  <div className="relative aspect-[4/3] rounded-lg overflow-hidden">
                    <img src={item.previewUrl} alt="Preview" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => {
                        URL.revokeObjectURL(item.previewUrl);
                        setPendingFiles((prev) => prev.filter((_, i) => i !== idx));
                      }}
                      className="absolute top-2 right-2 h-7 w-7 rounded-full bg-obsidian/80 text-ivory-100 flex items-center justify-center hover:text-red-300"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <input
                    type="text"
                    value={item.title}
                    onChange={(e) =>
                      setPendingFiles((prev) =>
                        prev.map((p, i) => (i === idx ? { ...p, title: e.target.value } : p))
                      )
                    }
                    placeholder="Photo title"
                    className="luxury-input py-2 text-xs"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="luxury-label">Category *</label>
            <select
              value={uploadCategory}
              onChange={(e) => setUploadCategory(e.target.value)}
              className="luxury-input"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="luxury-label">Title (Single Upload / Fallback)</label>
            <input
              type="text"
              value={uploadTitle}
              onChange={(e) => setUploadTitle(e.target.value)}
              placeholder="e.g., Golden Hour at Falaknuma"
              className="luxury-input"
            />
          </div>
          <div>
            <label className="luxury-label">Aspect Ratio</label>
            <select
              value={uploadAspect}
              onChange={(e) => setUploadAspect(e.target.value as 'portrait' | 'landscape' | 'square')}
              className="luxury-input"
            >
              <option value="portrait">Portrait</option>
              <option value="landscape">Landscape</option>
              <option value="square">Square</option>
            </select>
          </div>
          <div>
            <label className="luxury-label">Caption</label>
            <input
              type="text"
              value={uploadCaption}
              onChange={(e) => setUploadCaption(e.target.value)}
              placeholder="Short editorial subtitle"
              className="luxury-input"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="luxury-label">Or External Image URL (Optional)</label>
            <input
              type="url"
              value={uploadUrl}
              onChange={(e) => setUploadUrl(e.target.value)}
              placeholder="https://..."
              className="luxury-input"
            />
          </div>
        </div>

        <div>
          <label className="luxury-label">Story / Description</label>
          <textarea
            rows={2}
            value={uploadDescription}
            onChange={(e) => setUploadDescription(e.target.value)}
            placeholder="Describe the moment, lighting, or couple..."
            className="luxury-input"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-6 text-sm">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={uploadFeatured}
                onChange={(e) => setUploadFeatured(e.target.checked)}
                className="accent-gold-500 h-4 w-4"
              />
              <span>Mark as Featured</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={uploadPublished}
                onChange={(e) => setUploadPublished(e.target.checked)}
                className="accent-gold-500 h-4 w-4"
              />
              <span>Publish Immediately</span>
            </label>
          </div>

          <button type="submit" disabled={uploading} className="btn-luxury-gold">
            <UploadCloud className="w-4 h-4" />
            <span>{uploading ? 'Uploading...' : 'Publish to Gallery'}</span>
          </button>
        </div>
      </form>

      {/* Filter & Gallery Grid */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-serif text-2xl text-ivory-100">
            All Photographs ({visibleImages.length})
          </h3>
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="luxury-input w-auto min-w-[220px]"
          >
            <option value="All">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="h-48 rounded-2xl bg-charcoal-900 animate-pulse" />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {visibleImages.map((img, idx) => (
              <div
                key={img.id}
                className={`luxury-card overflow-hidden flex flex-col ${
                  !img.is_published ? 'opacity-65 border-amber-500/30' : ''
                }`}
              >
                <div className="relative aspect-[4/3] bg-charcoal-950">
                  <img src={img.image_url} alt={img.title} className="w-full h-full object-cover" />
                  <div className="absolute top-2.5 left-2.5 flex gap-1.5">
                    <span className="px-2.5 py-0.5 rounded-full bg-obsidian/80 text-[10px] text-champagne-200">
                      {img.category_name}
                    </span>
                    {img.is_featured && (
                      <span className="px-2 py-0.5 rounded-full bg-gold-500 text-obsidian text-[10px] font-semibold">
                        Featured
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <h4 className="font-serif text-xl text-ivory-100">{img.title}</h4>
                    {img.caption && <p className="text-xs text-ivory-400 mt-0.5">{img.caption}</p>}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-ivory-100/10">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleFlag(img, 'isFeatured', !img.is_featured)}
                        title="Toggle Featured"
                        className={`p-2 rounded-lg border ${
                          img.is_featured
                            ? 'border-gold-400 text-gold-300 bg-gold-500/15'
                            : 'border-ivory-100/15 text-ivory-400 hover:text-ivory-100'
                        }`}
                      >
                        <Star className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleFlag(img, 'isPublished', !img.is_published)}
                        title={img.is_published ? 'Unpublish' : 'Publish'}
                        className="p-2 rounded-lg border border-ivory-100/15 text-ivory-300 hover:border-gold-400"
                      >
                        {img.is_published ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      </button>
                      {filterCategory === 'All' && (
                        <>
                          <button
                            type="button"
                            onClick={() => moveOrder(idx, -1)}
                            disabled={idx === 0}
                            title="Move Earlier"
                            className="p-2 rounded-lg border border-ivory-100/15 text-ivory-300 disabled:opacity-30"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveOrder(idx, 1)}
                            disabled={idx === visibleImages.length - 1}
                            title="Move Later"
                            className="p-2 rounded-lg border border-ivory-100/15 text-ivory-300 disabled:opacity-30"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditModal(img)}
                        className="px-3 py-1.5 rounded-lg border border-ivory-100/15 text-xs text-ivory-200 hover:border-gold-400 inline-flex items-center gap-1"
                      >
                        <Pencil className="w-3 h-3" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(img.id)}
                        className="p-1.5 rounded-lg border border-red-500/30 text-red-300 hover:bg-red-950/50"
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
      </div>

      {/* Edit Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-obsidian/85 backdrop-blur-md flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveEdit}
            className="w-full max-w-xl luxury-card p-6 sm:p-8 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-2xl text-ivory-100">Edit &amp; Replace Photograph</h3>
              <button type="button" onClick={() => setEditing(null)} className="text-ivory-400 hover:text-ivory-100">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="luxury-label">Title</label>
              <input
                type="text"
                required
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="luxury-input"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="luxury-label">Category</label>
                <select
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value)}
                  className="luxury-input"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="luxury-label">Aspect Ratio</label>
                <select
                  value={editAspect}
                  onChange={(e) => setEditAspect(e.target.value as 'portrait' | 'landscape' | 'square')}
                  className="luxury-input"
                >
                  <option value="portrait">Portrait</option>
                  <option value="landscape">Landscape</option>
                  <option value="square">Square</option>
                </select>
              </div>
            </div>

            <div>
              <label className="luxury-label">Caption</label>
              <input
                type="text"
                value={editCaption}
                onChange={(e) => setEditCaption(e.target.value)}
                className="luxury-input"
              />
            </div>

            <div>
              <label className="luxury-label">Description</label>
              <textarea
                rows={3}
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                className="luxury-input"
              />
            </div>

            <div>
              <label className="luxury-label">Replace Image File (Optional)</label>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                onChange={(e) => setEditReplaceFile(e.target.files?.[0] || null)}
                className="luxury-input"
              />
            </div>

            <div>
              <label className="luxury-label">Or Image URL</label>
              <input
                type="text"
                value={editImageUrl}
                onChange={(e) => setEditImageUrl(e.target.value)}
                className="luxury-input"
              />
            </div>

            <div className="flex items-center gap-6 text-sm">
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={editFeatured}
                  onChange={(e) => setEditFeatured(e.target.checked)}
                />
                <span>Featured</span>
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={editPublished}
                  onChange={(e) => setEditPublished(e.target.checked)}
                />
                <span>Published</span>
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
